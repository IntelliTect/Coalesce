# 7.0.0

## Breaking Changes
- Dropped support for .NET 8 and .NET 9.
- The generated ViewModel stubs for abstract model types have been replaced by static objects with a static `.load(id)` method that returns a standard `ItemApiState` caller. They are no longer exposed as instantiable proxy objects that mutate themselves into the correct implementation type after `$load`ing from the server - this approach did not fully satisfy the TypeScript contract of the derived types at runtime and otherwise attempted (and failed) to provide a concrete instance of a type that should not actually be instantiable.
- Removed the `coalesce_generate` MCP tool, which was created back when agents didn't support terminal auto-approvals. Update your projects' agent guidance to instead run `dotnet coalesce` in your `.Web` project.
- The default `color` of `c-datetime-picker` is now `primary` instead of `secondary`. Pass `color="secondary"` to restore the previous appearance.
- `ListViewModel.$startAutoSave`/`$useAutoSave` options are now typed against the list's item type, so `predicate` receives an item rather than the list, matching runtime behavior.
- Admin pages have a new look, markup and CSS classes. Styles that target their internals may need updating.

## Frontend
- Added the `useTemporal` option to `coalesce.json`. With it on, generated TypeScript uses `Temporal.Instant`, `Temporal.PlainDateTime`, `Temporal.PlainDate` and `Temporal.PlainTime` instead of `Date` for `DateTimeOffset`, `DateTime`, `DateOnly` and `TimeOnly`, and `Temporal.Duration` for `TimeSpan`. The generated metadata has a new type discriminator for each. coalesce-vue and coalesce-vue-vuetify3 work with either setting. See [Temporal](https://coalesce.intellitect.com/topics/working-with-dates.html#temporal).
- Date `format` options can now be `Intl.DateTimeFormat` options, such as `{ dateStyle: "medium" }`, with an optional `locale`.
- Added `adminExtensions` option to `createCoalesceVuetify()`, allowing per-type or global extension components to be injected into admin pages. Supported extension points: `tableToolbarActions`, `editorToolbarActions`, `editorActions`, `tableRowActions`, `tablePageHeader`, and `editorPageHeader`. Each corresponding component also exposes a slot for conventional per-instance customization.
- Added `adminOverrides` option to `createCoalesceVuetify()`, allowing custom Vue components to replace the default input and/or display components used in admin pages (`c-admin-editor`, `c-admin-method`, `c-table`) for specific model properties, method parameters, or method return values.
- Admin pages: added `variant`, `density`, `titlePlacement`, `methods`, `toolbarLayout`, `pagination` and `fillHeight`. Apps can set them for every page with Vuetify's `defaults`. The table and editor pages gained `#title`, `#description` and `#append` slots.
- `c-admin-table-toolbar`: the new `layout` prop arranges the toolbar from named parts. Each part has a `#part-<name>` slot.
- Added the `c-list-filter-chips` filter bar. Each filter's editor fits its type.
- `c-table`, `c-loader-status` and `c-admin-method`: added `fillHeight`. `c-table`: added the `#header-append` slot and the `contextmenu:header` event.
- `c-table` clamps long text to three lines and shows the full text in a tooltip. In edit mode it's a grid of borderless inputs. MultilineText columns take the table's spare width, and Show more expands their full text in place. The `--c-table-lines` CSS variable sets the line limit for a table or column.
- `c-admin-table` column headings have a menu to sort, filter or hide the column.
- `c-display` shows booleans as "Yes" and "No".
- `c-list-range-display` and `c-list-page` format numbers with thousands separators, and the range uses an en dash: "1–10 of 2,238".
- A successful API response that isn't JSON now fails with "The server returned an empty response." or "The server returned an unexpected response." instead of "Unexpected {content type} {type} response from server.". The URL, status and content type are logged with `console.error`.
- `c-admin-audit-log-page`: long property values collapse to three lines, and a link opens the full values in a dialog.
- API callers (`ItemApiState`, `ListApiState`) are now awaitable. `await caller` now resolves to `caller.result` after the current operation is complete, or resolves immediately to the previous result if no operation is in progress.
- `useAppUpdateCheck` now also listens for Vite's `vite:preloadError` event, showing the update notification when dynamic imports fail due to stale chunks after a deployment.
- `useAppUpdateCheck` now persists the observed build in `sessionStorage` (keyed by a fingerprint of loaded script URLs), enabling detection of server updates after a browser discards and restores a tab from cached HTML.
- Added `download()` and `downloadWithArgs()` to item API callers for file-returning methods. `isLoading` stays true until the server starts sending the file, then the browser downloads it natively. `createCoalesceVuetify`'s new `adminNativeDownloads` option makes the admin Download button use this.
- Added `limit` option to `useResponseCaching` to cap the number (`maxEntries`) or total size (`maxBytes`) of cached responses per endpoint group. Oldest entries are evicted first when limits are exceeded.
- Added `orderBy` option to `BulkSaveOptions`, allowing customization of the order in which items are sent to the server during a bulk save.
- Method parameter default values, from `[DefaultValue]` or C# default values, are now included in metadata and used to initialize API caller `args`.
- `c-select`: Added `returnViewModel` prop, enabling ViewModel instances to be returned directly when bound with `for="TypeName"`.
- Added `onStart`, `onStop`, `onSaved`, and `onError` callbacks to `AutoSaveOptions` (`$startAutoSave`/`$useAutoSave`). Each callback receives the affected view model.
- `c-datetime-picker`: Assorted UI and UX improvements and fixes.
- `c-datetime-picker`: Added `lazy` prop (also usable as the `lazy` modifier on `v-model`) that defers updates to the bound value until the input is committed, rather than publishing every keystroke.
- `c-datetime-picker`: Added `openOn` prop selecting what opens the popup: `field` (default), `icon`, `focus`, `picker-only` (the text field can't be typed into), or `none`. Arrow up/down also opens it in every mode but `none`.
- `c-datetime-picker`: Added `menuProps` for passing props to the popup's `v-menu` (e.g. `location`), and `v-model:menu` for opening and closing it from outside the component.
- `$makeCaller` accepts an args invoker without an args factory when given method metadata, creating the args object from the method's parameter metadata. Generated ViewModel method callers now use this, emitting the args type as an annotation instead of a runtime factory.
- `c-display`: now auto-refreshes date distance formatting (`format: { distance: true }`) using an adaptive refresh interval based on the displayed distance.
- Date distance formatting accepts `strict: true` to format with `formatDistanceToNowStrict`, with optional `unit` and `roundingMethod`.
- Added `ListViewModel.$effectivePage`, which is `$page` limited to the last page. `$previousPage()` and `$nextPage()` step from it.
- Fixed `parseJSONDate` incorrectly adding 1900 to years 0-99 due to JavaScript's `Date` constructor behavior (e.g. "0001-01-01" was parsed as year 1901).
- Fixed `$save` invocations downgrading type discriminators to their base types on nested polymorphic objects.
- Fixed `purgeStaleCacheEntries` crashing at module import when `localStorage`/`sessionStorage` are `undefined` (e.g. Node 26 without `--localstorage-file`, Vitest with jsdom on Node 26).
- Fixed `c-datetime-picker` and `c-select` ignoring a passed `append-inner-icon`, and `c-datetime-picker` ignoring a passed `placeholder`. An empty `append-inner-icon` removes the icon.
- Fixed `c-datetime-picker` with `openOn="icon"` dropping a passed `click:append-inner` listener.
- Fixed the admin table's Create button showing when the app has no `coalesce-admin-item` route.
- Fixed a list request for the page just past the last one returning an empty page instead of the last page.
- Fixed `c-admin-audit-log-page`'s Entity Type filter showing its label raised while empty.
- Fixed a failed API call setting `wasSuccessful` before `message`.
- Fixed readonly `c-select` showing a pointer cursor on its icon and preventing its selected item's text from being selected.
- Fixed `c-select` in single-select mode placing its text input on a line of its own when the selected item is too wide to fit on one line, adding an empty line to the bottom of the field.
- Fixed ViewModels throwing "Attempted to load a X ViewModel with a X object" after Vite HMR re-evaluates generated metadata.
- Fixed `MetadataToModelType<any>` causing TS2589 ("Type instantiation is excessively deep"), which could show up in code using `c-select`.
- Fixed `c-datetime-picker` with `native` reading a typed value in the browser's time zone instead of its `timeZone`.
- Fixed `c-datetime-picker`'s `allowedDates` rejecting every date when given an array, and checking a different day than the calendar shows for a value with a time zone.
- Fixed `c-datetime-picker`'s `step` rounding in UTC, which gave the wrong minute in time zones whose offset isn't a whole number of hours.
- Fixed `c-datetime-picker` giving a day picked for an empty date-only field the current hour instead of midnight.
- Fixed reloading a collection replacing its ViewModels, and losing their unsaved changes, when the primary key is a `Date`.
- Fixed `c-select` with `multiple` emitting `Date` keys as ISO strings.
- Fixed `c-input` for a `[DataType("Color")]` string showing black when the value is null. Unless the property is required, the field has a clear button to set it back to null.

## Backend
- Added support for NodaTime's `Instant`, `LocalDateTime`, `LocalDate` and `LocalTime`, which work like `DateTimeOffset`, `DateTime`, `DateOnly` and `TimeOnly`. See [NodaTime](https://coalesce.intellitect.com/topics/working-with-dates.html#nodatime).
- Added .NET 11 target. The `net11.0` assemblies are compiled with runtime async (`<Features>runtime-async=on</Features>`).
- Added `IntelliTect.Coalesce.MultiTenancy` package, extracting the template's multi-tenancy database mechanics into a library.
- Open generic data sources whose single type parameter is constrained to a base class are now automatically available as data sources for that base class and all derived entity types.
- Added `headerComment` generator configuration option to emit custom comments at the start of all generated files.
- Added `[AITool]`, which generates Microsoft.Extensions.AI tools for models, data sources and methods, as an alternative to `[SemanticKernel]` for Microsoft Agent Framework or any `IChatClient`. `services.AddCoalesceAITools(assembly)` registers the generated tools as keyed `AITool` services, and `CoalesceOptions.OnAIToolExecuting` runs before each tool call. CRUD and data source tools carry MCP-style read-only, destructive and idempotent hints, methods carry the hints set on their `[AITool]`, and `[AITool(RequireApproval = true)]` wraps a tool in `ApprovalRequiredAIFunction`.
- Audit logging now records EF Core complex properties and complex collections, with their old and new values as JSON in the shape EF stores them. Property exclusions, inclusions, and `Format` apply to them; `Format` receives the JSON string, and `FormatType` doesn't match them. `AuditEntryProperty.MemberEntry` holds the entry of any audited member, and `AuditEntryProperty.PropertyEntry` is `null` for complex ones.
- Added `SearchAttribute.Includes` and `SearchAttribute.Excludes` to scope search participation by the request `includes` value in `ApplyListSearchTerm`.
- `[DefaultOrderBy(Suppress = true)]` can now be placed on a collection navigation property to suppress the default sorting of that collection in the generated response DTO.
- A list filter value of `"null"` on a string property now matches `null` or empty values instead of the text `null`.
- Generated `[AITool]` and `[SemanticKernel]` functions set the includes string: `ai-list` for list functions, and `ai-get` for get, save and delete. A list function's description names the properties it leaves out that get returns. Results leave out null properties.
- Added `KnownIncludes`, with constants for the includes strings that Coalesce sets or gives a special meaning.
- `[DtoIncludes]` and `[DtoExcludes]` take each content view as a separate constructor argument, as well as a comma-delimited string.
- Standard data sources now cancel their queries when the client aborts the request. Override `GetEffectiveCancellationToken` to return `CancellationToken.None` to keep queries running.
- Fixed generated DTO `MapToModelOrNew` mapping a polymorphic property onto an existing instance of the wrong concrete type. It now constructs a new instance of the correct type when the incoming type differs from the existing one, while continuing to update in place when the types match.
- Fixed bulk saves running every delete after every save, which caused unique index violations when an entity was deleted and replaced by a new one with the same unique values. Deletes now run before saves unless a saved type has a foreign key to the deleted type.
- Fixed generated controllers throwing `ArgumentNullException` when an optional collection method parameter with a default value is omitted by the client.
- Fixed list requests failing when `orderBy` and `orderByDescending` name the same field.
- Fixed list requests failing when a `DateTimeOffset` filter value includes an offset or `Z`, such as `filter.date=2024-01-03T08:20:00-07:00`. That value now matches that exact time, regardless of the user's time zone.
- Fixed generated Semantic Kernel `save_*` functions, and other functions with object parameters, failing with "Object of type 'System.String' cannot be converted" when the model gives an enum value by name. To fix existing projects, pass `KernelPluginBase.JsonSerializerOptions` to `KernelPluginFactory.CreateFromType` where plugins are registered.
- Swashbuckle documents now give object-typed data source parameters the schema of their generated parameter DTO, as Microsoft.AspNetCore.OpenApi already did. Data source parameters on endpoints without a `DataSource` parameter, such as delete, now have descriptions in both.
- Fixed `Microsoft.AspNetCore.OpenApi` documents having empty schemas for properties and components of recursive types reached through a polymorphic type ([dotnet/aspnetcore#65759](https://github.com/dotnet/aspnetcore/issues/65759), [dotnet/aspnetcore#71091](https://github.com/dotnet/aspnetcore/issues/71091)).

## Template Changes
- The template targets .NET 11.
- Upgraded to Aspire 17. The AppHost is now a `Microsoft.NET.Sdk` project that references `Aspire.Hosting.AppHost` and `Aspire.Hosting.Dotnet` instead of using `Aspire.AppHost.Sdk`, and registers projects with `AddDotnetProject` instead of `AddProject<T>`. Running the AppHost requires the [Aspire CLI](https://aspire.dev/get-started/install-cli/). The AI chat feature uses `Aspire.Azure.AI.Extensions.OpenAI` in place of the discontinued `Aspire.Azure.AI.OpenAI`, which registers an `OpenAIClient` instead of an `AzureOpenAIClient`. To migrate an existing project, follow [Aspire's upgrade guide](https://aspire.dev/whats-new/upgrade-aspire/).
- The AI Chat feature uses Microsoft Agent Framework and `[AITool]` instead of Semantic Kernel and `[SemanticKernel]`. `AIAgentService` runs a `ChatClientAgent` over the registered `IChatClient`, with the generated tools registered as keyed `AITool` services. Chat histories saved by the Semantic Kernel version start a new conversation.
- The OpenAPI feature uses ASP.NET Core's `Microsoft.AspNetCore.OpenApi` instead of Swashbuckle, and serves the document at `/openapi/current.json`. To migrate an existing project, replace the `IntelliTect.Coalesce.Swashbuckle` package with `Microsoft.AspNetCore.OpenApi`, `AddSwaggerGen` with `AddOpenApi`, and `MapSwagger` with `MapOpenApi`, and remove `OpenApiRoutePattern` from `MapScalarApiReference`.
- `VDatePicker` now defaults to `controlVariant: "modal"`.
- Removed the Vuetify 4 CSS layer ordering workaround from `index.html`. `main.ts` now imports `vuetify/styles` before anything else, so Vuetify's layer order is declared before any component styles load. To migrate an existing project, move `import "vuetify/styles";` to the top of `main.ts`, delete the `<style>` block of `@layer` declarations from `index.html`, and upgrade `vite` to `^8.4.0`.
- Terraform now targets `hashicorp/azurerm` `~> 5.8`. `azurerm_ai_services` is replaced by `azurerm_cognitive_account` (`kind = "AIServices"`), and the container apps subnet uses `service_endpoint` blocks instead of `service_endpoints`.
- Multi-tenancy database configuration is now provided by the `IntelliTect.Coalesce.MultiTenancy` package instead of inline code in `AppDbContext`. To migrate an existing project that doesn't diverge significantly from the previous out-of-the-box Coalesce template tenancy behavior:
  1. Add the package `IntelliTect.Coalesce.MultiTenancy`
  2. In `OnConfiguring`, replace `.AddInterceptors(new TenantInterceptor())` with:
     ```cs
     .UseCoalesceMultiTenancy<ITenanted>(t => t.TenantId, () => TenantIdOrThrow)
     ```
  3. Delete the `ConfigureTenancy` method, the `TenantInterceptor` class, and the `TenantIdValueGenerator` class from your `AppDbContext`. The `ITenanted` interface and `TenantedBase` class remain in your project — they are not provided by the library.
- The AI chat feature now deploys `gpt-6-luna` (`2026-09-22`) instead of the deprecated `gpt-4.1` in both the AppHost and Terraform, and `AIAgentService` sets `ChatOptions.Reasoning` to `ReasoningEffort.None`, which gpt-6 models require for function calling on Chat Completions.
- The GitHub Actions workflow and Azure Pipelines definition restore, build, test and publish with `--runtime linux-x64`, so their build output, deployment artifacts and container images only carry Linux x64 native libraries.
- `ASPNETCORE_WEBROOT` is set in the web project's `launchSettings.json` instead of `WebRootPath` in `Program.cs`, so `--webroot` can override it.
- `web.config` raises IIS's `maxQueryString` to 4096, since OAuth/OIDC sign-in callbacks, e.g. with Entra auth codes, can exceed the 2048 default.
- Fixed several passkey bugs: `RenamePasskey`/`DeletePasskey` returning HTTP 500 for a null `credentialId`, the "Add a new passkey" button showing on unsupported browsers, browsers lacking `PublicKeyCredential.toJSON` being treated as supported, a stale passkey credential overriding a password or code sign-in after navigating back to `/SignIn`, and an expired passkey sign-in request silently reloading `/SignIn`.

# 6.5.2
- Fix `c-input` using numeric enum values instead of string values for string-serialized enums (`[JsonStringEnumConverter]`), causing the selected item to not be found in the dropdown.

# 6.5.1
- Broad improvements to accessibility issues identified by axe-core across all components.
- `vue`, `date-fns`, and `date-fns-tz` are now peer dependencies instead of direct dependencies of `coalesce-vue` and `coalesce-vue-vuetify3`.
- Fix self-referential foreign key infinite recursion in code generation.
- Fix Vuetify 4 issues:
  - Margin issue in `c-admin-audit-log-page` `pre` elements
  - Color issue in `c-time-picker`.

- The template now uses pnpm instead of npm for better DX. To migrate an existing project:
  1. Install pnpm: `npm install -g pnpm`
  2. Delete `package-lock.json`, and copy `pnpm-workspace.yaml` and the root `package.json` from the template into your solution root (next to your `.slnx`). Add your web project as a package in the workspace (`packages: - YourProject.Web`).
  3. Run `pnpm install`.
  4. In `Program.cs`, add `c.PackageManagerCommand = "pnpm";` to `UseViteDevelopmentServer` options.
  5. Add any phantom dependencies that pnpm's strict `node_modules` structure reveals (e.g. `date-fns`, `date-fns-tz`). Build errors or runtime import failures will indicate which ones are missing.
  6. Update CI/CD scripts to use `pnpm` instead of `npm`. Add a step to install pnpm. Run `pnpm install --frozen-lockfile` from the solution root. Replace other `npm` commands with `pnpm`.

# 6.5.0
- Support enums annotated with `[JsonConverter(typeof(JsonStringEnumConverter))]` as string-serialized enums. These are generated as string-valued TypeScript enums and serialized as strings over the wire.
- Added `getPromise()` method to API callers, returning the current invocation's promise (or `undefined` if idle).
- Improved auto-save indicator in `c-admin-editor`.
- `c-list-filters` now uses new `noFilter` metadata to determine which properties are filterable, which results in proper alignment with what the server will allow.
- `CrudContext.User` now has a public setter, allowing the user principal to be overridden (e.g. for testing or non-HttpContext scenarios).
- `UseViteDevelopmentServer` now exposes a `PackageManagerCommand` option (defaults to "npm") to configure which package manager runs the dev script. Improved error messages when the configured package manager is not installed.
- Fix: `no-sort-in-computed` eslint rule false positive when sorting a locally-declared array variable inside `computed()`.
- Fix: Handle the possibility that Audit logging's `AuditInterceptor` can end up singleton under specific EF usage patterns (e.g. `AddDbContextFactory` + not using `OnConfiguring`).
- Re-exported `isAxiosError` from `coalesce-vue` to avoid phantom dependency on `axios`.

## Template Changes
- Added Vuetify 4 CSS layer ordering to `index.html` to work around Vite 8/Rolldown CSS ordering bugs.
- Replaced deprecated `typeface-roboto` package with `@fontsource/roboto/latin.css` and `@fontsource/roboto/latin-italic.css`.
- The first-party password/passkey login flow is now two-stage: enter username first, then choose between password, passkey, or a one-time email code. When `Passkeys` is enabled, users who sign in with password or email code are then prompted to create a passkey.
- `Role.Permissions` are no longer EF-mapped as enums. The EF property is now `List<string>`, with a `[NotMapped] PermissionEnums` wrapper that drops unrecognized values. This prevents `InvalidOperationException` when a `Permission` enum member is removed but old values remain in the database.
- Added rate limiting to authentication pages (sign-in, register, forgot password, reset password, email confirmation, external login) to mitigate brute-force abuse.

# 6.4.0
- Caller `args` objects now include `$metadata`, enabling `useBindToQueryString` to automatically serialize/deserialize their members correctly without custom `parse`/`stringify`.
- Added `app.UseAppVersionHeader()` middleware and `<CAppUpdateAlert>` component for detecting and notifying users when a new version of the application has been deployed.
- Added `[assembly: CoalesceMetadata<TAttribute>]`, an assembly-level attribute that causes any occurrences of the target attribute and its value to be generated into the TypeScript metadata.
- Added `eslint-plugin-coalesce` package with rules to detect common mistakes: `no-load-before-auto-load`, `no-sort-in-computed`, and `no-static-router-import`.
- Added `upgrade` prompt, `read_template_file` tool, and `read_changelog` tool to `coalesce-mcp` for AI-assisted project upgrades.

- Fix: Assorted issues with Microsoft.AspNetCore.OpenAPI generation. This is unfortunately still not likely high enough quality to use as a Swashbuckle replacement.
- Fix: c-select `autofocus` aggressively stealing focus from other elements.

## Template Changes
- Added `.npmrc` with `min-release-age=2` and `ignore-scripts=true` to mitigate supply chain attacks.
- Added Dependabot configuration for GitHub Actions dependency updates.
- Added Vite warmup for nested view files (`./src/views/**/*.vue`).
- Removed deprecated `baseUrl` from `tsconfig.json` and updated `paths` to use relative `./src/*` instead.
- Renamed deprecated VS Code setting `typescript.tsdk` to `js/ts.tsdk.path`.
- Added AI agent guidelines to `AGENTS.md`: prefer `read/problems` over `npm run build` for validation (to avoid breaking HMR), use SCSS in `.vue` files, and use `date-fns` for date formatting.
- Template test projects now use TUnit instead of xUnit.

# 6.3.0
- Added Vuetify 4 compatibility to coalesce-vue-vuetify3.
- Added support for EF Core 10 JSON-mapped complex type properties (`ComplexProperty`, `ComplexCollection`) on entity models. These properties are now fully serializable to/from the client, and direct mutations on the TypeScript side (including collection pushes and nested property assignments) correctly mark the ViewModel dirty.
- Fix: Don't suggest COA1001 for ambiguous `ItemResult<bool>` usages.

# 6.2.2
- Support C# 14
- Added `CoalesceOptions.OnKernelPluginExecuting` hook that is called when a new scope is created in `KernelPluginBase.InvokeScoped`. This enables per-scope initialization like setting tenant context on a DbContext.

# 6.2.1
- Handle `db.stored_procedure.name` in `AddHangfireSqlServerNoiseFilter`

# 6.2.0
- Add COA0014 analyzer to avoid incorrect usage of `NoAutoInclude`.
- Added `DefaultOrderByAttribute.Suppress` property to prevent properties from being used as fallback ordering.
- Assorted accessibility improvements
- `c-select` now supports `listProps` prop to pass props to the underlying v-list component.
- `c-select` now has a `list-item-outer` slot that provides full control over list item rendering with props (`props`, `selected`, `select`) for advanced customizations.

## Template Changes
- Added full suite of Terraform for Azure
- Added options for Azure KeyVault and Blob Storage
- Split EF migrations into a separate migrations assembly

# 6.1.1
- Fix `AddUrlHelper` to create a more full ActionContext when operating outside an MVC action.
- Fix errors thrown when filtering and searching on `System.DateOnly` properties.
- `c-select` now properly performs key equality operations on date primary keys.
- `c-list-filters` now properly handles filtering by date foreign keys.

# 6.1.0
- Added support for .NET 10
- API Callers now set `hasResult = true` for void-returning endpoints that have successfully loaded. This means that the `no-initial-content` flag on `c-loader-status` works as expected for void-returning endpoints.

# 6.0.4
- AuditLogging: Stored procedure cache was not being correctly persisted to avoid redundant `SELECT OBJECT_DEFINITION` queries.
- Added `CoalesceOptions.PreventAspNetBrowserRefresh()` utility method to block unwanted `aspnetcore-browser-refresh.js` script.
- Perf: use v-memo in `c-select` list items to avoid redundant re-renders.

# 6.0.3
- `c-select` now correctly respects the `filter` prop for enum collections.

# 6.0.2
- Fix error in c-select when keypress event has no key.
- Accept problem details error messages in API Callers.
- `c-list-page` once again correctly handles `noCount: true` lists.
- `c-input` no longer wraps default slot fallback content in a superfluous div.
- `c-table` no longer attempts to render input fields for server-generated PK fields in edit mode.
- `c-admin-editor` has better support for shared-key one-to-one relationships.
- `c-admin-editor`: added `props` prop to control listed fields.
- `c-admin-editor-page` no longer briefly shows editors while the item is initially loading.
- DTOs no longer generate MapToNew methods with unsatisfied `required` constraints.
- Fix results from `useResponseCaching` on `ViewModel`/`ListViewModel` `$load` callers getting flagged as dirty.
- Separate-key one-to-one relationships, which already weren't supported by Coalesce, will no longer emit incorrect metadata for the navigation prop on the principal side of the relationship. These properties now emit as "value" properties instead of as "referenceNavigation" properties.

# 6.0.1
- `createAspNetCoreHmrPlugin` now displays NPM package mismatches with the standard vite overlay instead of a custom overlay.
- `coalesce-mcp` now handles comments in `coalesce.json` files.

# 6.0.0

## Breaking Changes

- Vue 2 support has been dropped.
- The types generated for inheritance hierarchies have changed significantly. If two or more models in a type hierarchy (i.e. a base type and a derived type) are both exposed by Coalesce, that relationship is now reflected throughout the generated DTOs, generated TypeScript, and admin pages. The generated ViewModels classes for abstract classes are now just proxies intended to be used only for loading one of the concrete implementation types.
- `StandardBehaviors.AfterDelete` is now `AfterDeleteAsync` and has a different signature and semantics. Instead of modifying the resulting `item` and `includeTree` with `ref` parameters, these values can be optionally overridden by returning an ItemResult with its `Object` and `IncludeTree` properties populated with non-null values.
- `ViewModel.$getErrors` now returns a `string[]` instead of a `Generator<string>`.
- `IntelliTect.Coalesce.AuditLogging` now uses stored procedures by default to upsert audit log entries. You can disable this (e.g. if your application lacks permission to create/update stored procedures) by chaining `.WithStoredProcedures(false)` when you configure audit logging.
- The default debounce timer for auto-saves and auto-loads on ViewModels has changed from 1000ms to 300ms.
- The CommonJS build of coalesce-vue has been dropped - only the ESM build remains. Most projects should be unaffected.

## Features

- Added support for generating Semantic Kernel plugins from CRUD models and custom methods via the new `[SemanticKernel]` attribute. Semantic Kernel is a Microsoft framework that allows you to create AI Agents that can call tool functions provided by your application. This feature is in beta and may undergo breaking changes in non-major releases.
- Added `[SimpleModel]` attribute to explicitly declare types as Simple Models, allowing TypeScript outputs to be generated for types that are otherwise unused by Coalesce endpoints.
- Added a set of Roslyn analyzers to help avoid common issues and suggest improvements. These analyzers are included and enabled by default.
- All endpoints with bodies are now sent as JSON instead of form data, with the exception of endpoints that have file parameter(s) and no other non-scalar parameters.
- Coalesce's Vite middleware (`UseViteDevelopmentServer`) now checks if your installed NPM packages match what's defined in package.json and package-lock.json, presenting an in-browser warning if they do not. This helps avoid forgetting to reinstall packages after pulling down changes in multi-developer projects.
- Added MCP server (`coalesce-mcp`) to enable AI assistants to interact with Coalesce projects through code generation tools and template resources.
- Const fields in C#, if annotated with `[Coalesce]`, are now emitted into generated TypeScript.
- `System.Uri` is now supported as a type, mapping to a `string` in TypeScript.
- Interfaces used as parameters in Coalesce-exposed methods are now automatically injected from services, without the need to specify `[InjectAttribute]`. This does not include known data-like interfaces including `IEnumerable`, `ICollection`, and `IFile`.
- Custom methods now support descriptions via `DescriptionAttribute`. These are displayed in the admin pages. 
- Added `FileTypeAttribute` to control allowed file types for custom method file parameters.
- Added `ClientCacheDurationSeconds` property to `ExecuteAttribute` to customize client-side cache duration for GET custom methods with `VaryByProperty`.

### Typescript & Vue Components
- `ViewModel.$loadCleanData()` now returns the VM instance, to support call chaining.
- `ListViewModel` now has shorthand properties for `$search`, `$filter`, `$orderBy`, and `$orderByDescending`.
- `ListViewModel.$orderByToggle()` method added to cycle through ascending, descending, and no ordering for a field.
- `ApiCaller.useRefResponse()` and `ApiClient.$useRefResponse()` methods added to enable System.Text.Json reference preservation handling, which can significantly reduce response payload sizes by deduplicating identical objects.
- `useBindToQueryString` now automatically handles parsing of all properties of `ListParameters`, as well as their aliases on `ListViewModel`. Parsing no longer needs to be manually specified when binding to these properties.
- `useBindListParametersToQueryString`: New composable for binding all of a list's parameters to the query. Use with caution, see documentation for details.
- `c-admin-audit-log-page`: Added `userProp` prop to allow specifying a custom property name for user identification.
- `c-admin-display`: Binary values now render as links that will download the value as a file, instead of only showing the length in bytes.
- `c-datetime-picker`: Added prop `showTodayButton`
- `c-datetime-picker`: Enhanced keyboard navigation support - arrow keys navigate dates/times, Tab/Shift+Tab move between date and time pickers.
- `c-input` (enum): Added a `filter` prop for enum inputs to restrict the values available for selection.
- `c-input` (string): When the input's value changes to empty string, the value is instead emitted as `null`. This allows a user to return a field to its default, uninitialized state as if they had never typed in the field at all, which alleviates some validation edge cases like `[PhoneAttribute]` not treating `null` and `""` the same.
- `c-select`: When bound to a `ViewModel` or `ViewModelCollection`, selected items are converted to `ViewModel` instances before being emitted so that event handlers will receive the final object instance, rather than the intermediate plain model instance.
- `c-select`: Now supports binding to a non-many-to-many collection navigation property. Selecting an item will populate the foreign key of the dependent item, and deselecting an item will clear the foreign key. This mechanism is only available when using c-select directly - it is not delegated by c-input.
- `c-select`: The `create` prop now supports a `position` property to control whether the create item appears at the start ('start', default) or end ('end') of the dropdown list.
- `c-select-many-to-many`: The `itemTitle` prop now receives the existing selected middle entity instance, if there is one.
- `c-loader-status`: Added `show-success` prop and flag to display success messages when operations complete successfully.
- `c-loader-status`: Added `show-retry` prop and flag to display retry button for failed operations.
- `c-loader-status`: Added `prepend` and `append` slots, and `title` and `density` props.
- `c-list-filters`: Improved the UX of adding and modifying filters. Added the capability to show/hide columns alongside setting filters.

## Fixes
- Fix error in codegen when using JS reserved keywords or C# contextual keywords as parameter names.
- Default search behavior when no SearchAttribute is present no longer splits on spaces. The old behavior would result in multi-word searches failing to match because the default search behavior is StartsWith, not Contains.
- Fixed InvalidOperationException when searching on collection properties with no searchable child properties.
- `c-select` now receives proper disabled styling.
- `c-select` with `autoselect` now works reliably in dialogs.
- `c-select` multiple chips are no longer removable when the input is non-interactive.
- `c-select` with custom tabindex no longer focuses the outer wrapper.

## Template
- Added Aspire host project.
- Added option for Hangfire.
- Added option for other OAuth providers.

# 5.3.8

- Fix error in bulk saves where inheritance workaround added in 5.3.6 was not specific enough.

# 5.3.7

- Fix error in bulk saves where children of a model that has been `$remove()`'d would still attempt to create even if neither the children nor the removed model have PKs.

# 5.3.6

- Fix error in bulk saves where models that belong to inheritance hierarchies would get skipped over while performing collection fixup.

# 5.3.5

- Fix error in c-select-many-to-many when the near side is part of an inheritance hierarchy.

# 5.3.4

- Adjust DateTimeOffset handling to support Postgres restrictions of not allowing non-zero offsets.

# 5.3.3

- Add model validation error when ForeignKeyAttribute references a navigation prop that doesn't exist.
- Fix code gen performance regression introduced in 5.3.2

# 5.3.2

- Fix error in .NET 9 thrown by vite development middleware if the HTTPS cert directory doesn't exist.
- Fix `ViewModel.$load` and `ListViewModel.$load` not properly working with `.useResponseCaching()`.
- Entities that own multiple one-to-one relationships should no longer throw errors when generating.
- Don't duplicate data source parameters in OpenAPI parameter collections.
- Fix error `this._removeFromParentCollection is not a function` thrown when calling `ViewModel.$delete.confirmInvoke()`.
- Remove incorrect generation of `ReadFormAsync` for binary parameters on GET endpoints.

# 5.3.1

- Fix error thrown by `CoalesceApiDescriptionProvider` when a custom method on a model or service has an explicitly `[Inject]`ed data source parameter.

# 5.3.0

## Features

- Added `multiple` prop to `c-select`, allowing for the selection of multiple models.
- `c-select-many-to-many` is now based on `c-select` rather than `v-autocomplete`. As a result, it has gained support for all of the props and slots of `c-select`.
- Added strong types for pass-through Vuetify slots and props to `c-input`, `c-select`, `c-select-many-to-many`, and `c-datetime-picker`.
- Added a `color` prop to `c-datetime-picker`.
- Added experimental client-side support for System.Text.Json's PreserveReferences reference handling option in server responses. This does not require changes to your JSON settings in Program.cs - instead, it is activated by setting `refResponse` on the `DataSourceParameters` for a request (i.e. the `$params` object on a ViewModel or ListViewModel). This option can significantly reduce response sizes in cases where the same object occurs many times in a response.
- `useBindToQueryString`/`bindToQueryString` supports primitive collections from metadata without needing to specify explicit parsing logic
- Data Sources now support complex type (object, and arrays of objects) parameters
- Object and array data source parameters can now be passed as JSON, allowing for significantly reduced URL size for parameters like collections of numbers.

## Fixes

- `c-select` `open-on-clear` prop once again functions as expected.
- `c-select` now closes when changing focus to other elements on the page
- Multi-line strings now emit correctly into generated metadata (e.g. a multi-line description for a property)
- Validation attributes on data source parameters are enforced correctly

# 5.2.1

## Fixes

- API clients with response caching enabled were not passing parameters correctly

# 5.2.0

## Features

- Added support for .NET 9.
- Added a `reset` method to all [API caller objects](https://coalesce.intellitect.com/stacks/vue/layers/api-clients.html#api-callers). This method resets all stateful fields on the object to default values.
- Template: Added username/password auth option (aka individual user accounts, aka local accounts)

## Fixes

- Fix an ObjectDisposedException from `StandardBehaviors.GetExceptionResult` when using an `IDbContextFactory` in an `Execute[Save|Delete]Async` implementation.

# 5.1.0

## Features

- All Coalesce-generated endpoints that accept a formdata body now also accept a JSON body. Existing formdata endpoints remain unchanged. `coalesce-vue` does not yet use these new endpoints.
- Automatically produce user-friendly response messages in behaviors for Save and Delete operations that fail due to a violation of a SQL Server foreign key or unique constraint. This behavior can be controlled with the `DetailedEfConstraintExceptionMessages` setting in `.AddCoalesce(c => c.Configure(o => { ... }))`, or by overriding `StandardBehaviors.GetExceptionResult`. This is not a substitute for adding proper validation or other handling of related entities - it only exists to provide a better user experience in cases where the developer has forgotten to handle these situations. This behavior does respect Coalesce's security model and won't produce descriptions of types or values that the user is not allowed to see. (#468)
- Error responses now include inner exception messages when `DetailedExceptionMessages` is enabled. (#468)
- Add additional audit configuration methods to allow for allow-listing certain properties.
- `c-admin-table`: Clicking a row takes you to the details page (#465)
- `c-admin-table`: Always show button for details page (#465)

## Fixes

- Service controllers missing `ActionResult File(IFile)` method. (#474)
- Handle sequences of digits when converting PascalCase to Title Case ("Is24h" => "Is 24h") (#469)
- `c-select`: Not respecting disabled/readonly state in all cases when opening menu (#473)
- `c-select`: The "Max _N_ items retrieved" message now accounts for list calls that don't provide a count, e.g. by passing `noCount=true`.
- `c-admin-editor`: Don't show save button when read-only
- `c-admin-table`: Surgical saves not working for items added with the "Add Item" button in editable mode. (#472)

## Other

- `CoalesceOptions.DetailedEntityFrameworkExceptionMessages` has been renamed to `CoalesceOptions.DetailedEFMigrationExceptionMessages`

# 5.0.3

## Fixes

- Remove flawed logic that chooses the wrong foreign key for navigation properties where the target type of the navigation property has a primary key that also serves as a foreign key in some other relationship. In exceedingly rare cases, you may now have to add a `[ForeignKey(Name = ...)]` attribute to any navigation properties that may now throw a codegen validation error that their foreign key property cannot be discovered automatically. Related to this issue, `ClassViewModel.IsOneToOne` is now deprecated and slated for future removal.

# 5.0.2

## Features

- Make "not found" messages from data sources clearer when the ID is null or empty string. (#447)
- Added multi-tenancy options to the template. (#441, #461)

## Fixes

- Template: adjust manual chunking configuration to avoid circular deps. (#455)
- Audit logs: key props now respect configured property exclusions.
- Audit logs: improper default formatting for primitive collections. (#459)
- `c-admin-method` now preserves newlines when displaying success messages.
- `c-select` not defaulting optional method parameters as clearable.
- Method object parameters passed sent as null on the client were received as a default instance of the object on the server. (#456)
- Non-nullable value types as root custom method parameters were rejected by ModelState validation. (#464)

# 5.0.1

## Fixes

- `c-input` once again respects the validation rules defined by the bound ViewModel.
- `c-select-many-to-many`, when selecting an item, will now attempt to reuse a matching, previously removed item that has not yet been committed with a $bulkSave. This prevents unnecessary delete+create of the same item in a many-to-many when the user changes their mind about the inclusion of an item.

# 5.0.0

## Breaking Changes

- Support for Knockout.js, previously deprecated, has been fully removed.
- Drop all .NET targets except .NET 8

### Breaking: Backend/C#

- Removed automatic `DbContext.SaveChanges()` call from model instance method API endpoints. Model instance methods that intend to save any changes to the database now must inject a `DbContext` and perform this save explicitly. (#405)
- ASP.NET `ModelState` validation is now always performed against all inputs to all endpoints.
- `ClaimsPrincipalExtensions` has been removed. Claim names/types can vary significantly depending on the authentication schemes used within a project, so these are best left defined on a per-project basis. Replacements are present in the new Coalesce project template.
- `IDataSource.GetItemAsync` and `IDataSource.GetListAsync` no longer return tuples. The IncludeTree return from these methods is now attached to the ItemResult/ListResult.
- `StandardBehaviors.AfterSave` is now `AfterSaveAsync` and has a different signature and semantics. Instead of modifying the resulting `item` and `includeTree` with `ref` parameters, these values can be optionally overridden by returning an ItemResult with its `Object` and `IncludeTree` properties populated with non-null values.
- Generated DTOs now generate separate Parameter DTOs (for inputs) and Response DTOs (for outputs). This results in much cleaner and more accurate OpenAPI definitions.
- `IntelliTect.Coalesce.AuditLogging` no longer utilizes `Z.EntityFramework.Plus` - the internal implementation is now purpose-built for Coalesce's needs. Most of the configuration options that were useful to Coalesce applications have been preserved with the same API.
- Audit logging by default now only merges changes when all changes are to non-discrete properties. For all other changes, new records are inserted every time. A plain string is an example of a non-discrete property, while a foreign key is an example of a discrete property.
- `ListResult<T>` constructors have been adjusted to prevent incorrect overload resolution when cloning ListResult objects. The `IListResult` and `IApiResult` interfaces has been removed and replace with a non-generic `ListResult` abstract base class. (#445)

### Breaking: Frontend/Typescript

- Many dependency minimum versions increased, including `vue`, `vue-router`, `vuetify`, `typescript` (5.5+), `date-fns`, and more.
- `bindToQueryString`: some parameters were converted to an options object, overloads added for easier binding to a `ref` (#396)
- API callers (e.g. `ViewModel.$save`) now directly return the inner data from their response ListResult/ItemResult instead of returning the outer axios response. The raw response of the previous request is now available on `.rawResponse`.
- The content disposition of file downloads defaults to "inline" instead of "attachment". This allows files to be opened for display in a browser tab. Forced downloads can still be achieved by placing the `download` attribute on the HTML `a` tag that links to the endpoint's URL, or by setting `ForceDownload` on the `File` object instantiated in your C# method.
- `FilterParameters.filter` is always initialized to an empty object to make binding easier (no need to manually initialize it and sprinkle your code with null forgiveness operators).

## Deprecations

- Support for Vue 2 is officially deprecated. `coalesce-vue-vuetify2` will receive critical bugfixes, but will no longer receive new features that Vue 3 receives. If your application is still on Vue 2, you should [migrate ASAP](https://coalesce.intellitect.com/stacks/vue/vue2-to-vue3.html).
- `ControllerActionAttribute` has been merged into `ExecuteAttribute`.
- `LoadFromDataSourceAttribute` has been merged into `ExecuteAttribute`.
- `CreateControllerAttribute` deprecated in favor of using either `[InternalUse]` or `[Create]`/`[Read]`/`[Edit]`/`[Delete]` to preclude the API endpoints of types.
- TypeScript API clients: `withSimultaneousRequestCaching` renamed to `useSimultaneousRequestCaching`.
- `SecurityPermissionLevels.AllowAuthorized` has been renamed to `SecurityPermissionLevels.AllowAuthenticated` (this enum is used by security attributes).
- `ControllerAttribute` is deprecated.

## Features

- A new Coalesce project template has been created, with parameters for common features. Check this out on the Getting Started page in the documentation. (#438) (#428)

### Backend/C#/Codegen

- Support enum collections on models
- Warn during codegen when NPM dependency versions don't match NuGet versions. (#144)
- Add `--verify` parameter to Coalesce CLI, for use in CI builds to ensure that code generation was not forgotten.
- Added helpful error messages for database migration issues during development (#439)
- Treat `DataType.Html` as multiline text
- Reduced the verbosity of save validation error message
- IncludeTrees are now be produced from most forms of projected queries (#437)

### Frontend/Typescript

- Added a custom time picker to c-datetime-picker since the Vuetify one doesn't fit our needs. (#309, #411)
- Added support for explicit bulk saves to `c-admin-editor-page` and `c-admin-table-page`. This can be passed as a prop through their routes, and defaults to "auto" which requires an explicit save when creating a model that contains init-only fields. (#410)
- Typescript types improved for many coalesce-vue-vuetify3 components.
- Declare more permissive (and accurate) types for ViewModel object/collection props (#371)
- Generated DataSources are now always reactive - no need to explicitly wrap in `reactive` in order to bind parameters.
- DataSources namespaces are aliased onto generated ViewModel and ListViewModel classes.
- Model classes may now have descriptions (via C# attributes), visible in admin pages (#419)
- Support Suspense/KeepAlive in `bindToQueryString` (#396)
- Always show action button column in `c-table` (#420)
- Improved UX on editable admin tables
- Add `DisplayOptions` parameter to `ViewModel.$display` (#400)
- Add `ApiState.confirmInvoke` (#412)
- Add `ViewModel.$bulkSavePreview` (#413)
- Add `immediate` parameter to list auto-load
- Add `useSimultaneousRequestCaching` to ApiState

## Fixes

- OpenAPI definitions for file download endpoints are now emitted correctly. (#436)
- Data source parameters not passed to root data source for bulk saves
- Don't force init-only properties to be required. (#386)
- Stop defaulting persistent-clear enabled on c-select
- Don't attempt to show native datepicker on disabled/readonly c-datetime-picker (#407)
- `for="ModelType"` syntax not working on c-select-string-value
- `$savingProps` getting cleared a tick before model reload after save in vue3.
- Be more careful about automatically opening `c-select-string-value` when the search term changes.
- `c-select-string-value` search input bound incorrectly
- Broken PK detection for StandaloneEntities
- Bulk saves looking at wrong metadata to determine property relational role
- Prevent scroll jumps when c-loader-status progress bar shows/hides (even when placeholder is used).
- Stack overflow when reloading existing recursive ViewModel with recursive input
- Vue module augmentation incompatible with newer vue-router versions
- Vite-plugin: handle invalid local cert files
- Vite-plugin: handle nested `public` folder structures
- Remove opening delay when clicking a c-select.

---

Notice: Coalesce versions prior to v5 did not use a typical release cadence. The changes for these versions have been broken down by month, up through April 2023.

# 4.0.0 2024-07

- feat: support collections of primitives as data source parameters
- fix: #370 `<see>` comments in XML docs are dropped
- fix: autofocus on c-select
- fix: incorrect attribute inheritance in c-select
- fix: incorrect defaults for `clearable` in c-select
- fix: incorrect serialization of null datasource parameters

# 4.0.0 2024-06

- feat: add `additionalRoots` option to $bulkSave
- feat: add `$modelOnlyMode` to `ListViewModel` for more performant read-only usages.
- feat: ban async void
- feat: bulk save enhancements
- fix: stack overflow when reloading existing recursive ViewModel with recursive input

# 4.0.0 2024-05

- chore!: remove eol net7 target
- feat: support `instanceof` operator on models, even if the model was created from the model constructor
- feat: support for ServiceViewModel in c-admin-method(s?)
- fix: #385 display functions/components didn't handle many-to-many collections
- fix: bulk saves failing to save child objects that lack both a reference navigation and a foreign key to their parent.
- fix: don't generate `displayProp` metadata for datasources
- fix: allow null `model` prop on all components that accept it
- fix: c-select not propagating update:modelValue event for inputs that delegate to coalesce components

# 4.0.0 2024-04

- feat: #379 allow global suppression of auto-includes
- fix: don't generate `required` rules for properties that are not sent to the server
- fix: improve threadsafety of ReflectionRepository
- fix(audit): better logic for excluding empty entries that won't break on entities with alternate keys or composite keys.
- types: strongly type `key` parameter of `bindToQueryString`

# 4.0.0 2024-03

- feat: respect HiddenAttribute for methods in vue
- fix: c-select getting stuck on `defineModel` local values
- fix: support DateOnly and TimeOnly in bulkSave

# 4.0.0 2024-02

- feat: #334 add `autosave` functions to ListViewModel
- feat: #369 make code generation MUCH faster
- feat: add a `-WhatIf` CLI option
- feat: expose `GetDataSourceType` on `IDataSourceFactory` and `GetBehaviorsType` on `IBehaviorsFactory`.
- feat: skip loading data that is possibly more stale than a ViewModel's current data.
- feat: acquire member descriptions from `DescriptionAttribute` if `DisplayAttribute` not present
- fix: allow `AddCoalesce()` to work when web services are not present.
- fix: c-select "No results found" message missing
- fix: dont load navigation props if `skipSaving` is true and the nav prop's FK is saving.
- fix: issue where a transformed index.html could be written to wwwroot before the real vite dev server port has a chance to be obtained from vite.
- fix: warnings in vue 3.4.15+ about mutations in computed getters.
- fix: `ViewModelCollection.filter()` and similar array functions to produce a plain array instead of a ViewModelCollection.

# 4.0.0 2024-01

- feat!: emit method call signatures that more accurately reflect optionality of parameters
- feat: #343 add `progress-absolute` prop to `c-loader-status`
- feat: add new syntax for simple usages of `c-loader-status`
- feat: allow viewmodel dirty tracking to detect direct mutations of primitive collection props
- feat: #291 add delete button to c-admin-editor
- feat: add generics to components for better intellisense (#357)
- fix: improper operator precedence in dto edit role checks with multiple role lists
- fix: #347 strip extraneous periods from combined validation message when saves fail.
- fix: #351 overflow for very large value in RangeAttribute
- fix: guid frontend validation rule not getting emitted
- fix(c-select): simplify hint logic, allow null hint
- fix(hmr): update worker import transform for vite 5
- fix(vue3): allow `null` for c-display's `model` prop

# 4.0.0 2023-12

- feat: #290 support some new .net 8 validation attributes
- feat: #342 improve validation of duplicate names
- fix: #325 incorrect URL validation regex
- fix: #350 incorrect HTTP status code returned for forbidden authenticated users
- fix: add more property names for user navigation property detection to audit logs
- fix: audit log long property name wrapping
- fix: c-select-many-to-many - don't forcibly disable in possible bulkSave usage scenarios.
- fix: multitude of fixes for c-admin-audit-log-page

# 4.0.0 2023-11

- refactor!: Removed `System.Linq.Dynamic`
- feat(audit-logs)!: Add a `Description` property to IAuditLog that will be populated from the changed entity's list text.
- feat: #331 implement custom property restrictions with `RestrictAttribute`.
- feat: add `predicate` option to $bulkSave
- feat: add simple EF entity created/modified by/date stamping hook
- feat: support `DefaultValueAttribute` (#308)
- feat: make `ClaimsPrincipal` non-nullable throughout DataSources, Behaviors, and MappingContext.
- fix: bulk save not traversing all children in some scenarios
- fix: default format string for TimeOnly values was including the date
- fix: don't overwrite actively saving props with stale data from get/list calls.
- fix: don't use string_agg in audit log merging for maximum sql server version compatibility
- fix: ListViewModel.$items initial value was incorrect
- fix: preserve two-letter uppercase in ToProperCase
- fix: prevent conflation of Symbol and Reflection TypeViewModel instances
- fix(hmr-plugin): don't copy directories that don't exist
- fix(vue2): ListViewModel.$items reactivity

# 4.0.0 2023-10

- feat: add audit logging (#327)
- feat: support discovering foreign keys via `[ForeignKeyAttribute]` placed on a collection navigation props. Support foreign keys that do not have a reference navigation prop.
- fix: respect attribute inheritance in Symbol contexts
- fix: allow getter-only collection navigation properties
- fix: correctly parse "Z" offset specifier in parseJSONDate
- fix: fix a few scenarios and add a few test around foreign keys without reference nav props
- fix: update classes in c-select to reflect classes used by latest vuetify
- fix: user field detection on c-admin-audit-log-page
- fix(vue2): participate in RefUnwrapBailTypes

# 4.0.0 2023-09

- chore!: remove targets for netstandard and netcoreapp2.2.
- feat!: Added bulk saves (#312, #316)
- feat: support `DateOnly` and `TimeOnly`.
- feat: #293 don't render editors for readonly fields in editable tables
- feat: #294 add `cache` prop to `c-select` and `c-select-many-to-many`
- feat: #296 suppress "Request Aborted" failures on page unload in Firefox
- feat: #313 purge stale response cache entries, and don't error when the storage destination is full
- feat: support named options instances with `UseViteDevelopmentServer`.
- feat: support net8.0 (#317)
- fix: always allow generator tools to roll forward to latest SDK
- fix: don't raise a generation error if the only exposed types are services (no models or simple models)
- fix: #315 improper concatenation to null and other UX issues with c-select

# 4.0.0 2023-08

- feat: add additional css classes to c-admin-editor and c-table for custom styling
- feat(vue3): pass slots through c-input
- fix: input component binding to args on ApiCaller instances for types that aren't directly delegated by c-input was not working. Fixes for c-select, c-datetime-picker, c-select-values, and - c-select-string-values.
- fix(vite-plugin) #289: copy public folder on startup so that static assets are not missing.
- fix(vue3): adjust classes used by hide-non-error-details
- fix(vue3): c-datetime-picker was passing raw strings to validation rules
- fix(vue3): do not pass default slot through c-input to vuetify components.
- fix(vue3): don't allow defaults to override the variant of the search field in c-select, as some variants look bad, including `outlined` which will obscure the loading bar with the field's outline.
- fix(vue3): fix handling of clearing c-datetime-picker

# 4.0.0 2023-07

- fix(vue3): #310 simultaneous changes of querystring bound values not working due to stale reads of current querystring.
- fix(vue3): #311 use RefUnwrapBailTypes to inform vue's types that our ViewModels explicitly perform their own reactivity.
- fix(vue3): handle the "clear" button in html5 date inputs
- fix(vue3): leaky styling of `ul` in `c-loader-status`

# 4.0.0 2023-06

- feat!: don't treat abstract entities as if they have no DbSet.
- feat: greatly improve the formats of user input that will be parsed by c-datetime-picker. Also, the vue3 version of c-datetime-picker now emits input as the user types, rather than only on change/blur/- enter.
- feat: support custom display names for model types
- feat(vue): improve customizability of admin pages
- fix (vue3): #298 broken behavior in html5 date pickers.
- fix: handle data source name case-insensitively in mapParamsToDto
- fix: partially revert 39ea504b4 - nullable properties on attributes can't be set with initializers.
- fix: validation errors on c-admin-editor were not being eagerly displayed when editing an existing object

# 4.0.0 2023-05

fix: don't make identity PKs required when they're a reference type (e.g. `string`)
fix: don't require navigation props

# 4.0.0 2023-04

- chore: fix warning in knockout \_Layout.cshtml
- chore: remove targets for netcoreapp3.1, which is EOL
- feat #285: Add NoAutoInclude property to ReadAttribute that will disable the Default Loading Behavior.
- feat: #288 add frontend vue validation for `[UrlAttribute]`
- feat: emit subtype metadata for EmailAddress and Phone attributes.
- feat(vue): #286 Add constructors to generated data sources to allow inline initialization of values
- fix: #284 Always skip non-IsClientSerializable properties for validation
- fix: non-nullable numbers with a `[Range]` excluding zero are implicitly required
- fix: typescript 5 doesn't like usage of raw numbers where enums are expected in generated metadata
- fix!: remove arbitrary default depth on mapToDto.
- fix(vite-plugin): correctly escape newlines so they are rendered correctly into index.html
- fix(vue3): prevent bindToQueryString from mutating the querystring of the new route during navigation
