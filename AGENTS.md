# Coalesce Framework Development Instructions

Always follow these instructions first and fallback to additional search and context gathering only when the information here is incomplete or found to be in error.

## Project Overview

Coalesce is a framework for rapid development of ASP.NET Core + Vue.js web applications. It generates DTOs, API controllers, and TypeScript from Entity Framework Core models and other C# code.

## Prerequisites & Dependencies

The required tools and dependencies are automatically installed via the GitHub Actions workflow at `.github/workflows/copilot-setup-steps.yml`.

## Instructions

- YOU MUST Format PR titles with Semantic Commits. The work item number should follow the colon after the commit type like `feat: #12345 added ...` (don't insert a work item number if you don't have one)
- YOU MUST update the documentation when making changes or adding features that will affect developers who use Coalesce.
- YOU MUST add an entry to CHANGELOG.md for what consumers need to know: new features, changes in behavior, and fixes for bugs they could still be hitting. A template change needs an entry only when existing projects might want to adopt it. Skip fixes for problems anyone affected would already have hit and fixed themselves, such as a template pipeline that failed outright. Be concise and factual. The changelog is not a marketing document - you don't have to convince users of the value of the feature, or explain how to use it or configure it. Insert new entries at a position appropriate for their significance—major features go near the top of the section, minor enhancements near the bottom. Do not prepend to the top by default.
- YOU MUST Avoid making breaking changes if not necessary. A less obvious example of a breaking change would be changing an existing CSS class name.
- After changing any `package.json` dependencies or updating a `pnpm-lock.yaml`, run `pnpm dedupe` in that lockfile's directory. Then look for packages that still appear at more than one version in the lockfile, and question each one. A duplicate is fine only when there's a good reason for it, such as dependents that require different major versions. `pnpm dedupe` won't upgrade a version that still satisfies its range, so a split within one major usually needs `pnpm update --depth Infinity <packages>`, or a `package.json` range raised to match.
- Never allow more than one version of `vue`, `@vue/*`, `vue-router`, `vuetify`, `coalesce-vue`, or `coalesce-vue-vuetify3` in a lockfile.
- Consider adding or updating example files in `playground\Coalesce.Web.Vue3\src\examples` when making changes to coalesce-vue-vuetify.

## Validation Checklist

After making changes, use these to validate changes:

### Run builds

```bash
pnpm install
dotnet build
cd src/coalesce-vue && pnpm build
cd ../coalesce-vue-vuetify3 && pnpm build
cd ../coalesce-mcp && pnpm build
cd ../eslint-plugin-coalesce && pnpm build
```

### Run tests

```bash
dotnet test
cd src/coalesce-vue && pnpm test run
cd ../coalesce-vue-vuetify3 && pnpm test run
cd ../coalesce-mcp && pnpm test run
cd ../eslint-plugin-coalesce && pnpm test run
```

Use `pnpm test run` for Vitest / JS tests - this will make the process exit when complete.

The .NET test projects use TUnit. To filter tests, pass `--treenode-filter` (run in the working directory of the specific test project):

```bash
# Run all tests in a class:
dotnet run --disable-logo --framework net10.0 --treenode-filter "/*/*/LoginTests/*"

# Run a specific test:
dotnet run --disable-logo --framework net10.0 --treenode-filter "/*/*/*/AcceptCookiesTest"
```

### UI tests

`src/IntelliTect.Coalesce.UiTests` drives Chromium, Firefox and WebKit with Playwright against a Vuetify app (`app/`) built on `src/test-targets`, served by a host running the generated API of the test target classes. The solution doesn't build it and its tests are `[Explicit]`, so `dotnet build` and `dotnet test` skip them. Run them when a change depends on real browser or server behavior:

```bash
cd src/IntelliTect.Coalesce.UiTests
dotnet run --disable-logo --treenode-filter "/*/*/*/*"
```

The first run installs the Playwright browsers. A failing test saves a Playwright trace under `bin/Debug/net10.0/playwright-traces`.


### Template tests

If you make changes to the template in the `templates` directory, validate the changes by running root script `pnpm template --FeatureOne --FeatureTwo` where the FeatureOne, FeatureTwo parameters are replaced with each flag that might affect the changes you made. Run it multiple times if there are different combinations of feature flags that might interact in different ways. The flags are the variables checked by the `#if` in the template code.

### Documentation

If the documentation was updated, run `pnpm build` in the docs folder.
