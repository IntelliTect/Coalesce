# c-admin-editor

<!-- MARKER:summary -->
    
An editor for a single [ViewModel](/stacks/vue/layers/viewmodels.md) instance. Provides a [c-input](/stacks/vue/coalesce-vue-vuetify/components/c-input.md) for each property of the model.

<!-- MARKER:summary-end -->

Does not automatically enable [auto-save](/stacks/vue/layers/viewmodels.md) - if desired, this must be enabled by the implementor of this component.

## Examples

``` vue-html
<c-admin-editor :model="person" />
```

## Props

<Prop def="model: ViewModel | ListViewModel" lang="ts" />

The [ViewModel](/stacks/vue/layers/viewmodels.md) to render an editor for.

<Prop def="props?: string[]" lang="ts" />

An array of property names to include. If provided, only these properties will be shown. If omitted, all non-hidden properties will be shown.

<Prop def="color?: string = 'primary'" lang="ts" />

Fills the toolbar with this [color](https://vuetifyjs.com/en/styles/colors/). `""` leaves the toolbar uncolored.

<Prop def="variant?: 'elevated' | 'outlined' | 'tonal' | 'flat' = 'outlined'" lang="ts" />

Sets how the card around the content looks. `elevated` gives it a shadow, `outlined` a border, `tonal` a tinted background, and `flat` none of these.

<Prop def="density?: 'default' | 'compact' = 'default'" lang="ts" />

Sets how much room the toolbar and the fields take. `compact` makes the toolbar shorter and the fields tighter.

<Prop def="titlePlacement?: 'toolbar' | 'page' | 'none' = 'toolbar'" lang="ts" />

Sets whether the toolbar shows the model and record names. `none` leaves out the names and the type's description, and the toolbar keeps its actions. `page` also leaves out the toolbar. [c-admin-editor-page](/stacks/vue/coalesce-vue-vuetify/components/c-admin-editor-page.md) uses `page` when it shows the title and actions in its own header.

<Prop def="methods?: 'panels' | 'menu' = 'panels'" lang="ts" />

Sets whether the toolbar has an Actions menu for the model's instance methods. `menu` adds it. With `panels`, the editor shows no methods, and [c-admin-editor-page](/stacks/vue/coalesce-vue-vuetify/components/c-admin-editor-page.md) shows them under the editor.

<Prop def="deletable?: boolean = true" lang="ts" />

Shows the Delete button if the type allows deletes.

## Slots

<Prop def="#toolbar-actions: { model: ViewModel, editable: boolean }" lang="ts" />

Adds controls to the toolbar, before Save, Delete and Reload, in place of the `editorToolbarActions` [extension](/stacks/vue/admin-pages.md#extending-admin-pages).

<Prop def="#editor-actions: { model: ViewModel, editable: boolean }" lang="ts" />

Adds controls to the actions under the form, in place of the `editorActions` extension.

<Prop def="#description: { metadata: ModelType }" lang="ts" />

Replaces the type's description, shown under the toolbar.
