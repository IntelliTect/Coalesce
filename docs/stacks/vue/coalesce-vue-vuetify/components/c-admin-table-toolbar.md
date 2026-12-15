# c-admin-table-toolbar

<!-- MARKER:summary -->
    
A full-featured toolbar for a [ListViewModel](/stacks/vue/layers/viewmodels.md) designed to be used on an admin page, including "Create" and "Reload" buttons, a [c-list-range-display](/stacks/vue/coalesce-vue-vuetify/components/c-list-range-display.md), a [c-list-page](/stacks/vue/coalesce-vue-vuetify/components/c-list-page.md), a search field, [c-list-filters](/stacks/vue/coalesce-vue-vuetify/components/c-list-filters.md), and a [c-list-page-size](/stacks/vue/coalesce-vue-vuetify/components/c-list-page-size.md).

<!-- MARKER:summary-end -->

## Examples

``` vue-html
<c-admin-table-toolbar :list="personList" />
```

``` vue-html
<c-admin-table-toolbar :list="personList" color="pink" v-model:editable="isEditable" />
```

## Props

<Prop def="list: ListViewModel" lang="ts" />

The [ListViewModel](/stacks/vue/layers/viewmodels.md) to render the toolbar for.

<Prop def="color?: string = 'primary'" lang="ts" />

Fills the toolbar with this [color](https://vuetifyjs.com/en/styles/colors/). `""` leaves the toolbar uncolored.

<Prop def="density?: 'default' | 'compact' = 'default'" lang="ts" />

Sets how much room the toolbar takes. `compact` makes it shorter.

<Prop def="layout?: 'one-row' | 'two-row' | string[][] = 'one-row'" lang="ts" />

Sets which controls the toolbar shows, and in which order. See [Layouts](#layouts).

<Prop def="pagination?: 'toolbar' | 'footer' | 'both' = 'footer'" lang="ts" />

The toolbar shows the `range`, `page` and `page-size` parts only for `toolbar` and `both`, and the `page-arrows` part only for `footer`.

<Prop def="titlePlacement?: 'toolbar' | 'page' | 'none' = 'toolbar'" lang="ts" />

Sets whether the toolbar shows the model name and the buttons a page header would show. `toolbar` shows the `title` part. `page` and `none` leave it out. `page` also leaves out `create`, `actions` and `methods`, and a page header shows them instead.

<Prop def="methods?: 'panels' | 'menu' = 'panels'" lang="ts" />

The `methods` part shows an Actions menu for the list's static methods only for `menu`.

<Prop def="editable?: boolean" lang="ts" />
<Prop def="'update:editable'?: (boolean: $event) => void" lang="ts" />

If provided, adds a button to toggle editing state. Should be two-way bound with v-model.

## Slots

<Prop def="#part-<name>: { list: ListViewModel, editable: boolean | null }" lang="ts" />

Replaces one part of the layout. A name in `layout` that isn't a built-in part renders only its slot, so an app can add its own controls.

``` vue-html
<c-admin-table-toolbar
  :list="personList"
  :layout="[['title', 'search', 'import', 'spacer', 'reload', 'create']]"
>
  <template #part-import>
    <v-btn prepend-icon="fa fa-file-import">Import</v-btn>
  </template>
</c-admin-table-toolbar>
```

<Prop def="#toolbar-actions" lang="ts" />

Slot for injecting custom content after the built-in toolbar buttons (Create, Reload, Edit). Receives `{ list: ListViewModel, editable: boolean | null }` as scoped slot props. When provided, this slot replaces any component configured via [`adminExtensions`](/stacks/vue/admin-pages.md#extending-admin-pages).

``` vue-html
<c-admin-table-toolbar :list="personList">
  <template #toolbar-actions="{ list }">
    <v-btn variant="text" @click="doSomething(list)">
      <v-icon start>fa fa-download</v-icon>
      Export
    </v-btn>
  </template>
</c-admin-table-toolbar>
```

## Events

`add-row` - Add row was clicked. Add row shows next to Done while `editable` is true, only when this event has a listener. Receives the type to add, which can be a type derived from the list's.

## Layouts

`layout` is a named arrangement, or an array of rows, each an array of part names:

| Part | Control |
|-|-|
| `title` | The model name |
| `create` | The Create button |
| `reload` | Reload |
| `editable` | The Edit toggle, when `editable` is bound |
| `actions` | The `#toolbar-actions` slot or `tableToolbarActions` extension |
| `methods` | The Actions menu, when `methods` is `menu` |
| `search` | The search field |
| `filter` | A Filter button. The filters it adds show in a [c-list-filter-chips](/stacks/vue/coalesce-vue-vuetify/components/c-list-filter-chips.md), which [c-admin-table](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table.md) puts under the toolbar. When using the toolbar on its own, add `<c-list-filter-chips :list="list" :add-button="false" />` near it |
| `columns` | A menu for picking the table's columns |
| `range` | [c-list-range-display](/stacks/vue/coalesce-vue-vuetify/components/c-list-range-display.md) |
| `page` | [c-list-page](/stacks/vue/coalesce-vue-vuetify/components/c-list-page.md) |
| `page-size` | [c-list-page-size](/stacks/vue/coalesce-vue-vuetify/components/c-list-page-size.md) |
| `page-arrows` | The range of rows on the page, with previous and next page buttons. The range changes as soon as a button is clicked and is dimmed until that page loads |
| `spacer` | Pushes what follows to the right |
| `divider` | A vertical divider |

In each row, everything after the last `spacer` stays right-aligned when the row wraps.

Buttons show only their icons below Vuetify's `md` breakpoint. On phones (`xs`):

- The `columns`, `editable` (except while editing), `page-arrows`, `range`, `page-size` and `divider` parts are hidden, and [c-admin-table](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table.md)'s column heading menus don't offer Hide column.
- `page` shows as previous and next buttons.
- In a row with both `title` and `search`, the right-aligned parts move up beside the title, and the search starts the next line.

``` ts
// "one-row"
[["title", "divider", "search", "filter", "columns", "reload", "spacer",
  "page-arrows", "range", "page", "page-size", "actions", "methods", "editable", "create"]]

// "two-row", the arrangement of Coalesce 6
[["title", "divider", "create", "reload", "editable", "actions", "methods",
  "spacer", "range", "spacer", "page"],
 ["search", "divider", "filter", "columns", "spacer", "page-size"]]
```
