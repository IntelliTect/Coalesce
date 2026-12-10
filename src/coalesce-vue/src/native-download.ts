import axios, {
  AxiosError,
  CanceledError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import type { ApiResult } from "./api-client.js";
import { objectToFormData } from "./util.js";

// Must match BaseApiController.
const tokenQueryKey = "__downloadToken";
const cookiePrefix = "coalesce-download-";

const pollIntervalMs = 100;

// Used when axios's `timeout` isn't set.
const defaultTimeoutMs = 10 * 60_000;

// How long to wait for an error response's body to load into the frame.
const errorBodyWaitMs = 2000;

// Removing the iframe too soon can abort a download that the browser hasn't taken over yet.
const iframeRemovalDelayMs = 60_000;

interface DownloadCookie {
  status: number;
  message?: string | null;
  /** Whether the response is a file. */
  file?: boolean;
}

/** An axios adapter that makes the request as a native browser download in a hidden iframe.
 * It resolves once the server's download cookie shows that the file has started streaming.
 * @internal
 */
export function nativeDownloadAdapter(
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> {
  return new Promise((resolve, reject) => {
    const method = (config.method ?? "get").toUpperCase();
    if (method != "GET" && method != "POST") {
      throw new Error(
        `Native downloads only support GET and POST methods, not ${method}.`,
      );
    }

    const fields = method == "POST" ? getFormFields(config.data) : null;

    const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const cookieName = cookiePrefix + token;
    const url = axios.getUri({
      ...config,
      params: { ...config.params, [tokenQueryKey]: token },
    });

    const iframe = document.createElement("iframe");
    iframe.name = cookieName;
    iframe.style.display = "none";
    document.body.appendChild(iframe);

    let done = false;
    let frameLoaded = false;
    const check = () => {
      const cookie = readCookie(cookieName);
      if (cookie) finish(cookie);
    };
    const poll = setInterval(check, pollIntervalMs);
    // Browsers slow down timers in background tabs.
    document.addEventListener("visibilitychange", check);

    const timeoutMs = config.timeout || defaultTimeoutMs;
    const timeout = setTimeout(() => {
      // The cookie may have arrived while timers were slowed down.
      check();
      if (done) return;
      cleanup();
      iframe.remove();
      reject(
        new AxiosError(
          `timeout of ${timeoutMs}ms exceeded`,
          AxiosError.ECONNABORTED,
          config,
          iframe,
        ),
      );
    }, timeoutMs);

    // A file download doesn't render into the frame,
    // so a document loading means the server responded with something else.
    iframe.addEventListener("load", () => {
      if (isBlank(iframe)) return;
      frameLoaded = true;
      finish(readCookie(cookieName));
    });

    config.cancelToken?.promise.then((reason) => {
      if (done) return;
      cleanup();
      iframe.remove();
      reject(reason);
    });

    const onAbort = () => {
      if (done) return;
      cleanup();
      iframe.remove();
      reject(new CanceledError());
    };
    config.signal?.addEventListener?.("abort", onAbort);

    function cleanup() {
      done = true;
      clearInterval(poll);
      clearTimeout(timeout);
      document.removeEventListener("visibilitychange", check);
      config.signal?.removeEventListener?.("abort", onAbort);
      document.cookie = `${cookieName}=; Max-Age=0; Path=/`;
    }

    async function finish(cookie: DownloadCookie | null) {
      if (done) return;
      cleanup();

      const status = cookie?.status ?? 0;
      const response: AxiosResponse = {
        data: undefined,
        status,
        statusText: "",
        headers: {},
        config,
        request: iframe,
      };

      const succeeded = status >= 200 && status < 400;
      if (succeeded && cookie?.file) {
        response.data = <ApiResult>{ wasSuccessful: true, object: null };
        setTimeout(() => iframe.remove(), iframeRemovalDelayMs);
        resolve(response);
        return;
      }

      if (succeeded) {
        // E.g. a successful ItemResult<IFile> with no file.
        response.data = <ApiResult>{
          wasSuccessful: false,
          message: "The response was not a file.",
        };
      } else {
        // The cookie's message can be missing or truncated, so prefer the response body.
        // Without a cookie, the request didn't reach the Coalesce controller (e.g. authorization failed).
        if (!frameLoaded) await waitForLoad(iframe, errorBodyWaitMs);
        const body = readFrameJson(iframe);
        if (body) response.headers["content-type"] = body.contentType;
        response.data =
          body?.data ??
          (cookie?.message
            ? <ApiResult>{ wasSuccessful: false, message: cookie.message }
            : "");
      }
      iframe.remove();

      reject(
        new AxiosError(
          status
            ? `Request failed with status code ${status}`
            : "Download failed",
          status >= 500 || succeeded
            ? AxiosError.ERR_BAD_RESPONSE
            : AxiosError.ERR_BAD_REQUEST,
          config,
          iframe,
          response,
        ),
      );
    }

    if (fields) {
      const form = document.createElement("form");
      form.method = "post";
      form.action = url;
      form.target = iframe.name;
      form.style.display = "none";
      // Inputs shadow the form's members of the same name (e.g. a parameter named "submit"),
      // so the form's methods are called through their prototypes.
      for (const [name, value] of fields) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = value;
        Node.prototype.appendChild.call(form, input);
      }
      document.body.appendChild(form);
      HTMLFormElement.prototype.submit.call(form);
      Element.prototype.remove.call(form);
    } else {
      iframe.src = url;
    }
  });
}

function getFormFields(data: unknown) {
  // Axios has already serialized plain objects to JSON by the time an adapter sees them.
  const formData =
    data instanceof FormData
      ? data
      : objectToFormData(typeof data == "string" ? JSON.parse(data) : data);

  const fields: [string, string][] = [];
  for (const [name, value] of formData.entries()) {
    if (typeof value != "string") {
      throw new Error("Native downloads can't send file parameters.");
    }
    fields.push([name, value]);
  }
  return fields;
}

function readCookie(name: string): DownloadCookie | null {
  const prefix = name + "=";
  const entry = document.cookie.split(/;\s*/).find((c) => c.startsWith(prefix));
  if (!entry) return null;

  try {
    return JSON.parse(decodeURIComponent(entry.slice(prefix.length)));
  } catch {
    return { status: 0 };
  }
}

function isBlank(iframe: HTMLIFrameElement) {
  try {
    return iframe.contentWindow?.location.href == "about:blank";
  } catch {
    // Cross-origin, so it has navigated.
    return false;
  }
}

function waitForLoad(iframe: HTMLIFrameElement, timeoutMs: number) {
  return new Promise<void>((resolve) => {
    iframe.addEventListener("load", () => resolve(), { once: true });
    setTimeout(resolve, timeoutMs);
  });
}

function readFrameJson(
  iframe: HTMLIFrameElement,
): { data: object; contentType: string } | null {
  try {
    const doc = iframe.contentDocument;
    const text = (doc?.querySelector("pre") ?? doc?.body)?.textContent;
    const data = text ? JSON.parse(text) : null;
    return data && typeof data == "object"
      ? { data, contentType: doc!.contentType }
      : null;
  } catch {
    return null;
  }
}
