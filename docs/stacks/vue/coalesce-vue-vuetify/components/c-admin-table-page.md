# c-admin-table-page

<!-- MARKER:summary -->
    
A full-featured page for interacting with a [ListViewModel](/stacks/vue/layers/viewmodels.md). Provides a [c-admin-table](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table.md) and a [c-admin-methods](/stacks/vue/coalesce-vue-vuetify/components/c-admin-methods.md) for the list. Designed to be routed to directly with [vue-router](https://router.vuejs.org/).

<!-- MARKER:summary-end -->

Check out [Admin Pages](/stacks/vue/admin-pages.md) for a full overview of the admin pages in Coalesce.

## Examples

``` ts
import { CAdminTablePage } from 'coalesce-vue-vuetify3';

const router = new Router({
  // ...
  routes: [
    // ... other routes
    {
      path: '/admin/:type',
      name: 'coalesce-admin-list',
      component: CAdminTablePage,
      props: true,
    },
  ]
})
```

## Props

<Prop def="type: string" lang="ts" />

The PascalCase name of the type to be listed.

<Prop def="autoSave?: 'auto' | boolean = 'auto'" lang="ts" />

Controls whether auto-save is used for items when in edit mode. If `auto` (the default), auto-saves are used as long as the type has no [init-only properties](/modeling/model-components/properties.md#init-only-properties).

<Prop def="list?: ListViewModel" lang="ts" />

An optional [ListViewModel](/stacks/vue/layers/viewmodels.md) that will be used if provided instead of the one the component will otherwise create automatically.

<Prop def="titlePlacement?: 'toolbar' | 'page' | 'none' = 'toolbar'" lang="ts" />

Where the model name goes. `page` shows a header above the table with the name, the row count, the description, and the Create button and toolbar actions.

<Prop def="methods?: 'below' | 'menu' = 'below'" lang="ts" />

The list's static methods: in a [c-admin-methods](/stacks/vue/coalesce-vue-vuetify/components/c-admin-methods.md) card below the table, or in an Actions menu in the toolbar. `fillHeight` always uses the menu.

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

Fill the window below the app bar. Rows scroll inside, under pinned column headings.

See [Appearance and Layout](/stacks/vue/admin-pages.md#appearance-and-layout) for the values and how to set them app-wide.

## Slots

<Prop def="#title: { list: ListViewModel }" lang="ts" />

Replaces the model name, wherever `titlePlacement` puts it.

<Prop def="#description: { metadata: ModelType }" lang="ts" />

Replaces the type's description.

<Prop def="#page-header: { list: ListViewModel }" lang="ts" />

Content above the table. Replaces the `tablePageHeader` [extension](/stacks/vue/admin-pages.md#extending-admin-pages).

<Prop def="#append: { list: ListViewModel }" lang="ts" />

Content after the table and methods.

<Prop def="#toolbar-actions, #row-actions, #part-<name>" lang="ts" />

Passed through to [c-admin-table](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table.md).

## Exposed

`pageTitle`, `metadata`, and `listRoute` (the admin list route for the type, or `undefined` if the app hasn't registered one).
