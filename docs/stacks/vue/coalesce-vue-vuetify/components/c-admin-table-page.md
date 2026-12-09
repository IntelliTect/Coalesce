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

Sets where the model name and the page's main buttons go. `toolbar`, the default, puts them all in the table's toolbar. `page` moves them into a header above the table: the model name with the row count and the type's description, then the toolbar actions, the Actions menu (when `methods` is `menu`) and Create. The toolbar keeps search, filters, columns, Reload and Edit. `none` leaves the model name out and keeps every button in the toolbar.

<Prop def="methods?: 'panels' | 'menu' = 'panels'" lang="ts" />

Shows the list's static methods in a [c-admin-methods](/stacks/vue/coalesce-vue-vuetify/components/c-admin-methods.md) card of expansion panels below the table (`panels`), or in an Actions menu in the toolbar (`menu`). `fillHeight` always uses the menu.

<Prop def="color?: string = 'primary'" lang="ts" />

Fills the toolbar with this [color](https://vuetifyjs.com/en/styles/colors/). `""` leaves the toolbar uncolored.

<Prop def="variant?: 'elevated' | 'outlined' | 'tonal' | 'flat' = 'outlined'" lang="ts" />

Sets how the card around the content looks. `elevated` gives it a shadow, `outlined` a border, `tonal` a tinted background, and `flat` none of these.

<Prop def="density?: 'default' | 'compact' = 'default'" lang="ts" />

Sets how much room the toolbar and the rows take. `compact` makes the toolbar, the rows and the row buttons shorter. It also shortens the methods card's toolbar and tightens its fields.

<Prop def="toolbarLayout?: 'one-row' | 'two-row' | string[][] = 'one-row'" lang="ts" />

Sets which controls the toolbar shows, and in which order. See [c-admin-table-toolbar](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table-toolbar.md#layouts). The toolbar's Filter button adds filters, which show as [c-list-filter-chips](/stacks/vue/coalesce-vue-vuetify/components/c-list-filter-chips.md) under it.

<Prop def="pagination?: 'toolbar' | 'footer' | 'both' = 'footer'" lang="ts" />

Sets where the page controls show. `footer`, the default, puts them under the table and adds previous and next page buttons to the toolbar. `toolbar` puts them in the toolbar instead, and `both` in both places.

<Prop def="fillHeight?: boolean = false" lang="ts" />

Fill the window below the app bar. Rows scroll inside, under pinned column headings. When the page creates its own list, it shows 25 rows per page unless the URL sets `pageSize`.

See [Appearance and Layout](/stacks/vue/admin-pages.md#appearance-and-layout) for the values and how to set them app-wide.

## Slots

<Prop def="#title: { list: ListViewModel }" lang="ts" />

Replaces the model name, wherever `titlePlacement` puts it.

<Prop def="#description: { metadata: ModelType }" lang="ts" />

Replaces the type's description.

<Prop def="#page-header: { list: ListViewModel }" lang="ts" />

Renders above the table, in place of the `tablePageHeader` [extension](/stacks/vue/admin-pages.md#extending-admin-pages).

<Prop def="#append: { list: ListViewModel }" lang="ts" />

Renders after the table and methods.

<Prop def="#toolbar-actions, #row-actions, #part-<name>" lang="ts" />

The page passes these slots on to [c-admin-table](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table.md).

## Exposed

The page exposes `pageTitle`, `metadata`, and `listRoute` (the admin list route for the type, or `undefined` if the app hasn't registered one).
