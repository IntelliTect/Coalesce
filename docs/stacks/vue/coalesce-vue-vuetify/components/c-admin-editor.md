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

Sets how much room the toolbar takes. `compact` makes it shorter.

<Prop def="titlePlacement?: 'toolbar' | 'none' = 'toolbar'" lang="ts" />

Sets whether the toolbar shows the model and record names. `none` leaves them out and keeps the toolbar's actions.

<Prop def="toolbar?: boolean = true" lang="ts" />

Show the toolbar. A page that shows its own header and actions turns it off.

<Prop def="methods?: 'below' | 'menu' = 'below'" lang="ts" />

Sets whether the toolbar has an Actions menu for the model's instance methods. `menu` adds it. With `below`, the editor shows no methods, and [c-admin-editor-page](/stacks/vue/coalesce-vue-vuetify/components/c-admin-editor-page.md) shows them under the editor.

<Prop def="deletable?: boolean = true" lang="ts" />

Shows the Delete button if the type allows deletes.

## Layout

Each property is a row with its label beside the input. The rows are sized by the editor's width rather than the window's: the label column is as wide as the longest label, up to 180px, and when the editor is narrower than 400px, labels sit above the inputs.

## Slots

<Prop def="#toolbar-actions: { model: ViewModel, editable: boolean }" lang="ts" />

Adds controls to the toolbar, before Save, Delete and Reload, in place of the `editorToolbarActions` [extension](/stacks/vue/admin-pages.md#extending-admin-pages).

<Prop def="#editor-actions: { model: ViewModel, editable: boolean }" lang="ts" />

Adds controls to the actions under the form, in place of the `editorActions` extension.

<Prop def="#description: { metadata: ModelType }" lang="ts" />

Replaces the type's description, shown under the toolbar.
