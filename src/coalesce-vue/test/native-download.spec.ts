import {
  ComplexModelApiClient,
  PersonApiClient,
  WeatherServiceApiClient,
} from "@test-targets/api-clients.g";
import { ComplexModelViewModel } from "@test-targets/viewmodels.g";
import { ComplexModel as ComplexModelMeta } from "@test-targets/metadata.g";
import { mockEndpoint } from "./test-utils";
import { nativeDownloadAdapter } from "../src/native-download";
import type { MockInstance } from "vitest";

function findFrame() {
  return document.querySelector<HTMLIFrameElement>(
    "iframe[name^=coalesce-download-]",
  );
}

function tokenOf(url: string) {
  return new URL(url, location.href).searchParams.get("__downloadToken")!;
}

function setDownloadCookie(token: string, value: object) {
  document.cookie = `coalesce-download-${token}=${encodeURIComponent(
    JSON.stringify(value),
  )}; Path=/`;
}

describe("download", () => {
  let submit: MockInstance<HTMLFormElement["submit"]>;

  beforeEach(() => {
    submit = vitest
      .spyOn(HTMLFormElement.prototype, "submit")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    vitest.restoreAllMocks();
    document
      .querySelectorAll("iframe[name^=coalesce-download-]")
      .forEach((f) => f.remove());
  });

  test("GET loads the URL with a token into a hidden iframe", async () => {
    const caller = new ComplexModelApiClient().$makeCaller("item", (c) =>
      c.downloadAttachment_VaryString(42, "bob"),
    );

    const promise = caller.download();
    await vitest.waitFor(() => expect(findFrame()?.src).toBeTruthy());

    const frame = findFrame()!;
    const url = new URL(frame.src);
    expect(url.pathname).toBe(
      "/api/ComplexModel/downloadAttachment_VaryString",
    );
    expect(url.searchParams.get("id")).toBe("42");
    expect(url.searchParams.get("etag")).toBe("bob");
    expect(caller.isLoading).toBe(true);

    const token = tokenOf(frame.src);
    setDownloadCookie(token, { status: 200, message: null, file: true });
    await promise;

    expect(caller.isLoading).toBe(false);
    expect(caller.wasSuccessful).toBe(true);
    expect(caller.result).toBeNull();
    expect(document.cookie).not.toContain(token);
  });

  test("POST submits a form targeting the iframe", async () => {
    const vm = new ComplexModelViewModel({ complexModelId: 42 });

    const promise = vm.downloadAttachment.downloadWithArgs();
    await vitest.waitFor(() => expect(submit).toHaveBeenCalled());

    const form = submit.mock.contexts[0] as HTMLFormElement;
    expect(form.method).toBe("post");
    expect(form.target).toBe(findFrame()!.name);
    expect(new URL(form.action).pathname).toBe(
      "/api/ComplexModel/downloadAttachment",
    );
    expect(
      [...form.querySelectorAll("input")].map((i) => [i.name, i.value]),
    ).toEqual([["id", "42"]]);
    expect(form.isConnected).toBe(false);

    setDownloadCookie(tokenOf(form.action), { status: 200, file: true });
    await promise;

    expect(vm.downloadAttachment.wasSuccessful).toBe(true);
  });

  test("failure status sets message from cookie", async () => {
    const caller = new ComplexModelApiClient().$makeCaller("item", (c) =>
      c.downloadAttachment_VaryString(42, "bob"),
    );

    const promise = caller.download();
    await vitest.waitFor(() => expect(findFrame()?.src).toBeTruthy());

    setDownloadCookie(tokenOf(findFrame()!.src), {
      status: 400,
      message: "No attachment.",
    });
    await expect(promise).rejects.toBeTruthy();

    expect(caller.isLoading).toBe(false);
    expect(caller.wasSuccessful).toBe(false);
    expect(caller.message).toBe("No attachment.");
    expect(findFrame()).toBeNull();
  });

  test("failure status without message uses status code", async () => {
    const caller = new ComplexModelApiClient().$makeCaller("item", (c) =>
      c.downloadAttachment_VaryString(42, "bob"),
    );

    const promise = caller.download();
    await vitest.waitFor(() => expect(findFrame()?.src).toBeTruthy());

    setDownloadCookie(tokenOf(findFrame()!.src), { status: 404 });
    await expect(promise).rejects.toBeTruthy();

    expect(caller.message).toBe("Request failed with status code 404");
  });

  test("cancel removes the iframe", async () => {
    const caller = new ComplexModelApiClient().$makeCaller("item", (c) =>
      c.downloadAttachment_VaryString(42, "bob"),
    );

    const promise = caller.download();
    await vitest.waitFor(() => expect(findFrame()?.src).toBeTruthy());

    caller.cancel();
    await promise;

    expect(caller.isLoading).toBe(false);
    expect(caller.wasSuccessful).toBeNull();
    expect(findFrame()).toBeNull();
  });

  test("AbortSignal cancels and ends loading", async () => {
    const controller = new AbortController();
    const caller = new ComplexModelApiClient().$makeCaller("item", (c) =>
      c.downloadAttachment_VaryString(42, "bob", { signal: controller.signal }),
    );

    const promise = caller.download();
    await vitest.waitFor(() => expect(findFrame()?.src).toBeTruthy());

    controller.abort();
    await promise;

    expect(caller.isLoading).toBe(false);
    expect(caller.wasSuccessful).toBeNull();
    expect(findFrame()).toBeNull();
  });

  test("form fields can share names with form members", async () => {
    // Browsers let a form's inputs shadow its members, which jsdom doesn't do.
    const createElement = document.createElement.bind(document);
    vitest
      .spyOn(document, "createElement")
      .mockImplementation((tagName: string, options?: any) => {
        const el = createElement(tagName, options);
        if (tagName == "form") {
          for (const name of ["submit", "appendChild", "remove"]) {
            Object.defineProperty(el, name, { value: {} });
          }
        }
        return el;
      });

    const promise = nativeDownloadAdapter(<any>{
      method: "post",
      url: "/api/Model/method",
      data: JSON.stringify({ submit: "1", appendChild: "2", remove: "3" }),
    });
    await vitest.waitFor(() => expect(submit).toHaveBeenCalled());

    const form = submit.mock.contexts[0] as HTMLFormElement;
    expect(
      [...form.querySelectorAll("input")].map((i) => [i.name, i.value]),
    ).toEqual([
      ["submit", "1"],
      ["appendChild", "2"],
      ["remove", "3"],
    ]);
    expect(form.isConnected).toBe(false);

    setDownloadCookie(tokenOf(form.action), { status: 200, file: true });
    await promise;
  });

  test("rejects non-file methods", async () => {
    const caller = new PersonApiClient().$makeCaller("item", (c) =>
      c.rename(1, "bob"),
    );

    await expect(caller.download()).rejects.toThrow("does not return a file");
    expect(findFrame()).toBeNull();
  });

  test("rejects file parameters", async () => {
    const caller = new WeatherServiceApiClient().$makeCaller("item", (c) =>
      c.fileUploadDownload(new File(["x"], "x.txt")),
    );

    await expect(caller.download()).rejects.toThrow("file parameters");
    expect(caller.message).toContain("file parameters");
    expect(findFrame()).toBeNull();

    // Rejected by the method's parameters, not by the values sent.
    const nullFileCaller = new WeatherServiceApiClient().$makeCaller(
      "item",
      (c) => c.fileUploadDownload(null),
    );
    await expect(nullFileCaller.download()).rejects.toThrow("file parameters");
  });

  test("success without a file fails", async () => {
    const caller = new ComplexModelApiClient().$makeCaller("item", (c) =>
      c.downloadAttachment_VaryString(42, "bob"),
    );

    const promise = caller.download();
    await vitest.waitFor(() => expect(findFrame()?.src).toBeTruthy());

    setDownloadCookie(tokenOf(findFrame()!.src), { status: 200, file: false });
    await expect(promise).rejects.toBeTruthy();

    expect(caller.wasSuccessful).toBe(false);
    expect(caller.message).toBe("The response was not a file.");
  });

  test("times out without a cookie", async () => {
    const caller = new ComplexModelApiClient().$makeCaller("item", (c) =>
      c.downloadAttachment_VaryString(42, "bob", { timeout: 50 }),
    );

    await expect(caller.download()).rejects.toBeTruthy();

    expect(caller.isLoading).toBe(false);
    expect(caller.message).toBe("timeout of 50ms exceeded");
    expect(findFrame()).toBeNull();
  });

  test("rejects invokers that don't use the given client", async () => {
    const mock = mockEndpoint(
      ComplexModelMeta.methods.downloadAttachment_VaryString,
      () => ({ wasSuccessful: true, object: new File(["x"], "x.txt") }),
    );
    const caller = new ComplexModelApiClient().$makeCaller("item", () =>
      new ComplexModelApiClient().downloadAttachment_VaryString(42, "bob"),
    );

    await expect(caller.download()).rejects.toThrow("API client it is given");
    expect(caller.wasSuccessful).toBe(false);
    mock.destroy();
  });
});
