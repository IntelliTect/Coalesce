# c-admin-table

<!-- MARKER:summary -->
    
An full-featured table for a [ListViewModel](/stacks/vue/layers/viewmodels.md), including a [c-admin-table-toolbar](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-toolbar.md), [c-table](/stacks/vue/coalesce-vue-vuetify/components/c-table.md), and [c-list-pagination](/stacks/vue/coalesce-vue-vuetify/components/c-list-pagination.md).

<!-- MARKER:summary-end -->

The table can be in read mode (default), or toggled into edit mode with the button provided by the [c-admin-table-toolbar](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-toolbar.md). When placed into edit mode, [auto-save](/stacks/vue/layers/viewmodels.md) is enabled.

Each column heading has a menu to sort by the column, filter by it, or hide it. Open it from the button that shows on hover, or by right-clicking the heading.

In edit mode, Add row next to Done adds a new row at the top of the table.

## Examples

``` vue-html
<c-admin-table :list="personList" />
```

## Props

<Prop def="list: ListViewModel" lang="ts" />

The [ListViewModel](/stacks/vue/layers/viewmodels.md) to render a table for.

<Prop def="pageSizes?: number[]" lang="ts" />

An optional list of available page sizes to offer through the [c-list-pagination](/stacks/vue/coalesce-vue-vuetify/components/c-list-pagination.md)'s [c-list-page-size](/stacks/vue/coalesce-vue-vuetify/components/c-list-page-size.md) component. Defaults to `[10, 25, 100]`.

<Prop def="autoSave?: 'auto' | boolean = 'auto'" lang="ts" />

Controls whether auto-save is used for items when in edit mode. If `auto` (the default), auto-saves are used as long as the type has no [init-only properties](/modeling/model-components/properties.md#init-only-properties).

<Prop def="queryBind?: boolean" lang="ts" />

If true, the [Data Source Standard Parameters](/modeling/model-components/data-sources.md#standard-parameters) of the provided [ListViewModel](/stacks/vue/layers/viewmodels.md) will be read from and written to the window's query string. The "Editable" state of the table will also be bound to the query string.

<Prop def="columns?: string[]" lang="ts" />

An optional array of property names to display as columns. If not provided, all non-hidden properties will be displayed.

<Prop def="columnSelectionKey?: string" lang="ts" />

A custom key for localStorage persistence of user column preferences. If not provided, the current route pathname will be used as part of the key.

<Prop def="editable?: boolean" lang="ts" />
<Prop def="'update:editable'?: (value: boolean) => void" lang="ts" />

Turns edit mode on and off. Optional; bind it with `v-model:editable` to read or set edit mode from outside the table.

<Prop def="titlePlacement?: 'toolbar' | 'page' | 'none' = 'toolbar'" lang="ts" />

Sets whether the toolbar shows the model name and the buttons a page header would otherwise show. `toolbar` shows them all. `none` leaves the model name and the type's description out. `page` also leaves out Create, the toolbar actions and the Actions menu. [c-admin-table-page](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-page.md) uses `page` when it shows them in its own header.

<Prop def="methods?: 'panels' | 'menu' = 'panels'" lang="ts" />

Sets whether the toolbar has an Actions menu for the list's static methods. `menu` adds it. With `panels`, the table shows no methods, and [c-admin-table-page](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-page.md) shows them under the table.

<Prop def="color?: string = 'primary'" lang="ts" />

Fills the toolbar with this [color](https://vuetifyjs.com/en/styles/colors/). `""` leaves the toolbar uncolored.

<Prop def="variant?: 'elevated' | 'outlined' | 'tonal' | 'flat' = 'outlined'" lang="ts" />

Sets how the card around the content looks. `elevated` gives it a shadow, `outlined` a border, `tonal` a tinted background, and `flat` none of these.

<Prop def="density?: 'default' | 'compact' = 'default'" lang="ts" />

Sets how much room the toolbar and the rows take. `compact` makes the toolbar, the rows and the row buttons shorter.

<Prop def="toolbarLayout?: 'one-row' | 'two-row' | string[][] = 'one-row'" lang="ts" />

Sets which controls the toolbar shows, and in which order. See [c-admin-table-toolbar](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-toolbar.md#layouts). Filters added with the toolbar's Filter button show as [c-list-filter-chips](/stacks/vue/coalesce-vue-vuetify/components/c-list-filter-chips.md) under it.

<Prop def="pagination?: 'toolbar' | 'footer' | 'both' = 'footer'" lang="ts" />

Sets where the page controls show. `footer` puts them under the table and adds previous and next page buttons to the toolbar. `toolbar` puts them in the toolbar instead, and `both` in both places.

<Prop def="fillHeight?: boolean = false" lang="ts" />

Fill the height given by the parent. Rows scroll inside, under pinned column headings.

See [Appearance and Layout](/stacks/vue/admin-pages.md#appearance-and-layout) for the values and how to set them app-wide.

## Slots

<Prop def="#toolbar-actions: { list: ListViewModel, editable: boolean | null }" lang="ts" />
<Prop def="#part-<name>" lang="ts" />

The table passes these slots on to [c-admin-table-toolbar](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-toolbar.md#slots).

<Prop def="#row-actions: { model: ViewModel, list: ListViewModel, editable: boolean }" lang="ts" />

Adds controls to each row's actions, in place of the `tableRowActions` [extension](/stacks/vue/admin-pages.md#extending-admin-pages).

<Prop def="#description: { metadata: ModelType }" lang="ts" />

Replaces the type's description, shown under the toolbar.
