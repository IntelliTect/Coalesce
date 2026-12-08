# c-admin-method

<!-- MARKER:summary -->
    
Provides an interface for invoking a [method](/modeling/model-components/methods.md) and rendering its result, designed to be use in an admin page.

<!-- MARKER:summary-end -->

For each parameter of a method, a [c-input](/stacks/vue/coalesce-vue-vuetify/components/c-input.md) will be rendered to accept the input of that parameter. A button is provided to trigger an invocation of the method, progress and errors are rendered with a [c-loader-status](/stacks/vue/coalesce-vue-vuetify/components/c-loader-status.md), and results are rendered with [c-display](/stacks/vue/coalesce-vue-vuetify/components/c-display.md).

## Examples

``` vue-html
<c-admin-method :model="person" for="setTitle" auto-reload-model />
```

## Props

<Prop def="for: string | Method" lang="ts" />

A metadata specifier for the method. One of:
    
- A string with the name of the method belonging to `model`. 
- A direct reference to a method's metadata object.
- A string in dot-notation that starts with a type name and ending with a method name.

<Prop def="model: ViewModel | ListViewModel | ServiceViewModel" lang="ts" />

An [ViewModel](/stacks/vue/layers/viewmodels.md) or [ListViewModel](/stacks/vue/layers/viewmodels.md) or [ServiceViewModel](/modeling/model-types/services.md#generated-code) owning the method and [API Caller](/stacks/vue/layers/api-clients.md#api-callers) that was specified by the `for` prop.

<Prop def="autoReloadModel?: boolean = false" lang="ts" />

True if the `model` should have its `$load` invoked after a successful invocation of the method.

<Prop def="fill?: boolean = false" lang="ts" />

Fill the height given by the parent, such as a dialog with a maximum height. The inputs stay in place and the result scrolls under them.

## Layout

Parameters use the same rows as [c-admin-editor](/stacks/vue/coalesce-vue-vuetify/components/c-admin-editor.md#layout): labels beside the inputs, or above them when the method is shown somewhere narrower than 400px. Execute sits under the inputs, and the result appears below a divider, with the item count for collections and a button to copy it or, for files, to save it. A collection of models or objects shows as a table whose first column links to each model's admin page, and a single model or object shows as label and value rows. A single value shows beside a "Result" label, lined up with the inputs. Other results, and results with a display [override](/stacks/vue/admin-pages.md#customizing-admin-components) for the return value, show as text. Without `fill`, the result scrolls inside a maximum height of 400px.
