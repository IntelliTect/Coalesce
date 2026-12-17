/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import {
  onBeforeUnmount,
  onScopeDispose,
  ref,
  markRaw,
  getCurrentInstance,
  shallowRef,
  type Ref,
} from "vue";

import type {
  ModelType,
  Method,
  Service,
  ApiRoutedType,
  DataSourceType,
  ModelValue,
  CollectionValue,
  ItemMethod,
  ListMethod,
  MethodParameter,
  TypeDiscriminatorToType,
  PropNames,
} from "./metadata.js";
import {
  convertToModel,
  mapToDto,
  mapToModel,
  mapToDtoFiltered,
  parseValue,
  type Model,
  type DataSource,
} from "./model.js";
import {
  objectToQueryString,
  objectToFormData,
  ReactiveFlags_SKIP,
  getInternalInstance,
  type Indexable,
  type VueInstance,
} from "./util.js";
import { nativeDownloadAdapter } from "./native-download.js";
import { type AnyTemporal, isTemporalType } from "./temporal.js";

import axios, {
  type AxiosPromise,
  type AxiosResponse,
  type AxiosRequestConfig,
  type CancelTokenSource,
  AxiosError,
} from "axios";

// Re-exports for more convenient imports in generated code.
export type { AxiosPromise, AxiosRequestConfig } from "axios";
export { isAxiosError } from "axios";

/* Api Response Objects */

export interface ApiResult {
  wasSuccessful: boolean;
  message?: string;
}

export interface ValidationIssue {
  property: string;
  issue: string;
}

export interface ItemResult<T = any> extends ApiResult {
  object?: T;
  refMap?: { [key: string]: any };
  validationIssues?: ValidationIssue[];
}

export interface ListResult<T = any> extends ApiResult {
  list?: T[];
  page?: number;
  pageSize?: number;
  pageCount?: number;
  totalCount?: number;
}

/* Api Parameter Objects */

export interface DataSourceParameters {
  /** A string that the server may use to include/exclude certain data from the results. See Coalesce's full documentation for details. */
  includes?: string | null;

  /**
   * A data source instance that will be used to load the data.
   * Classes are found in `models.g.ts` as `<ModelName>.DataSources.<DataSourceName>`, e.g. `Person.DataSources.WithRelations`.
   */
  dataSource?: DataSource<DataSourceType> | null;

  /** If true, request that the server use System.Text.Json reference preservation handling when serializing the response,
   * which can significantly reduce the size of the response payload. This will also cause the resulting
   * `Model` and `ViewModel` instances on the client to be deduplicated.
   */
  refResponse?: boolean;
}
export class DataSourceParameters {
  constructor(data?: Partial<DataSourceParameters>) {
    this.includes = null;
    this.dataSource = null;
    this.refResponse = false;
    Object.assign(this, data);
  }
}

export interface SaveParameters<
  T extends Model<ModelType> = any,
> extends DataSourceParameters {
  /**
   * A list of field names to save.
   * If set, only the specified fields as well as any primary key
   * will be sent to the server. The server will ignore fields that are not set.
   */
  fields?: PropNames<T["$metadata"]>[] | null;
}
export class SaveParameters<
  T extends Model<ModelType>,
> extends DataSourceParameters {
  constructor(data?: Partial<SaveParameters<T>>) {
    super(data);
    this.fields = null;
    Object.assign(this, data);
  }
}

export interface FilterParameters extends DataSourceParameters {
  /** A search term to search by. Searching behavior is determined by the server. */
  search?: string | null;

  /** A collection of key-value pairs to filter by,
   * where keys are property names on the type and values are as follows:
   * 
<!-- MARKER:filter-behaviors -->

- Strings will match exactly unless an asterisk is found in the filter, in which case they will be matched with `string.StartsWith` with the asterisk stripped out.
- Numeric values will match exactly. Multiple comma-delimited values will create a filter that will match on any of the provided values. 
- Enums will match by string or numeric value. Multiple comma-delimited values will create a filter that will match on any of the provided values.
- Dates with a time component will be matched exactly.
- Dates with no time component will match any dates that fell on that day.
- The values `null` and `"null"` match a `null` property value. On string properties, they match `null` or an empty string.

<!-- MARKER:end-filter-behaviors -->
  */
  filter: {
    [fieldName: string]: string | number | boolean | null | undefined;
  };
}
export class FilterParameters extends DataSourceParameters {
  constructor(data?: Partial<FilterParameters>) {
    super(data);
    this.search = null;
    this.filter = {};
    Object.assign(this, data);
  }
}

export interface ListParameters extends FilterParameters {
  /** The page of data to request, starting at 1. */
  page?: number | null;

  /** The number of items per page to request. */
  pageSize?: number | null;

  /** If true, a total count of items will not be determined. `pageCount` and `totalCount` will be returned as -1. */
  noCount?: boolean | null;

  /**
   * The name of a field to order the results by. If suffixed with " DESC", results will be sorted descending (same as using non-suffixed `orderByDescending`)
   *  If this and `orderByDescending` are blank, default ordering determined by the server will be used.
   * */
  orderBy?: string | null;

  /**
   * The name of a field to order the results by in descending order.
   * If this and `orderBy` are blank, default ordering determined by the server will be used.
   * */
  orderByDescending?: string | null;

  /**
   * A list of field names to request. The results returned will only have these fields populated - all other fields will be null.
   */
  fields?: string[] | null;
}
export class ListParameters extends FilterParameters {
  constructor(data?: Partial<ListParameters>) {
    super(data);
    this.page = 1;
    this.pageSize = 10;
    this.noCount = null;
    this.orderBy = null;
    this.orderByDescending = null;
    this.fields = null;
    Object.assign(this, data);
  }
}

export type StandardParameters =
  | ListParameters
  | FilterParameters
  | DataSourceParameters
  | SaveParameters;

/**
 * Maps the given API standard parameters object into an flat object of key-value pairs
 * that is suitable for use as a URL querystring.
 * @param parameters The parameters to map.
 */
export function mapParamsToDto(parameters?: StandardParameters): {
  [s: string]: string;
} {
  if (!parameters) return {};

  // Assume the widest type, which is ListParameters.
  const wideParams = parameters as Partial<ListParameters>;

  // The list of 'simple' params where we just pass along the exact value.
  const simpleParams = [
    "includes",
    "search",
    "page",
    "pageSize",
    "noCount",
    "orderBy",
    "orderByDescending",
  ] as const;

  // Map all the simple params to `paramsObject`
  const paramsObject = simpleParams.reduce(
    (obj, key) => {
      if (key in wideParams && wideParams[key] != null) {
        obj[key] = String(wideParams[key]);
      }
      return obj;
    },
    {} as { [s: string]: string },
  );

  // Map the 'filter' object, ensuring all values are strings.
  const filter = wideParams.filter;
  if (typeof filter == "object" && filter) {
    for (const key in filter) {
      const value = filter[key];
      if (value !== undefined) {
        paramsObject["filter." + key] = String(value);
      }
    }
  }

  if (Array.isArray(wideParams.fields)) {
    paramsObject.fields = wideParams.fields.join(",");
  }

  // Map the data source and its params
  const dataSource = wideParams.dataSource as Indexable<
    typeof wideParams.dataSource
  >;
  if (dataSource) {
    // Add the data source name
    paramsObject["dataSource"] = dataSource.$metadata.name;
    const paramsMeta = dataSource.$metadata.props;

    // Add the data source parameters.
    // Note that we use "dataSource.{paramName}", not a nested object.
    // This is what the model binder expects.
    for (const paramName in paramsMeta) {
      const paramMeta = paramsMeta[paramName];
      if (paramName in dataSource) {
        const paramValue = dataSource[paramName];
        paramsObject["dataSource." + paramMeta.name] = mapToDto(
          paramValue,
          paramMeta,
        ) as any;
      }
    }
  }

  return paramsObject;
}

const dummyValue = {
  role: "value",
  displayName: "",
} as const;

/**
 * Maps the given flat object of key-value pairs into an API parameters object.
 * @param dto The flat object to map.
 * @param parametersType The constructor of the parameters object to create.
 * @param modelClass The generated model class (containing a `DataSources` namespace) 1
 */
export function mapQueryToParams<T extends StandardParameters>(
  flatQuery: any,
  parametersType: new () => T,
  modelMeta: ModelType,
): T {
  const dto = flatQuery; // alias for brevity

  const parameters = new parametersType();

  if (parameters instanceof ListParameters) {
    if ("page" in dto)
      parameters.page = parseValue(dto.page, {
        type: "number",
        name: "page",
        ...dummyValue,
      });
    if ("pageSize" in dto)
      parameters.pageSize = parseValue(dto.pageSize, {
        type: "number",
        name: "pageSize",
        ...dummyValue,
      });
    if ("noCount" in dto)
      parameters.noCount = parseValue(dto.noCount, {
        type: "boolean",
        name: "noCount",
        ...dummyValue,
      });
    if ("orderBy" in dto) parameters.orderBy = dto.orderBy;
    if ("orderByDescending" in dto)
      parameters.orderByDescending = dto.orderByDescending;
    if ("fields" in dto) parameters.fields = String(dto.fields).split(",");
  }

  if (parameters instanceof FilterParameters) {
    if ("search" in dto) parameters.search = dto.search;
    for (const key in dto) {
      if (key.startsWith("filter.") && dto[key] !== undefined) {
        parameters.filter ??= {};
        parameters.filter[key.replace("filter.", "")] = dto[key];
      }
    }
  }

  if (parameters instanceof DataSourceParameters) {
    if ("includes" in dto) parameters.includes = dto.includes;

    if ("dataSource" in dto) {
      const dataSourceMeta = Object.values(modelMeta.dataSources).find(
        // Match case insensitively on the DS name,
        // because sometimes it'll be camelCase (keys of `modelMeta.dataSources`)
        // and sometimes it'll be PascalCase (values of `modelMeta.dataSources[x].name`).
        (d) => d.name.toLowerCase() == dto.dataSource.toLowerCase(),
      );

      if (dataSourceMeta) {
        const dataSource = mapToModel({}, dataSourceMeta);
        parameters.dataSource = dataSource;

        for (const key in dto) {
          if (key.startsWith("dataSource.")) {
            const paramName = key.replace("dataSource.", "");
            if (paramName in dataSource.$metadata.props) {
              (dataSource as any)[paramName] = mapToModel(
                dto[key],
                dataSource.$metadata.props[paramName],
              );
            }
          }
        }
      }
    }
  }

  return parameters as T;
}

async function parseApiResult(data: any): Promise<ApiResult | null> {
  if (
    data instanceof Blob &&
    data.size > 0 &&
    data.type == "application/json"
  ) {
    // For file-returning endpoints, we ask axios to return us a Blob.
    // However, this means that if the endpoint fails and returns JSON,
    // it will return the ApiResult's JSON inside a blob. This extracts it back out.
    data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          resolve(JSON.parse(reader.result as string));
        } catch (e) {
          reject(e);
        }
      };
      reader.readAsText(data);
    });
  }

  if (typeof data !== "object" || !("wasSuccessful" in data)) {
    return null;
  }

  return data;
}

export function getMessageForError(error: unknown): string {
  const e = error as AxiosError | ApiResult | Error | string;
  if (typeof e === "string") {
    return e;
  } else if (typeof e === "object" && e != null) {
    if ("isAxiosError" in e) {
      const result = e.response as
        | AxiosResponse<ListResult<any> | ItemResult<any>>
        | undefined;

      if (result && typeof result.data === "object") {
        // Check for standard Coalesce ApiResult object
        if ("message" in result.data) {
          return result.data.message || "Unknown Error";
        }

        // Check for RFC 7807 Problem Details (application/problem+json)
        const contentType = result.headers?.["content-type"];
        if (
          (typeof contentType === "string" || Array.isArray(contentType)) &&
          contentType.includes("application/problem+json")
        ) {
          const problemDetails = result.data as any;
          // Prefer detail over title, as detail is typically more specific
          if (problemDetails.detail) {
            return problemDetails.detail;
          }
          if (problemDetails.title) {
            return problemDetails.title;
          }
        }
      }

      // Axios normally returns a message like "Request failed with status code 403".
      // We can get the status text out of the response to make this a little nicer.
      // (appending "(Forbidden)", etc. to the end of the message.)
      const statusText = e.response?.statusText;
      if (statusText && e.message && !e.message.includes(statusText)) {
        return `${e.message} (${statusText})`;
      }
    }

    return "message" in e && typeof e.message === "string"
      ? e.message!
      : "A network error occurred"; // TODO: i18n
  } else {
    return "An unknown error occurred";
  }
}

async function blobToBase64(blob: Blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1]); // Extract Base64 part
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function blobToFileParameter(blob: Blob) {
  return {
    // Convert to match our C# FileParameter class
    content: await blobToBase64(blob),
    contentType: blob.type,
    name: blob instanceof File ? blob.name : null,
  };
}

/** Creates a blank args object for a method, with a null key for each parameter that isn't sourced from the owning model.
 * Default values are applied afterward by `createArgs`. */
function createBlankArgs(method: Method) {
  const args: Record<string, unknown> = {};
  for (const name in method.params) {
    if (method.params[name].source) continue;
    args[name] = null;
  }
  return args;
}

/**
 * Maps the given method parameters to values suitable for transport.
 * @param method The method whose parameters need mapping
 * @param params The values of the parameter to map
 */
function getRequestQuery<TMethod extends Method>(
  method: TMethod,
  params: ParamsObject<TMethod>,
) {
  const formatted: {
    [paramName: string]: ReturnType<typeof mapToDto> | File | Blob | Uint8Array;
  } = {};
  for (const paramName in method.params) {
    const paramMeta = method.params[paramName];
    const paramValue = params[paramName];

    if (paramValue === undefined) continue;

    if (
      paramValue === null &&
      (paramMeta.type == "number" ||
        paramMeta.type == "date" ||
        isTemporalType(paramMeta.type) ||
        paramMeta.type == "duration" ||
        paramMeta.type == "enum" ||
        paramMeta.type == "boolean")
    ) {
      // FormData idiosyncrasy workaround:
      // Skip nulls for root value type params - https://github.com/IntelliTect/Coalesce/issues/464
      continue;
    }

    formatted[paramName] = mapToDto(paramValue, paramMeta);
  }
  return formatted;
}

async function getRequestBody<TMethod extends Method>(
  method: TMethod,
  params: ParamsObject<TMethod>,
) {
  // Prefer multipart form data when there's at least one file
  // and all other parameters are non-complex.
  // This allows files to be sent raw rather than using base64 in json.
  const useMultipartFormData =
    Object.values(method.params).some(
      (p) => (p.type == "collection" ? p.itemType : p).type == "file",
    ) &&
    Object.values(method.params).every(
      (p) =>
        (p.type == "collection" ? p.itemType : p).type == "file" ||
        (p.type != "collection" && p.type != "model" && p.type != "object"),
    );

  if (useMultipartFormData) {
    const mappedParams: { [paramName: string]: any } = {};
    for (const name in method.params) {
      const meta = method.params[name];
      const value = params[name];

      if (value === undefined) continue;

      if (
        value === null &&
        (meta.type == "number" ||
          meta.type == "date" ||
          isTemporalType(meta.type) ||
          meta.type == "duration" ||
          meta.type == "enum" ||
          meta.type == "boolean")
      ) {
        // FormData idiosyncrasy workaround:
        // Skip nulls for root value type params - https://github.com/IntelliTect/Coalesce/issues/464
        continue;
      }

      const pureType = meta.type == "collection" ? meta.itemType : meta;
      if (pureType.type == "file" || pureType.type == "binary") {
        // Preserve top-level files and binary (and arrays of such) as their original format
        mappedParams[name] = parseValue(value, meta);
      } else {
        mappedParams[name] = mapToDto(value, meta);
      }
    }

    return objectToFormData(mappedParams);
  } else {
    // Send JSON.

    const mappedParams: { [paramName: string]: any } = {};
    for (const name in method.params) {
      const meta = method.params[name];
      let value = params[name] as any;

      if (value === undefined) continue;

      if (value === null && method.name != "save") {
        // Skip top-level nulls (except for /save, i.e. only for custom methods)
        // See test "does not send null value top level params" for some explanation.
        continue;
      }

      // Look for top-level files and file arrays.
      // Files currently can't be nested any more deeply than that.
      // We have to convert them to base64 ahead of time
      // since the conversion is an async process.
      const pureType = meta.type == "collection" ? meta.itemType : meta;
      if (pureType.type == "file") {
        if (value instanceof Blob) {
          value = await blobToFileParameter(value);
        } else if (value instanceof Array) {
          for (let i = 0; i < value.length; i++) {
            const inner = value[i];
            if (inner instanceof Blob) {
              value[i] = await blobToFileParameter(inner);
            }
          }
        }
        mappedParams[name] = value;
      } else {
        mappedParams[name] = mapToDto(value, meta);
      }
    }

    return mappedParams;
  }
}
export type AxiosItemResult<T> = AxiosResponse<ItemResult<T>>;
export type AxiosListResult<T> = AxiosResponse<ListResult<T>>;
export type ItemResultPromise<T> = Promise<AxiosResponse<ItemResult<T>>>;
export type ListResultPromise<T> = Promise<AxiosResponse<ListResult<T>>>;
// ApiResultPromise must be the inner union of the promise types, not the outer union of two promises.
// Otherwise, typescript doesn't like us calling a function with a union return type. For some reason.
export type ApiResultPromise<T> = Promise<
  AxiosItemResult<T> | AxiosListResult<T>
>;

/** Axios instance to be used by all Coalesce API requests. Can be configured as needed. */
export const AxiosClient = axios.create();
AxiosClient.defaults.baseURL = "/api";
AxiosClient.defaults.paramsSerializer = (p) => objectToQueryString(p, false);

// Set X-Requested-With: XMLHttpRequest to prevent aspnetcore from serving HTML and redirects to API requests.
// https://github.com/dotnet/aspnetcore/blob/c440ebcf49badd49f0e2cdde1b0a74992af04158/src/Security/Authentication/Cookies/src/CookieAuthenticationEvents.cs#L107-L111
AxiosClient.interceptors.request.use((config) => {
  const url = (config.baseURL ?? "") + (config.url ?? "");
  if (url && !url.startsWith("/")) {
    // Url is not relative. We want to parse it and determine what its origin is.

    if (!URL || new URL(url).origin !== window?.location?.origin) {
      // The origin check is because we don't want to trigger CORS preflights for this.
      // If this IS important for someone on the very unlikely scenario of CORS w/ Coalesce,
      // they can just configure this behavior on the server by overriding the CookieAuthenticationEvents.
      return config;
    }
  }
  if (typeof config?.headers?.set == "function") {
    // Axios 1.x
    config.headers.set("X-Requested-With", "XMLHttpRequest");
    return config;
  } else {
    // Axios 0.x
    return {
      ...config,
      headers: {
        ...config.headers,
        ["X-Requested-With"]: "XMLHttpRequest",
      },
    } as any;
  }
});

const APP_BUILD_HEADER = "x-app-build";
const APP_BUILD_STORAGE_PREFIX = "coalesce:appBuild:";

/** Compute a fingerprint from the script[src] attributes in the document.
 * Vite produces content-hashed filenames, so this changes on each new build. */
function getScriptFingerprint(): string {
  const scripts = Array.from(document.querySelectorAll("script[src]"))
    .map((el) => el.getAttribute("src"))
    .filter(Boolean)
    .sort()
    .join("|");

  // Simple DJB2 hash to keep the storage key short
  let hash = 5381;
  for (let i = 0; i < scripts.length; i++) {
    hash = ((hash << 5) + hash + scripts.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(36);
}

/**
 * Sets up detection of application version changes by monitoring the `X-App-Build`
 * response header on API responses. When the header value changes from the initially
 * observed value, `isUpdateAvailable` becomes true.
 *
 * To detect updates after a browser discards and restores a tab from cached HTML,
 * the previously observed build value is persisted in `sessionStorage`, keyed by a
 * fingerprint of the loaded script URLs. Since Vite produces content-hashed filenames,
 * old code will have the same fingerprint (and thus read its stored build from a previous
 * session), allowing detection when the server reports a newer build.
 *
 * Also listens for Vite's `vite:preloadError` event, which fires when dynamic imports
 * fail due to stale chunks after a new deployment. When this occurs, a HEAD request is
 * made to verify the build header has changed before signaling that an update is available.
 *
 * On the server, call `app.UseAppVersionHeader()` to emit this header.
 *
 * @param axiosInstance The Axios instance to monitor. Defaults to the Coalesce `AxiosClient`.
 * @returns An object with an `isUpdateAvailable` ref that becomes true when a new version is detected.
 */
export function useAppUpdateCheck(axiosInstance = AxiosClient): {
  isUpdateAvailable: Ref<boolean>;
} {
  const isUpdateAvailable = ref(false);

  // Use the script fingerprint to scope sessionStorage. If we're running the same
  // code as a previous page load in this tab, we can recover the build value we
  // previously observed and detect if the server has since been updated.
  let storageKey: string | null = null;
  let initialBuild: string | null = null;
  try {
    const fingerprint = getScriptFingerprint();
    storageKey = APP_BUILD_STORAGE_PREFIX + fingerprint;
    const stored = sessionStorage.getItem(storageKey);
    if (stored) {
      initialBuild = stored;
    }
  } catch {
    // sessionStorage may be unavailable (e.g. private browsing, storage full).
  }

  const interceptorId = axiosInstance.interceptors.response.use(
    (response) => {
      checkBuild(response.headers?.[APP_BUILD_HEADER]);
      return response;
    },
    (error) => {
      checkBuild(error?.response?.headers?.[APP_BUILD_HEADER]);
      return Promise.reject(error);
    },
  );

  // Handle Vite's preload error event, which fires when dynamic imports fail
  // (e.g. after a new deployment deletes old chunk files).
  // Verifies by fetching the build header before flagging an update.
  // https://vite.dev/guide/build.html#load-error-handling
  function onPreloadError() {
    fetch(window.location.href, { method: "HEAD" }).then((r) => {
      checkBuild(r.headers.get(APP_BUILD_HEADER) || undefined);
    });
  }
  window.addEventListener("vite:preloadError", onPreloadError);

  onScopeDispose(() => {
    axiosInstance.interceptors.response.eject(interceptorId);
    window.removeEventListener("vite:preloadError", onPreloadError);
  }, true);

  function checkBuild(build: string | undefined) {
    if (!build) return;

    // Persist the observed build so it survives tab discard/restore.
    if (storageKey) {
      try {
        sessionStorage.setItem(storageKey, build);
      } catch {
        // Ignore storage errors.
      }
    }

    if (initialBuild === null) {
      initialBuild = build;
    } else if (build !== initialBuild) {
      isUpdateAvailable.value = true;
    }
  }

  return { isUpdateAvailable };
}

export type ApiCallerConcurrency = "cancel" | "disallow" | "allow" | "debounce";

type ItemTransportTypeSpecifier<T extends ApiRoutedType = any> =
  | "item"
  | ItemMethod
  | ((methods: T["methods"]) => ItemMethod);

type ListTransportTypeSpecifier<T extends ApiRoutedType = any> =
  | "list"
  | ListMethod
  | ((methods: T["methods"]) => ListMethod);

type TransportTypeSpecifier<T extends ApiRoutedType = any> =
  | ItemTransportTypeSpecifier<T>
  | ListTransportTypeSpecifier<T>;

type ResultType<
  T extends TransportTypeSpecifier,
  TResult,
> = T extends ItemTransportTypeSpecifier
  ? AxiosResponse<ItemResult<TResult>>
  : T extends ListTransportTypeSpecifier
    ? AxiosResponse<ListResult<TResult>>
    : never;

type ApiCallerInvoker<
  TArgs extends any[],
  TReturn,
  TClient extends ApiClient<any>,
> = (this: any, client: TClient, ...args: TArgs) => TReturn;

type ApiCallerArgsInvoker<TArgs, TReturn, TClient extends ApiClient<any>> = (
  this: any,
  client: TClient,
  args: TArgs,
) => TReturn;

/** Extracts the data type from an invoker's return type.
 * For item endpoints: R from AxiosResponse<ItemResult<R>>.
 * For list endpoints: R[] from AxiosResponse<ListResult<R>>. */
type InferResultData<T extends TransportTypeSpecifier, TReturn> =
  Extract<
    Awaited<Extract<TReturn, Promise<any>>>,
    AxiosResponse<any>
  > extends AxiosResponse<infer TData>
    ? T extends ItemTransportTypeSpecifier
      ? TData extends ItemResult<infer R>
        ? R
        : never
      : T extends ListTransportTypeSpecifier
        ? TData extends ListResult<infer R>
          ? R[]
          : never
        : never
    : never;

/** Evaluates to `undefined` if the invoker's return type indicates
 * the API call may be conditionally skipped (returns void/undefined). */
type InferVoidable<TReturn> = void extends TReturn
  ? undefined
  : undefined extends TReturn
    ? undefined
    : undefined extends Awaited<Extract<TReturn, Promise<any>>>
      ? undefined
      : never;

/** The full result type for an API caller, combining the data type with voidability. */
type InferCallerResult<T extends TransportTypeSpecifier, TReturn> =
  | InferResultData<T, TReturn>
  | InferVoidable<TReturn>;

type MakeCallerResult<
  T extends TransportTypeSpecifier,
  TArgs extends any[],
  TReturn,
> = T extends ItemTransportTypeSpecifier
  ? ItemApiState<
      TArgs,
      InferCallerResult<T, TReturn>,
      T extends ItemMethod ? T : ItemMethod
    >
  : T extends ListTransportTypeSpecifier
    ? ListApiState<
        TArgs,
        InferCallerResult<T, TReturn>,
        T extends ListMethod ? T : ListMethod
      >
    : never;

type MakeArgsCallerResult<
  T extends TransportTypeSpecifier,
  TArgs extends any[],
  TArgsObj extends object,
  TResult,
> = T extends ItemTransportTypeSpecifier
  ? ItemApiStateWithArgs<
      TArgs,
      TArgsObj,
      TResult,
      T extends ItemMethod ? T : ItemMethod
    >
  : T extends ListTransportTypeSpecifier
    ? ListApiStateWithArgs<
        TArgs,
        TArgsObj,
        TResult,
        T extends ListMethod ? T : ListMethod
      >
    : never;

export interface BulkSaveRequest {
  // This is an object even though it only has one property
  // in case we need to expand in the future. An array as a JSON root
  // prevents any future extensibility.
  items: BulkSaveRequestItem[];
}

export interface BulkSaveRequestItem {
  type: string;
  action: "save" | "delete" | "none";
  root?: boolean;
  data: Record<string, any>;
  refs?: Record<string, number>;
}

const simultaneousGetCache: Map<string, AxiosPromise<any>> = new Map();

export class ApiClient<T extends ApiRoutedType> {
  /** See comments on ReactiveFlags_SKIP for explanation.
   * @internal
   */
  readonly [ReactiveFlags_SKIP] = true;

  constructor(public $metadata: T) {}

  /** Flag to enable global caching of identical GET requests
   * that have been made simultaneously.
   */
  protected _simultaneousGetCaching = false;

  /** Enable simultaneous request caching, causing identical GET requests made
   * at the same time across all ApiClient instances to be handled with the same AJAX request.
   * @deprecated Renamed to `$useSimultaneousRequestCaching`.
   */
  public $withSimultaneousRequestCaching(): this {
    return this.$useSimultaneousRequestCaching();
  }

  /** Enable simultaneous request caching, causing identical GET requests made
   * at the same time across all ApiClient instances to be handled with the same AJAX request.
   */
  public $useSimultaneousRequestCaching(): this {
    this._simultaneousGetCaching = true;
    return this;
  }

  /** @internal */
  _refResponse?: boolean;

  /** Enable or disable ref response handling for the API client.
   * When enabled, requests will include the Accept header 'application/json+ref'
   * to use System.Text.Json reference preservation handling, which can significantly
   * reduce response sizes by deduplicating identical objects.
   */
  public $useRefResponse(enable: boolean = true): this {
    this._refResponse = enable;
    return this;
  }

  /** @internal */
  _cancelToken?: AxiosRequestConfig["cancelToken"];

  /** Make file-returning requests as native browser downloads. See `ItemApiState.download`.
   * @internal */
  _nativeDownload?: boolean;

  /** Clones the API client and its config.
   * @internal
   */
  $clone() {
    const clone = Object.create(Object.getPrototypeOf(this));
    Object.assign(clone, this);
    return clone;
  }

  // $makeCaller uses a single overload per variant (no-args, metadata args, and factory args).
  // TReturn is captured from the invoker, and conditional types (InferResultData, InferVoidable)
  // extract the data type and detect whether the invoker can return void/undefined.

  /**
   * Create a wrapper function for an API call. This function maintains properties which represent the state of its previous invocation.
   * @param resultType An indicator of whether the API endpoint returns an ItemResult<T> or a ListResult<T>
   * @param invoker method that will call the API. The signature of the function, minus the apiClient parameter, will be the call signature of the wrapper.
   */
  $makeCaller<
    TArgs extends any[],
    TReturn extends Promise<any> | undefined | void,
    TTransportType extends TransportTypeSpecifier<T>,
  >(
    resultType: TTransportType,
    invoker: ApiCallerInvoker<TArgs, TReturn, this>,
  ): MakeCallerResult<TTransportType, TArgs, TReturn>;

  /**
   * Create a wrapper function for an API call. This function maintains properties which represent the state of its previous invocation.
   * @param resultType An indicator of whether the API endpoint returns an ItemResult<T> or a ListResult<T>
   * @param invoker method that will call the API. The signature of the function, minus the apiClient parameter, will be the call signature of the wrapper.
   * @param argsFactory A factory function that will create the args object for the method.
   * @param argsInvoker method that will call the API with an args object as the only parameter. This may be called by using `.withArgs()` on the function that is returned from `$makeCaller`. The value of the args object will default to `.args` if not specified.
   */
  $makeCaller<
    TArgs extends any[],
    TArgsObj extends object,
    TReturn extends Promise<any> | undefined | void,
    TTransportType extends TransportTypeSpecifier<T>,
  >(
    resultType: TTransportType,
    invoker: ApiCallerInvoker<TArgs, TReturn, this>,
    argsFactory: () => TArgsObj,
    argsInvoker: ApiCallerArgsInvoker<TArgsObj, TReturn, this>,
  ): MakeArgsCallerResult<
    TTransportType,
    TArgs,
    TArgsObj,
    InferCallerResult<TTransportType, TReturn>
  >;

  /**
   * Create a wrapper function for an API call. This function maintains properties which represent the state of its previous invocation.
   * The args object is created from the method's metadata, with a key for each parameter not sourced from the owning model.
   * @param resultType The metadata of the method being called.
   * @param invoker method that will call the API. The signature of the function, minus the apiClient parameter, will be the call signature of the wrapper.
   * @param argsInvoker method that will call the API with an args object as the only parameter. The type of its `args` parameter is the type of the caller's `args`.
   */
  $makeCaller<
    TArgs extends any[],
    TArgsObj extends object,
    TReturn extends Promise<any> | undefined | void,
    TTransportType extends Exclude<TransportTypeSpecifier<T>, string>,
  >(
    resultType: TTransportType,
    invoker: ApiCallerInvoker<TArgs, TReturn, this>,
    argsInvoker: ApiCallerArgsInvoker<TArgsObj, TReturn, this>,
  ): MakeArgsCallerResult<
    TTransportType,
    TArgs,
    TArgsObj,
    InferCallerResult<TTransportType, TReturn>
  >;

  $makeCaller<
    TArgs extends any[],
    TArgsObj extends object,
    TReturn extends Promise<any> | undefined | void,
    TTransportType extends TransportTypeSpecifier<T>,
  >(
    resultType: TTransportType,
    invoker: ApiCallerInvoker<TArgs, TReturn, this>,
    argsFactoryOrInvoker?:
      | (() => TArgsObj)
      | ApiCallerArgsInvoker<TArgsObj, TReturn, this>,
    argsInvoker?: ApiCallerArgsInvoker<TArgsObj, TReturn, this>,
  ) {
    let localResultType: TransportTypeSpecifier<T> = resultType;
    let meta: Method | undefined = undefined;
    if (typeof localResultType === "function") {
      meta = localResultType(this.$metadata.methods);
      localResultType = meta.transportType;
    } else if (typeof localResultType === "object") {
      meta = localResultType;
      localResultType = localResultType.transportType;
    }

    let argsFactory: (() => TArgsObj) | undefined;
    if (argsInvoker) {
      argsFactory = argsFactoryOrInvoker as () => TArgsObj;
    } else if (argsFactoryOrInvoker) {
      if (!meta) {
        throw Error(
          "$makeCaller requires method metadata when no args factory is provided.",
        );
      }
      const method = meta;
      argsInvoker = argsFactoryOrInvoker as ApiCallerArgsInvoker<
        TArgsObj,
        TReturn,
        this
      >;
      argsFactory = () => createBlankArgs(method) as TArgsObj;
    }

    // This is basically all just about resolving the overloads.
    // We use `any` because the types get really messy if you try to handle both types at once.

    let instance;
    if (argsFactory && argsInvoker) {
      switch (localResultType) {
        case "item":
          instance = new ItemApiStateWithArgs(
            this,
            invoker as any,
            argsFactory,
            argsInvoker as any,
          );
          break;
        case "list":
          instance = new ListApiStateWithArgs(
            this,
            invoker as any,
            argsFactory,
            argsInvoker as any,
          );
          break;
        default:
          throw `Unknown result type ${localResultType}`;
      }
    } else {
      switch (localResultType) {
        case "item":
          instance = new ItemApiState(this, invoker as any);
          break;
        case "list":
          instance = new ListApiState(this, invoker as any);
          break;
        default:
          throw `Unknown result type ${localResultType}`;
      }
    }

    // Set this on the instance if we have it.
    instance.$metadata = meta;

    // The constructor's resetArgs() runs before $metadata is set above,
    // so the initial args are missing $metadata and parameter default values.
    if (meta && "resetArgs" in instance) {
      instance.resetArgs();
    }

    return instance as any;
  }

  /**
   * Invoke the specified method using the provided set of parameters.
   * @param method The metadata of the API method to invoke
   * @param params The parameters to provide to the API method.
   * @param config A full `AxiosRequestConfig` to merge in.
   */
  public async $invoke<TMethod extends Method>(
    method: TMethod,
    params: ParamsObject<TMethod>,
    config?: AxiosRequestConfig,
    standardParameters?: DataSourceParameters,
  ): Promise<
    ResultType<TMethod, TypeDiscriminatorToType<TMethod["return"]["type"]>>
  > {
    const url = `/${this.$metadata.controllerRoute}/${method.name}`;

    let body: any;
    let query: any;

    let headers = config?.headers ?? {};
    if (
      (standardParameters?.refResponse || this._refResponse) &&
      method.return.type !== "file"
    ) {
      headers = {
        ...config?.headers,
        Accept: ["application/json+ref", "application/json"],
      };
    }

    if (method.httpMethod != "GET" && method.httpMethod != "DELETE") {
      // The HTTP method has a body.

      query = undefined;
      body = await getRequestBody(method, params);
    } else {
      // The HTTP method has no body.

      body = undefined;
      query = getRequestQuery(method, params);
    }

    let cacheKey = JSON.stringify(headers);

    const axiosRequest = <AxiosRequestConfig>{
      method: method.httpMethod,
      url: url,
      data: body,
      responseType: method.return.type == "file" ? "blob" : "json",
      cancelToken: this._cancelToken,
      ...config,
      headers,
      params: {
        ...query,
        ...(config && config.params ? config.params : null),
        ...mapParamsToDto(standardParameters),
      },
      __coalesce_method_meta() {
        return method;
      },
    };

    if (this._nativeDownload) {
      if (method.return.type != "file") {
        throw new Error(
          `Method ${method.name} does not return a file, so it can't be downloaded.`,
        );
      }
      if (
        Object.values(method.params).some(
          (p) => (p.type == "collection" ? p.itemType : p).type == "file",
        )
      ) {
        throw new Error("Native downloads can't send file parameters.");
      }
      axiosRequest.adapter = nativeDownloadAdapter;
      (axiosRequest as any).__coalesce_native_download = true;
    }

    if (this._observedRequests) {
      this._observedRequests.push({ request: axiosRequest, method: method });
      if (!this._observedRequests.doRequest) {
        return new Promise(() => {
          /* never resolve */
        }) as any;
      }
    }

    let doCache = false;

    if (
      method.httpMethod === "GET" &&
      this._simultaneousGetCaching &&
      !this._nativeDownload &&
      !config
    ) {
      cacheKey += "_" + AxiosClient.getUri(axiosRequest);
      if (simultaneousGetCache.has(cacheKey)) {
        return simultaneousGetCache.get(cacheKey) as any;
      } else {
        doCache = true;
      }
    }

    let promise = AxiosClient.request(axiosRequest).then((r) => {
      if (typeof r.data !== "object") {
        // Typically a missing endpoint answered by the SPA fallback route (HTML, 200 status),
        // or a proxy that returned an empty body.
        console.error("Unexpected response from server.", {
          url: r.config?.url,
          status: r.status,
          contentType:
            r.headers?.["content-type"] || r.headers?.["Content-Type"],
        });
        throw new Error(
          r.data == null || String(r.data).trim() === ""
            ? "The server returned an empty response."
            : "The server returned an unexpected response.",
        );
      }

      switch (method.return.type) {
        case "file":
          if ((r.config as any)?.__coalesce_native_download) {
            // Native downloads have no body to wrap.
            return r;
          }

          // Determine the name of the downloaded file.
          // https://stackoverflow.com/a/40940790
          const disposition = r.headers["content-disposition"];
          let fileName = "";
          if (disposition) {
            const utf8FilenameRegex =
              /filename\*=UTF-8''([\w%\-\.]+)(?:; ?|$)/i;
            const asciiFilenameRegex =
              /^filename=(["']?)(.*?[^\\])\1(?:; ?|$)/i;

            if (utf8FilenameRegex.test(disposition)) {
              fileName = decodeURIComponent(
                utf8FilenameRegex.exec(disposition)![1],
              );
            } else {
              // prevent ReDos attacks by anchoring the ascii regex to string start and
              //  slicing off everything before 'filename='
              const filenameStart = disposition
                .toLowerCase()
                .indexOf("filename=");
              if (filenameStart >= 0) {
                const partialDisposition = disposition.slice(filenameStart);
                const matches = asciiFilenameRegex.exec(partialDisposition);
                if (matches != null && matches[2]) {
                  fileName = matches[2];
                }
              }
            }
          }

          // Wrap the blob obtained from Axios into a Coalesce ItemResult.
          const blob: Blob = r.data;
          r.data = <ItemResult<File>>{
            wasSuccessful: true,
            object: new File([blob], fileName, { type: blob.type }),
          };
          return r;

        case "void":
          return r;

        default:
          switch (method.transportType) {
            case "item":
              r.data.object = convertToModel(r.data.object, method.return);
              return r;
            case "list":
              r.data.list = convertToModel(r.data.list, method.return);
              return r;
          }
      }
    });

    if (doCache) {
      // Add the promise to the cache.
      simultaneousGetCache.set(cacheKey!, promise);

      // Remove the promise from the cache when it completes.
      promise = promise.then(
        (x) => {
          // Remove the request from the cache, because its done now.
          simultaneousGetCache.delete(cacheKey);
          return x;
        },
        (e) => {
          simultaneousGetCache.delete(cacheKey);
          // Re-throw the error so callers down the line can handle it.
          throw e;
        },
      );
    }

    return promise as any;
  }

  // NOTE: DO NOT init _observedRequests to null. This _should_ be nonreactive.
  private _observedRequests?: {
    request: AxiosRequestConfig;
    method: Method;
  }[] & {
    readonly doRequest: boolean;
  };

  /** Invokes `func`, capturing the parameter of any API calls within $invoke() invocations.,
   * If `capture` is true, no HTTP request will be made, being replaced by a never-resolving promise.
   * @internal
   */
  _observeRequests<TFuncResult>(
    func: () => TFuncResult,
    capture = false,
  ): [TFuncResult, { request: AxiosRequestConfig; method: Method }[]] {
    const old = this._observedRequests;
    try {
      const capturedRequests = (this._observedRequests = Object.defineProperty(
        [] as any,
        "doRequest",
        {
          enumerable: false,
          value: capture,
        },
      ));
      const result = func();
      return [result, capturedRequests];
    } finally {
      this._observedRequests = old;
    }
  }
}

export type ParamsObject<TMethod extends Method> = {
  [P in keyof TMethod["params"]]:
    | TypeDiscriminatorToType<TMethod["params"][P]["type"]>
    | null
    | undefined;
};

export class ModelApiClient<TModel extends Model<ModelType>> extends ApiClient<
  TModel["$metadata"]
> {
  public get(
    id: string | number | Date | AnyTemporal,
    parameters?: DataSourceParameters,
    config?: AxiosRequestConfig,
  ): ItemResultPromise<TModel> {
    return this.$invoke(
      {
        name: `get/${mapToDto(id, this.$metadata.keyProp)}`,
        displayName: "get",
        transportType: "item",
        httpMethod: "GET",
        params: {},
        return: this.$itemValueMeta,
      },
      {},
      config,
      parameters,
    );
  }

  public list(
    parameters?: Partial<ListParameters>,
    config?: AxiosRequestConfig,
  ): ListResultPromise<TModel> {
    return this.$invoke(
      {
        name: "list",
        displayName: "list",
        transportType: "list",
        httpMethod: "GET",
        params: {},
        return: this.$collectionValueMeta,
      },
      {},
      config,
      parameters,
    );
  }

  public count(
    parameters?: Partial<FilterParameters>,
    config?: AxiosRequestConfig,
  ): ItemResultPromise<number> {
    return this.$invoke(
      {
        name: "count",
        displayName: "count",
        transportType: "item",
        httpMethod: "GET",
        params: {},
        return: {
          name: "$return",
          displayName: "Result",
          type: "number",
          role: "value",
        },
      },
      {},
      config,
      parameters,
    );
  }

  public save(
    item: TModel,
    parameters?: SaveParameters<TModel>,
    config?: AxiosRequestConfig,
  ): ItemResultPromise<TModel> {
    const { fields, ...params } = parameters ?? new SaveParameters<TModel>();

    // The item is fully serialized to a DTO here (respecting `fields` for
    // surgical saves). Declare the resulting fields as passthrough `unknown`
    // params so that `getRequestBody` does not serialize them a *second* time.
    // A double serialization is not idempotent for polymorphic child objects
    // (their type discriminator is a `$type` string once serialized, not a
    // `$metadata` reference), which would downgrade them to their base type.
    const dto = mapToDtoFiltered(item, fields)!;

    // Order the params by `$type` (if present) followed by metadata declaration
    // order so that the serialized request body's field order is stable and
    // matches what it was when each field was individually re-serialized.
    const paramsMeta: { [name: string]: MethodParameter } = {};
    for (const name of ["$type", ...Object.keys(this.$metadata.props)]) {
      if (name in dto) {
        paramsMeta[name] = {
          type: "unknown",
          name,
          displayName: name,
          role: "value",
        };
      }
    }

    return this.$invoke(
      {
        name: "save",
        displayName: "save",
        transportType: "item",
        httpMethod: "POST",
        params: paramsMeta,
        return: this.$itemValueMeta,
      },
      dto,
      config,
      params,
    );
  }

  public bulkSave(
    data: BulkSaveRequest,
    parameters?: DataSourceParameters,
    config?: AxiosRequestConfig,
  ): ItemResultPromise<TModel> {
    return this.$invoke(
      {
        name: "bulkSave",
        displayName: "bulkSave",
        transportType: "item",
        httpMethod: "POST",
        params: {
          items: {
            name: "items",
            displayName: "items",
            role: "value",
            type: "unknown",
          },
        },
        return: this.$itemValueMeta,
      },
      data,
      config,
      parameters,
    );
  }

  public delete(
    id: string | number | Date | AnyTemporal,
    parameters?: DataSourceParameters,
    config?: AxiosRequestConfig,
  ): ItemResultPromise<TModel> {
    return this.$invoke(
      {
        name: `delete/${mapToDto(id, this.$metadata.keyProp)}`,
        displayName: "delete",
        transportType: "item",
        httpMethod: "POST",
        params: {},
        return: this.$itemValueMeta,
      },
      {},
      config,
      parameters,
    );
  }

  /** Value metadata for handling ItemResult returns from the standard API endpoints. */
  private get $itemValueMeta(): ModelValue {
    return {
      name: "object",
      displayName: "",
      type: "model",
      role: "value",
      typeDef: this.$metadata,
    };
  }

  /** Value metadata for handling ListResult returns from the standard API endpoints. */
  private get $collectionValueMeta(): CollectionValue {
    return {
      name: "list",
      displayName: "",
      type: "collection",
      role: "value",
      itemType: this.$itemValueMeta,
    };
  }
}

export abstract class ServiceApiClient<
  TMeta extends Service,
> extends ApiClient<TMeta> {}

type ApiStateHook<TThis> = (this: any, state: TThis) => void | Promise<any>;

export type ResponseCachingConfiguration = {
  /** Function that will determine the cache key used for a particular request.
   * Return a falsy value to prevent caching. The default key is the request URL.
   */
  key?: (
    req: AxiosRequestConfig,
    defaultKey: string,
  ) => string | null | undefined;

  /** The maximum age of a cached response. If null, the entry will not expire. Default 1 hour.
   *
   * The smallest of the current configured max age and the max age that was set at the time of the cached response is used. */
  maxAgeSeconds?: number | null;

  /** The Storage (default `sessionStorage`) that will hold cached responses. */
  storage?: Storage;

  /** Limits for the number or total size of cached responses in a group.
   * When limits are exceeded, the oldest entries are evicted first.
   */
  limit?: {
    /** The group key for this set of cached responses. Entries sharing the same group key share a limit.
     * Defaults to the endpoint URL path without query parameters. */
    key?: string | ((req: AxiosRequestConfig, defaultKey: string) => string);
    /** Maximum total size in bytes of serialized cached responses in this group. */
    maxBytes?: number;
    /** Maximum number of cached entries in this group. */
    maxEntries?: number;
  };
};

function createArgs<TArgsObj>(
  argsFactory: () => TArgsObj,
  $metadata: Method | undefined,
): TArgsObj {
  const args = argsFactory() as any;
  if ($metadata) {
    args.$metadata = $metadata;
    for (const param of Object.values($metadata.params)) {
      if ("defaultValue" in param && args[param.name] == null) {
        args[param.name] = param.defaultValue;
      }
    }
  }
  return args;
}

// Base class for ApiState that contains nothing but the logic for
// subclassing Function. Specifically, we do this to avoid a need to call
// `super()`, which triggers CSP unsafe-eval.
abstract class ApiStateBase<TArgs extends any[], TResult> {
  /** Invokes a call to this API endpoint. */
  public readonly invoke!: this;

  protected readonly apiClient!: ApiClient<ApiRoutedType>;
  protected readonly invoker!: ApiCallerInvoker<
    TArgs,
    ApiResultPromise<TResult> | undefined | void,
    ApiClient<any>
  >;
  protected abstract _invokeInternal(
    thisArg: any,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
    invoker: Function,
    args: any[],
  ): Promise<TResult>;

  protected _pendingPromise: Promise<TResult> | undefined;

  constructor(
    apiClient: ApiClient<any>,
    invoker: ApiCallerInvoker<
      TArgs,
      ApiResultPromise<TResult> | undefined | void,
      ApiClient<any>
    >,
  ) {
    // Create our invoker function that will ultimately be our instance object.
    const invokeFunc = function invokeFunc(this: any, ...args: TArgs) {
      return (invoke._pendingPromise = invoke._invokeInternal(this, invoker, [
        ...args,
      ]));
    };

    const invoke = invokeFunc as unknown as this;

    // Manually assign ctor props
    // @ts-expect-error initializing read-only member
    invoke.invoke = invoke;
    // @ts-expect-error initializing read-only member
    invoke.invoker = invoker;
    // @ts-expect-error initializing read-only member
    invoke.apiClient = apiClient;

    Object.setPrototypeOf(invoke, new.target.prototype);
    return invoke;
  }
}

// @ts-expect-error Workaround for https://github.com/evanw/esbuild/issues/1918,
// an error that happens when esbuild transforms the class fields
// into incorrectly using `this` even though our actual constructor does not use `this`.
// Using `this` before a call to `super` (which we don't have or need either of these)
// when the class has a base class is invalid in JS. But we can prevent this by
// assigning the base class prototype directly, hiding the existence of a base class from JS.
// The reason we can't inherit from Function and just call `super()` is because doing so
// will create an empty function which won't be used, and doing so triggers CSP unsafe-eval.
ApiStateBase.prototype.__proto__ = Function;

export abstract class ApiState<
  TArgs extends any[],
  TResult,
> extends ApiStateBase<TArgs, TResult> {
  /** See comments on ReactiveFlags_SKIP for explanation.
   * @internal
   */
  readonly [ReactiveFlags_SKIP] = true;

  /** The metadata of the method being called, if it was provided. */
  abstract $metadata?: Method;

  abstract result: Exclude<TResult, undefined> | null;

  private readonly __isLoading = ref(false);
  /** True if a request is currently pending. */
  get isLoading() {
    return this.__isLoading.value;
  }
  set isLoading(v) {
    this.__isLoading.value = v;
  }

  private readonly __wasSuccessful = ref<boolean | null>(null);
  /** True if the previous request was successful. */
  get wasSuccessful() {
    return this.__wasSuccessful.value;
  }
  set wasSuccessful(v) {
    this.__wasSuccessful.value = v;
  }

  private readonly __message = ref<string | null>(null);
  /** Error message returned by the previous request. */
  get message() {
    return this.__message.value;
  }
  set message(v) {
    this.__message.value = v;
  }

  private readonly __hasResult = ref<boolean>(false);
  /** Whether `.result` is null or not.
   * Using this prop to check for a result avoids a subscription
   * against the whole result object, which will change each time the method is called.
   */
  get hasResult() {
    return this.__hasResult.value;
  }
  set hasResult(v) {
    this.__hasResult.value = v;
  }

  private readonly __rawResponse =
    shallowRef<AxiosResponse<ItemResult<TResult> | ListResult<TResult>>>();

  /** The raw axios response returned by the previous request.
   * Can be used to read headers and other HTTP data from the response.
   */
  get rawResponse() {
    return this.__rawResponse.value;
  }

  /** Reset all state fields of the instance.
   * Does not reset configuration like response caching and concurrency mode.
   */
  public reset() {
    if (this.isLoading)
      throw new Error("Cannot reset while a request is pending.");
    this.result = null;
    this.wasSuccessful = null;
    this.message = null;
    this.isLoading = false;
    this.__rawResponse.value = undefined;
  }

  private __responseCacheConfig?: ResponseCachingConfiguration;
  /**
   * Enable response caching for the API caller,
   * saving previous responses to persistent storage (default: `sessionStorage`) so they can later
   * be used to populate `result` when an identical request is made but before any initial network response is received.
   *
   * Response caching does not prevent any HTTP requests from being made, but instead
   * will temporarily load an old response while the fresh response is being fetched.
   *
   * Do not use for any endpoint that could contain sensitive data.
   */
  useResponseCaching(configuration?: ResponseCachingConfiguration | false) {
    if (this.$metadata && this.$metadata.httpMethod != "GET") {
      // Preemptively guard against this since it'll likely be a common mistake.
      throw new Error("Response caching can only be used on HTTP GET methods.");
    }

    this.__responseCacheConfig =
      configuration === false
        ? undefined
        : configuration === undefined
          ? {}
          : markRaw(configuration);
    return this;
  }

  /** The name of this caller to be used in debugging/error messages.
   * @internal */
  _name?: string;

  protected _simultaneousGetCaching = false;

  /** Enable simultaneous request caching for the API caller,
   * causing all identical GET requests made with this setting enabled
   * to be handled with the same AJAX request.
   */
  public useSimultaneousRequestCaching(): this {
    this._simultaneousGetCaching = true;
    return this;
  }

  protected _refResponse?: boolean;

  /** Enable or disable ref response handling for the API caller.
   * When enabled, requests will include the Accept header 'application/json+ref'
   * to use System.Text.Json reference preservation handling, which can significantly
   * reduce response sizes by deduplicating identical objects.
   * @param enable Whether to enable ref response handling. Default is true.
   */
  public useRefResponse(enable: boolean = true): this {
    this._refResponse = enable;
    return this;
  }

  private _concurrencyMode: ApiCallerConcurrency = "disallow";

  /**
   * Set the concurrency mode for this API caller. Default is "disallow".
   * @param mode Behavior for when a request is made while there is already an outstanding request.
   *
   * "cancel" - Cancel the outstanding request first.
   *
   * "debounce" - if a request is made while one is outstanding, enqueue it to start after the outstanding
   * request is done. If another request is made while one is already enqueued, the enqueued request is abandoned
   * and replaced by the last request that was made.
   *
   * "disallow" - Throw an error.
   *
   * "allow" - Permit the second request to be made. The ultimate values of the state fields may not be representative of the last request made.
   */
  setConcurrency(mode: ApiCallerConcurrency) {
    // This method exists as a way to configure this in a chainable way when instantiating API callers.
    this._concurrencyMode = mode;
    return this;
  }

  /**
   * Get or set the concurrency mode for this API caller. Default is "disallow".
   * @param mode Behavior for when a request is made while there is already an outstanding request.
   *
   * "cancel" - cancel the outstanding request first.
   *
   * "debounce" - if a request is made while one is outstanding, enqueue it to start after the outstanding
   * request is done. If another request is made while one is already enqueued, the enqueued request is abandoned
   * and replaced by the last request that was made.
   *
   * "disallow" - throw an error.
   *
   * "allow" - permit the second request to be made. The ultimate state of the state fields may not be representative of the last request made.
   */
  get concurrencyMode() {
    return this._concurrencyMode;
  }
  set concurrencyMode(val: ApiCallerConcurrency) {
    this.setConcurrency(val);
  }

  private _cancelToken: CancelTokenSource | undefined;

  /**
   * Function that can be called to cancel a pending request.
   */
  cancel() {
    if (this._cancelToken) {
      this._cancelToken.cancel();
      this.isLoading = false;
    }
  }

  /** Invoke a call to the API endpoint after an affirmative confirmation from the user. */
  confirmInvoke(message: string, ...args: TArgs) {
    if (!confirm(message)) return;
    return (this._pendingPromise = this._invokeInternal(this, this.invoker, [
      ...args,
    ]));
  }

  private _callbacks: {
    onFulfilled: Array<ApiStateHook<any>>;
    onRejected: Array<ApiStateHook<any>>;
  } = { onFulfilled: [], onRejected: [] };

  /**
   * Attach a callback to be invoked when the request to this endpoint succeeds.
   * @param callback A callback to be called when a request to this endpoint succeeds.
   */
  onFulfilled(callback: ApiStateHook<this>): this {
    if (!this._callbacks.onFulfilled.includes(callback)) {
      this._callbacks.onFulfilled.push(callback);
    }
    return this;
  }

  /**
   * Attach a callback to be invoked when the request to this endpoint fails.
   * @param callback A callback to be called when a request to this endpoint fails.
   */
  onRejected(callback: ApiStateHook<this>): this {
    if (!this._callbacks.onRejected.includes(callback)) {
      this._callbacks.onRejected.push(callback);
    }
    return this;
  }

  /**
   * Returns the promise of the currently pending request,
   * or `undefined` if no request is pending.
   */
  getPromise() {
    return this._pendingPromise;
  }

  /**
   * Implements the thenable protocol, allowing the caller to be used with `await`.
   * If a request is currently pending, awaits that request.
   * If no request is pending, resolves immediately with the current `result` value.
   */
  then<TResult1 = TResult | null, TResult2 = never>(
    onfulfilled?:
      | ((value: TResult | null) => TResult1 | PromiseLike<TResult1>)
      | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return (this._pendingPromise ?? Promise.resolve(this.result)).then(
      onfulfilled,
      onrejected,
    );
  }

  protected abstract setResponseProps(data: ApiResult): void;

  private _debounceSignal: {
    promise: Promise<void>;
    resolve: () => void;
    reject: () => void;
  } | null = null;

  protected async _invokeInternal(
    thisArg: any,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
    invoker: Function,
    args: any[],
  ): Promise<TResult> {
    let apiClient = this.apiClient;

    if (this.isLoading) {
      switch (this._concurrencyMode) {
        case "disallow":
          throw Error(
            `Request is already pending for API Caller ${this.$metadata ? `/${this.apiClient.$metadata.controllerRoute}/${this.$metadata.name}` : (this._name ?? this.invoker.toString())}`,
          );

        case "cancel":
          this.cancel();
          break;

        case "debounce":
          // If there's already a pending debounced request,
          // reject it, and then create a new promise and await a successful signal.
          if (this._debounceSignal) {
            this._debounceSignal.reject();
          }

          const signal: any = {};
          signal.promise = new Promise((resolve, reject) => {
            signal.resolve = resolve;
            signal.reject = reject;
          });
          this._debounceSignal = signal;

          // Await completion of the current outstanding request,
          // or until another call is made while we're still pending.
          try {
            await signal.promise;
          } catch {
            // Similar to the "cancel" mode,
            // aborted requests are not thrown as rejected promises,
            // but instead as a fulfilled promise with a void resolved value.

            // @ts-expect-error This is a deliberate and long-standing break from the
            // type contract of ApiState objects that prematurely halted requests
            // resolve to undefined (added in 7300ac92aaa9cd577fe461717fa78b98c73174ac).
            return undefined;
          }
      }
    }

    // Change no state except `isLoading` until after the promise is resolved.
    // this.wasSuccessful = null
    // this.message = null
    this.isLoading = true;

    const token = axios.CancelToken.source();
    try {
      apiClient = apiClient.$clone();
      apiClient._cancelToken = token.token;

      if (this._simultaneousGetCaching) {
        apiClient.$useSimultaneousRequestCaching();
      }

      if (this._refResponse !== undefined) {
        apiClient.$useRefResponse(this._refResponse);
      }

      const responseCacheConfig = this.__responseCacheConfig;
      if (responseCacheConfig) {
        const originalInvoker = invoker;

        invoker = async () => {
          const [promise, requests] = apiClient._observeRequests(
            () => originalInvoker.apply(thisArg, [apiClient, ...args]),
            true,
          );
          const { request, method } = requests[0];
          if (!request || !promise) return promise;

          const {
            key: keyFunc,
            storage = sessionStorage,
            maxAgeSeconds: configuredMaxAge = 3600,
            limit,
          } = responseCacheConfig!;

          if (request.method?.toUpperCase() != "GET") {
            // We don't strictly NEED to limit this to GET,
            // however, determining the cache key gets much harder when it isn't a GET,
            // and in general you just probably shouldn't be caching the results of non-GETs.
            console.warn(
              "useResponseCaching cannot be used on ApiCallers that invoke a non-GET endpoint.",
            );
            return promise;
          }
          if (method.return.type == "file" || method.return.type == "void") {
            // Can't store files, and obviously caching void is meaningless.
            console.warn(
              `useResponseCaching cannot be used on ApiCallers that invoke a ${method.return.type}-returning endpoint.`,
            );
            return promise;
          }

          const defaultKey = AxiosClient.getUri(request);
          const userKey = keyFunc ? keyFunc(request, defaultKey) : defaultKey;
          if (!userKey) return promise;

          const key = `coalesce:${userKey}`;

          const cachedValue = storage.getItem(key);
          if (cachedValue && this.wasSuccessful === null && !this.hasResult) {
            const {
              time,
              maxAge: storedMaxAge,
              result,
            } = JSON.parse(cachedValue);

            // Use the shortest of the two max ages (stored, and current config)
            // to be sure that stale entries are never taken, even when the configured maxAge
            // may have increased or decreased since the cache entry was saved.
            const effectiveMaxAge = Math.min(
              storedMaxAge || Number.MAX_VALUE,
              configuredMaxAge || Number.MAX_VALUE,
            );

            if (time >= Date.now() / 1000 - effectiveMaxAge) {
              // Cache entries are stripped of their metadata when saved, so they need to be re-converted to a model.
              // We also need to perform this conversion in case the properties
              // of the models have changed since this cache entry was created.
              switch (method.transportType) {
                case "item":
                  convertToModel(result.object, method.return);
                case "list":
                  convertToModel(result.list, method.return);
              }

              this.setResponseProps(result);

              // Invoke the fulfilled callbacks so that ViewModel.$load and ListViewModel.$load
              // will work normally, populating the ViewModel with the results.
              const onFulfilled = this._callbacks.onFulfilled;
              for (let i = 0; i < onFulfilled.length; i++) {
                const cb = onFulfilled[i];
                const cbResult = cb.apply(thisArg, [this]);
                if (cbResult instanceof Promise) {
                  await cbResult;
                }
              }
            }
          }

          const resp = await promise;

          // We didn't throw, so store the successful response in the cache
          const data = resp.data;
          try {
            purgeStaleCacheEntries(storage);
            const nowSeconds = Date.now() / 1000;
            const serialized = JSON.stringify(
              {
                time: nowSeconds,
                maxAge: configuredMaxAge,
                result: data,
              },
              (key, value) =>
                key == "$metadata" || value === null ? undefined : value,
            );
            storage.setItem(key, serialized);

            if (limit) {
              const entrySizeBytes =
                typeof TextEncoder !== "undefined"
                  ? new TextEncoder().encode(serialized).length
                  : serialized.length;

              enforceGroupLimits(
                storage,
                limit.key
                  ? typeof limit.key === "function"
                    ? limit.key(request, defaultKey)
                    : limit.key
                  : defaultKey.split("?")[0],
                key,
                entrySizeBytes,
                nowSeconds,
                limit.maxEntries,
                limit.maxBytes,
              );
            }
          } catch (e) {
            console.warn(
              "coalesce: useResponseCaching: Unable to store response",
              e,
            );
          }

          return resp;
        };
      }

      this._cancelToken = token;
      const promise = invoker.apply(thisArg, [apiClient, ...args]);

      if (!promise) {
        this.isLoading = false;

        // @ts-expect-error Added in 2833516271642f65a29e494cd4aa10a2861671be - it is deliberate
        // that invoker funcs that return undefined are treated as a cancellation
        // and return undefined (in violation of the type contract) like other cancellations.
        // Note that this is exceedingly rare and would require the invoker func to not be async.
        return undefined;
      }

      const resp = await promise;

      if (!resp) {
        this.isLoading = false;

        // @ts-expect-error Added for https://github.com/IntelliTect/Coalesce/issues/416 -
        // similar to just above, this allows async invoker funcs to return undefined.
        return undefined;
      }

      const data = resp.data;
      delete this._cancelToken;

      this.__rawResponse.value = resp;
      this.setResponseProps(data);

      const onFulfilled = this._callbacks.onFulfilled;
      for (let i = 0; i < onFulfilled.length; i++) {
        const cb = onFulfilled[i];
        const cbResult = cb.apply(thisArg, [this]);
        if (cbResult instanceof Promise) {
          await cbResult;
        }
      }

      this.isLoading = false;

      // NB: `this.result` will have been set non-null in `setResponseProps`
      // (or if it IS null, null should be in TResult as a valid result type).
      return this.result! as TResult;
    } catch (thrown) {
      if (axios.isCancel(thrown)) {
        // No handling of anything for cancellations.
        // A cancellation is deliberate and shouldn't be treated as an error state. Callbacks should not be called either - pretend the request never happened.
        // If a compelling case for invoking callbacks on cancel is found,
        // it should probably be implemented as a separate set of callbacks.
        // We don't set isLoading to false here - we set it in the cancel() method to ensure that we don't set isLoading=false for a subsequent call,
        // since the promise won't reject immediately after requesting cancellation. There could already be another request pending when this code is being executed.
        if (this._cancelToken === token) {
          // An AbortSignal in the request config cancels without going through cancel().
          // This only runs when no later request has started.
          delete this._cancelToken;
          this.isLoading = false;
        }

        // @ts-expect-error This is a deliberate and long-standing break from the
        // type contract of ApiState objects that prematurely halted requests
        // resolve to undefined (added in 7300ac92aaa9cd577fe461717fa78b98c73174ac).
        return;
      } else if (
        windowUnloading &&
        thrown &&
        typeof thrown == "object" &&
        "code" in thrown &&
        thrown.code == "ECONNABORTED"
      ) {
        // Ignore aborted requests when the window is unloading.
        // This seems to only happen on Firefox - Chrome doesn't abort requests
        // on unload in a way that ever propagates up to user code.
        // https://github.com/IntelliTect/Coalesce/issues/296

        // Wait 1s matching the windowUnloading reset timer. If the page truly unloads,
        // nothing matters. If the unload was user-canceled, this gives the browser time
        // to reset before we resolve, avoiding spurious downstream continuations.
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // @ts-expect-error This is a deliberate and long-standing break from the
        // type contract of ApiState objects that prematurely halted requests
        // resolve to undefined (added in 7300ac92aaa9cd577fe461717fa78b98c73174ac).
        return undefined;
      } else {
        // eslint-disable-next-line no-var
        var error = thrown as AxiosError | ApiResult | Error | string;
      }

      try {
        delete this._cancelToken;
        const result =
          typeof error === "object" && "response" in error
            ? (error.response as
                | AxiosResponse<ListResult<TResult> | ItemResult<TResult>>
                | undefined)
            : undefined;

        let resultJson;
        this.__rawResponse.value = result;
        try {
          resultJson = result && (await parseApiResult(result.data));
        } finally {
          // Not before the await: a render in between would show the failure without its message.
          this.wasSuccessful = false;
        }
        if (resultJson) {
          this.setResponseProps(resultJson);
        } else {
          this.message = getMessageForError(error);
        }

        const onRejected = this._callbacks.onRejected;
        for (let i = 0; i < onRejected.length; i++) {
          const cb = onRejected[i];
          const cbResult = cb.apply(thisArg, [this]);
          if (cbResult instanceof Promise) {
            await cbResult;
          }
        }
      } finally {
        this.isLoading = false;
      }

      throw error;
    } finally {
      this._pendingPromise = undefined;

      if (this._debounceSignal) {
        this._debounceSignal.resolve();
        this._debounceSignal = null;
      }
    }
  }

  constructor(
    apiClient: ApiClient<any>,
    invoker: ApiCallerInvoker<
      TArgs,
      ApiResultPromise<TResult> | undefined | void,
      ApiClient<any>
    >,
  ) {
    super(apiClient, invoker);
  }
}

// Detect unloads to suppress "request aborted" failures (https://github.com/IntelliTect/Coalesce/issues/296).
let windowUnloading = false;
window.addEventListener("beforeunload", (e) => {
  windowUnloading = true;
  // unflag the unload after a moment in case it gets user-canceled
  setTimeout(() => (windowUnloading = false), 1000);
});

function purgeStaleCacheEntries(storage: Storage | undefined | null) {
  if (!storage || typeof storage.length !== "number") return;
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)!;
    if (!key.startsWith("coalesce:")) continue;

    const item = storage.getItem(key)!;
    try {
      const { time, maxAge } = JSON.parse(item);
      if (typeof time != "number" || typeof maxAge != "number") continue;

      if (time < Date.now() / 1000 - maxAge) {
        storage.removeItem(key);
        i--;
      }
    } catch {
      // Do nothing - entry probably wasn't valid json and isn't a valid coalesce api response cache entry.
    }
  }
}

interface CacheGroupEntry {
  time: number;
  size: number;
}

interface CacheGroupMetadata {
  entries: Record<string, CacheGroupEntry>;
}

function enforceGroupLimits(
  storage: Storage,
  groupKey: string,
  cacheKey: string,
  entrySize: number,
  entryTime: number,
  maxEntries?: number,
  maxBytes?: number,
) {
  const groupStorageKey = `coalesce:group:${groupKey}`;
  let metadata: CacheGroupMetadata;

  try {
    const raw = storage.getItem(groupStorageKey);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;

    metadata =
      parsed &&
      typeof parsed === "object" &&
      "entries" in parsed &&
      (parsed as any).entries &&
      typeof (parsed as any).entries === "object"
        ? (parsed as CacheGroupMetadata)
        : { entries: {} };
  } catch {
    metadata = { entries: {} };
  }

  // Add/update current entry
  metadata.entries[cacheKey] = { time: entryTime, size: entrySize };

  // Remove references to entries that no longer exist in storage
  for (const key of Object.keys(metadata.entries)) {
    if (key !== cacheKey && storage.getItem(key) === null) {
      delete metadata.entries[key];
    }
  }

  // Sort entries by time (oldest first) for eviction
  const sortedEntries = Object.entries(metadata.entries).sort(
    ([, a], [, b]) => a.time - b.time,
  );

  // Evict oldest entries to satisfy maxEntries
  while (maxEntries != null && sortedEntries.length > maxEntries) {
    const [evictKey] = sortedEntries.shift()!;
    storage.removeItem(evictKey);
    delete metadata.entries[evictKey];
  }

  // Evict oldest entries to satisfy maxBytes (always keep at least the newest entry)
  if (maxBytes != null) {
    let totalSize = sortedEntries.reduce((sum, [, e]) => sum + e.size, 0);
    while (totalSize > maxBytes && sortedEntries.length > 1) {
      const [evictKey, evictEntry] = sortedEntries.shift()!;
      totalSize -= evictEntry.size;
      storage.removeItem(evictKey);
      delete metadata.entries[evictKey];
    }
  }

  storage.setItem(groupStorageKey, JSON.stringify(metadata));
}

purgeStaleCacheEntries(localStorage);
purgeStaleCacheEntries(sessionStorage);

export interface ItemApiState<
  TArgs extends any[],
  TResult,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  TMethod extends ItemMethod | undefined = ItemMethod,
> {
  // Do not put a doc comment on the call signature:
  // it'll hide the doc comment of the caller's definition.
  (...args: TArgs): Promise<TResult>;
}
export class ItemApiState<
  TArgs extends any[],
  TResult,
  TMethod extends ItemMethod | undefined = ItemMethod,
> extends ApiState<TArgs, TResult> {
  /** The metadata of the method being called, if it was provided. */
  $metadata?: TMethod;

  private readonly __validationIssues = ref<ValidationIssue[] | null>(null);
  /** Validation issues returned by the previous request. */
  get validationIssues() {
    return this.__validationIssues.value;
  }
  set validationIssues(v) {
    this.__validationIssues.value = v;
  }

  private readonly __result = ref<Exclude<TResult, undefined> | null>(
    null,
  ) as Ref<Exclude<TResult, undefined> | null>;
  /** Principal data returned by the previous request. */
  get result(): Exclude<TResult, undefined> | null {
    return this.__result.value;
  }
  set result(v: Exclude<TResult, undefined> | null) {
    this.__result.value = v;
    if (this.$metadata?.return.type == "void") {
      this.hasResult = !!this.wasSuccessful;
    } else {
      this.hasResult = v != null;
    }
  }

  override get rawResponse() {
    return super.rawResponse as
      | AxiosResponse<ItemResult<Exclude<TResult, undefined>>>
      | undefined;
  }

  constructor(
    apiClient: ApiClient<any>,
    invoker: ApiCallerInvoker<
      TArgs,
      ApiResultPromise<TResult> | undefined | void,
      ApiClient<any>
    >,
  ) {
    super(apiClient, invoker);
  }

  public override reset(): void {
    super.reset();
    this.result = null;
    this.validationIssues = null;
    if (this._objectUrl?.url) {
      URL.revokeObjectURL(this._objectUrl.url);
      this._objectUrl.url = undefined;
      this._objectUrl.target = undefined;
      this._objectUrl = undefined;
    }
  }

  private _objectUrl?: {
    url?: string;
    target?: TResult;
    hooked: WeakSet<VueInstance>;
    active: number;
  };
  /** If the result is a blob or file, returns an Object URL representing that result.
   * @see https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL
   * @param vue A Vue instance through which the lifecycle of the object URL will be managed.
   */
  public getResultObjectUrl(
    vue: VueInstance | null | undefined = getCurrentInstance(),
  ): undefined | (TResult extends Blob ? string : never) {
    const result = this.result;
    if (result == this._objectUrl?.target) {
      // We have a stored URL, and the current result is what that URL was made for.
      // OR, we have no stored URL, and the current result is also null-ish.
      // Return that stored URL.

      // @ts-expect-error TS can't infer that this is correct.
      return this._objectUrl?.url;
    }

    if (this._objectUrl?.url) {
      // If we got this far and we have a stored URL, it doesn't match the current result.
      // Destroy that URL and then we'll make a new one.
      URL.revokeObjectURL(this._objectUrl?.url);
    }

    if (!(result instanceof Blob)) return undefined;
    // Result is useful as an object url. Make one!

    this._objectUrl ??= {
      hooked: new WeakSet(),
      active: 0,
    };
    const objUrl = this._objectUrl!;
    objUrl.url = URL.createObjectURL(result);
    objUrl.target = result;

    if (vue && !objUrl.hooked.has(vue)) {
      objUrl.active++;
      objUrl.hooked.add(vue);
      onBeforeUnmount(() => {
        objUrl.active--;
        if (objUrl.url && objUrl.active == 0) {
          URL.revokeObjectURL(objUrl.url);
          objUrl.url = undefined;
          objUrl.target = undefined;
        }
      }, getInternalInstance(vue));
    }

    // @ts-expect-error TS can't figure out that we correctly narrowed on TResult here.
    return this._objectUrl.url;
  }

  /** For a file-returning method, invokes the endpoint as a native browser download.
   * `isLoading` stays true, and the returned promise pending, until the server starts sending the file.
   * The browser then downloads it without loading it into memory, and `result` is set to null.
   *
   * Only GET and POST methods without file parameters are supported,
   * and the request is authenticated only by cookies.
   */
  public download(...args: TArgs): Promise<void> {
    return this._invokeDownload(this.invoker, args);
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
  protected _invokeDownload(invoker: Function, args: any[]): Promise<void> {
    const promise = (this._pendingPromise = this._invokeInternal(
      this,
      (apiClient: ApiClient<any>, ...rest: any[]) => {
        // apiClient is a per-request clone.
        apiClient._nativeDownload = true;
        return invoker
          .apply(this, [apiClient, ...rest])
          ?.then((r: AxiosResponse | undefined) => {
            if (r && !(r.config as any)?.__coalesce_native_download) {
              throw new Error(
                "download() requires the caller's invoker to make its request with the API client it is given.",
              );
            }
            return r;
          });
      },
      args,
    ));
    return promise.then(() => {});
  }

  protected setResponseProps(data: ItemResult<TResult>) {
    this.wasSuccessful = data.wasSuccessful;
    this.message = data.message || null;

    if ("validationIssues" in data) {
      this.validationIssues = data.validationIssues || null;
    } else {
      this.validationIssues = null;
    }
    if ("object" in data) {
      this.result = (data.object ?? null) as Exclude<TResult, undefined> | null;
    } else {
      this.result = null;
    }
  }
}

export class ItemApiStateWithArgs<
  TArgs extends any[],
  TArgsObj,
  TResult,
  TMethod extends ItemMethod | undefined = ItemMethod,
> extends ItemApiState<TArgs, TResult, TMethod> {
  private readonly __args = ref<TArgsObj>() as Ref<TArgsObj>;
  /** Values that will be used as arguments if the method is invoked with `this.invokeWithArgs()`. */
  get args() {
    return this.__args.value;
  }
  set args(v) {
    this.__args.value = v;
  }

  public override reset(resetArgs = true) {
    super.reset();
    if (resetArgs) {
      this.resetArgs();
    }
  }

  /** Invokes a call to this API endpoint.
   * If `args` is not provided, the values in `this.args` will be used for the method's parameters. */
  public invokeWithArgs(args: TArgsObj = this.args): Promise<TResult> {
    // Copy args so that if we're debouncing,
    // the args at the point in time at which invokeWithArgs() was
    // called will be used, rather than the state at the time when the actual API call gets made.
    args = { ...args };

    return (this._pendingPromise = this._invokeInternal(
      this,
      this.argsInvoker,
      [args],
    ));
  }

  /** Replace `this.args` with a new, blank object containing default values (typically nulls) */
  public resetArgs() {
    this.args = createArgs(this.argsFactory, this.$metadata);
  }

  /** Invoke a call to the API endpoint after an affirmative confirmation from the user.
   * If `args` is not provided, the values in `this.args` will be used for the method's parameters. */
  public confirmInvokeWithArgs(message: string, args: TArgsObj = this.args) {
    if (!confirm(message)) return;
    return this.invokeWithArgs(args);
  }

  /** Like `download()`, using `args`, or `this.args` if `args` is not provided. */
  public downloadWithArgs(args: TArgsObj = this.args): Promise<void> {
    return this._invokeDownload(this.argsInvoker, [{ ...args }]);
  }

  /** Returns the URL for the endpoint, including querystring parameters, if invoked using `this.args`. */
  get url() {
    const request = this.apiClient._observeRequests(() => {
      this.argsInvoker.apply(this, [this.apiClient, this.args]);
    }, false)[1][0].request;

    if (!request) return null;
    let url = AxiosClient.getUri(request);

    // Workaround for https://github.com/axios/axios/issues/2468.
    // Prepend the baseURL if not already present
    // (It might be present e.g. if the above issue gets fixed).
    const baseURL = AxiosClient.defaults.baseURL;
    if (baseURL && !url.startsWith(baseURL)) {
      url = baseURL.replace(/\/+$/, "") + url;
    }
    return url;
  }

  constructor(
    apiClient: ApiClient<any>,
    invoker: ApiCallerInvoker<
      TArgs,
      ApiResultPromise<TResult> | undefined | void,
      ApiClient<any>
    >,
    private argsFactory: () => TArgsObj,
    private argsInvoker: ApiCallerArgsInvoker<
      TArgsObj,
      ApiResultPromise<TResult> | undefined | void,
      ApiClient<any>
    >,
  ) {
    super(apiClient, invoker);
    this.resetArgs();
  }
}

export interface ListApiState<
  TArgs extends any[],
  TResult,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  TMethod extends ListMethod | undefined = ListMethod,
> {
  /** Invokes a call to this API endpoint. */
  (...args: TArgs): Promise<TResult>;
}
export class ListApiState<
  TArgs extends any[],
  TResult,
  TMethod extends ListMethod | undefined = ListMethod,
> extends ApiState<TArgs, TResult> {
  /** The metadata of the method being called, if it was provided. */
  $metadata?: TMethod;

  private readonly __page = ref<number | null>(null);
  /** Page number returned by the previous request. */
  get page() {
    return this.__page.value;
  }
  set page(v) {
    this.__page.value = v;
  }

  private readonly __pageSize = ref<number | null>(null);
  /** Page size returned by the previous request. */
  get pageSize() {
    return this.__pageSize.value;
  }
  set pageSize(v) {
    this.__pageSize.value = v;
  }

  private readonly __pageCount = ref<number | null>(null);
  /** Page count returned by the previous request. */
  get pageCount() {
    return this.__pageCount.value;
  }
  set pageCount(v) {
    this.__pageCount.value = v;
  }

  private readonly __totalCount = ref<number | null>(null);
  /** Total Count returned by the previous request. */
  get totalCount() {
    return this.__totalCount.value;
  }
  set totalCount(v) {
    this.__totalCount.value = v;
  }

  private readonly __result = ref<Exclude<TResult, undefined> | null>(
    null,
  ) as Ref<Exclude<TResult, undefined> | null>;
  /** Principal data returned by the previous request. */
  get result(): Exclude<TResult, undefined> | null {
    return this.__result.value;
  }
  set result(v: Exclude<TResult, undefined> | null) {
    this.__result.value = v;
    this.hasResult = v != null;
  }

  override get rawResponse() {
    return super.rawResponse as
      | AxiosResponse<
          ListResult<
            Exclude<TResult, undefined> extends (infer R)[] ? R : never
          >
        >
      | undefined;
  }

  constructor(
    apiClient: ApiClient<any>,
    invoker: ApiCallerInvoker<
      TArgs,
      ApiResultPromise<TResult> | undefined | void,
      ApiClient<any>
    >,
  ) {
    super(apiClient, invoker);
  }

  override reset() {
    super.reset();
    this.result = null;
    this.totalCount = null;
    this.pageCount = null;
    this.pageSize = null;
    this.page = null;
  }

  protected setResponseProps(
    data: ListResult<
      Exclude<TResult, undefined> extends (infer R)[] ? R : never
    >,
  ) {
    this.wasSuccessful = data.wasSuccessful;
    this.message = data.message || null;

    this.page = data.page ?? null;
    this.pageSize = data.pageSize ?? null;
    this.pageCount = data.pageCount ?? null;
    this.totalCount = data.totalCount ?? null;

    if ("list" in data) {
      this.result = (data.list || []) as Exclude<TResult, undefined> | null;
    } else {
      this.result = null;
    }
  }
}

export class ListApiStateWithArgs<
  TArgs extends any[],
  TArgsObj,
  TResult,
  TMethod extends ListMethod | undefined = ListMethod,
> extends ListApiState<TArgs, TResult, TMethod> {
  private readonly __args = ref<TArgsObj>() as Ref<TArgsObj>;
  /** Values that will be used as arguments if the method is invoked with `this.invokeWithArgs()`. */
  get args() {
    return this.__args.value;
  }
  set args(v) {
    this.__args.value = v;
  }

  public override reset(resetArgs = true) {
    super.reset();
    if (resetArgs) {
      this.resetArgs();
    }
  }

  /** Invokes a call to this API endpoint.
   * If `args` is not provided, the values in `this.args` will be used for the method's parameters. */
  public invokeWithArgs(args: TArgsObj = this.args): Promise<TResult> {
    args = { ...args }; // Copy args so that if we're debouncing,
    // the args at the point in time at which invokeWithArgs() was
    // called will be used, rather than the state at the time when the actual API call gets made.
    return (this._pendingPromise = this._invokeInternal(
      this,
      this.argsInvoker,
      [args],
    ));
  }

  /** Replace `this.args` with a new, blank object containing default values (typically nulls) */
  public resetArgs() {
    this.args = createArgs(this.argsFactory, this.$metadata);
  }

  /** Invoke a call to the API endpoint after an affirmative confirmation from the user.
   * If `args` is not provided, the values in `this.args` will be used for the method's parameters. */
  public confirmInvokeWithArgs(message: string, args: TArgsObj = this.args) {
    if (!confirm(message)) return;
    return this.invokeWithArgs(args);
  }

  constructor(
    apiClient: ApiClient<any>,
    invoker: ApiCallerInvoker<
      TArgs,
      ApiResultPromise<TResult> | undefined | void,
      ApiClient<any>
    >,
    private argsFactory: () => TArgsObj,
    private argsInvoker: ApiCallerArgsInvoker<
      TArgsObj,
      ApiResultPromise<TResult> | undefined | void,
      ApiClient<any>
    >,
  ) {
    super(apiClient, invoker);
    this.resetArgs();
  }
}

export type AnyArgCaller<
  TArgs extends any[] = any[],
  TArgsObj = any,
  TResult = any,
> =
  | ListApiStateWithArgs<TArgs, TArgsObj, TResult>
  | ItemApiStateWithArgs<TArgs, TArgsObj, TResult>;

declare module "@vue/reactivity" {
  export interface RefUnwrapBailTypes {
    // Prevent Vue's type helpers from brutalizing these types,
    // which are manually marked to skip reactivity (ReactiveFlags_SKIP)
    // and therefore are never unwrapped anyway.
    coalesceApiModels: ApiState<any, any> | ApiClient<any>;
  }
}
