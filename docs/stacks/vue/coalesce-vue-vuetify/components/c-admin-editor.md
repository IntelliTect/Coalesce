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

The [color](https://vuetifyjs.com/en/styles/colors/) of the toolbar. `""` gives an uncolored toolbar.

<Prop def="variant?: 'elevated' | 'outlined' | 'tonal' | 'flat' = 'outlined'" lang="ts" />

The card's surface.

<Prop def="toolbarVariant?: 'flat' | 'tonal' = 'flat'" lang="ts" />

A solid toolbar in `color`, or a tint of it.

<Prop def="density?: 'default' | 'compact' = 'default'" lang="ts" />

A shorter toolbar and tighter rows.

<Prop def="titlePlacement?: 'toolbar' | 'none' = 'toolbar'" lang="ts" />

`none` leaves the model and record names out of the toolbar, keeping its actions.

<Prop def="toolbar?: boolean = true" lang="ts" />

Show the toolbar. A page that shows its own header and actions turns it off.

<Prop def="methods?: 'below' | 'menu' = 'below'" lang="ts" />

`menu` adds an Actions menu for the model's instance methods to the toolbar.

<Prop def="deletable?: boolean = true" lang="ts" />

Whether the Delete button is shown, when the type allows deletes.

## Layout

Each property is a row with its label beside the input. The rows are sized by the editor's width rather than the window's: when the editor is narrower than 560px, as in a dialog or a side panel, labels sit above the inputs.

## Slots

<Prop def="#toolbar-actions: { model: ViewModel, editable: boolean }" lang="ts" />

Content added to the toolbar before Save, Delete and Reload. Replaces the `editorToolbarActions` [extension](/stacks/vue/admin-pages.md#extending-admin-pages).

<Prop def="#editor-actions: { model: ViewModel, editable: boolean }" lang="ts" />

Content added to the actions under the form. Replaces the `editorActions` extension.

<Prop def="#description: { metadata: ModelType }" lang="ts" />

Replaces the type's description, shown under the toolbar.
