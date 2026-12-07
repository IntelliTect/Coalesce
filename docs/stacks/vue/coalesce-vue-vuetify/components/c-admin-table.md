# c-admin-table

<!-- MARKER:summary -->
    
An full-featured table for a [ListViewModel](/stacks/vue/layers/viewmodels.md), including a [c-admin-table-toolbar](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-toolbar.md), [c-table](/stacks/vue/coalesce-vue-vuetify/components/c-table.md), and [c-list-pagination](/stacks/vue/coalesce-vue-vuetify/components/c-list-pagination.md).

<!-- MARKER:summary-end -->

The table can be in read mode (default), or toggled into edit mode with the button provided by the [c-admin-table-toolbar](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-toolbar.md). When placed into edit mode, [auto-save](/stacks/vue/layers/viewmodels.md) is enabled.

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

Whether the table is in edit mode. Optional; use `v-model:editable` to read or set it from outside.

<Prop def="titlePlacement?: 'toolbar' | 'page' | 'none' = 'toolbar'" lang="ts" />

`none` leaves the model name out of the toolbar. `page` also leaves out Create, the toolbar actions and the methods menu, for a page that shows them in its own header.

<Prop def="methods?: 'below' | 'menu' = 'below'" lang="ts" />

`menu` adds an Actions menu for the list's static methods to the toolbar.

<Prop def="color?: string = 'primary'" lang="ts" />

The [color](https://vuetifyjs.com/en/styles/colors/) of the toolbar. `""` gives an uncolored toolbar.

<Prop def="variant?: 'elevated' | 'outlined' | 'tonal' | 'flat' = 'outlined'" lang="ts" />

The card's surface.

<Prop def="toolbarVariant?: 'flat' | 'tonal' = 'flat'" lang="ts" />

A solid toolbar in `color`, or a tint of it.

<Prop def="density?: 'default' | 'compact' = 'default'" lang="ts" />

Compact rows stay one line high, and the toolbar is shorter.

<Prop def="headerStyle?: 'plain' | 'tinted' | 'caps' = 'tinted'" lang="ts" />

The look of the column headings.

<Prop def="lines?: 'rows' | 'grid' | 'zebra' = 'rows'" lang="ts" />

How rows are separated: lines between rows, a full grid, or alternating shading.

<Prop def="rowActions?: 'always' | 'hover' = 'always'" lang="ts" />

Show the row actions always, or only while the pointer is over the row. Devices without hover always show them.

<Prop def="toolbarLayout?: 'one-row' | 'two-row' | string[][] = 'one-row'" lang="ts" />

Which controls the toolbar shows, in which order. See [c-admin-table-toolbar](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-toolbar.md#layouts).

<Prop def="filters?: 'menu' | 'chips' | 'facets' = 'chips'" lang="ts" />

`menu` offers filters through the Columns & Filters menu only. `chips` adds a [c-list-filter-chips](/stacks/vue/coalesce-vue-vuetify/components/c-list-filter-chips.md) row for active filters. `facets` also adds [c-list-filter-facets](/stacks/vue/coalesce-vue-vuetify/components/c-list-filter-facets.md) quick-filter buttons to the toolbar.

<Prop def="pagination?: 'toolbar' | 'footer' | 'both' = 'footer'" lang="ts" />

Where the page controls appear.

<Prop def="frame?: 'none' | 'table' = 'none'" lang="ts" />

`table` draws a box around the table itself, inside the card.

<Prop def="fillHeight?: boolean = false" lang="ts" />

Fill the height given by the parent. Rows scroll inside, under pinned column headings.

See [Appearance and Layout](/stacks/vue/admin-pages.md#appearance-and-layout) for the values and how to set them app-wide.

## Slots

<Prop def="#toolbar-actions: { list: ListViewModel, editable: boolean | null }" lang="ts" />
<Prop def="#part-<name>" lang="ts" />

Passed through to [c-admin-table-toolbar](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-toolbar.md#slots).

<Prop def="#row-actions: { model: ViewModel, list: ListViewModel, editable: boolean }" lang="ts" />

Content added to each row's actions. Replaces the `tableRowActions` [extension](/stacks/vue/admin-pages.md#extending-admin-pages).

<Prop def="#description: { metadata: ModelType }" lang="ts" />

Replaces the type's description, shown under the toolbar.
