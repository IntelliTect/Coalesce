# c-table

<!-- MARKER:summary -->

A table component for displaying the contents of a [ListViewModel](/stacks/vue/layers/viewmodels.md). Also supports modifying the list's [sort parameters](/modeling/model-components/data-sources.md#standard-parameters) by clicking on column headers. Pairs well with a [c-list-pagination](/stacks/vue/coalesce-vue-vuetify/components/c-list-pagination.md).

<!-- MARKER:summary-end -->

Long text in a cell is clamped to three lines and 48 characters wide, with the full text as a tooltip. Columns for `[DataType(DataType.MultilineText)]` properties aren't capped at 48 characters, and take whatever width the table has to spare. When their text is cut off, Show more expands it in place. In edit mode, read-only cells show one line.

The `--c-table-lines` CSS variable sets how many lines a cell shows, and `none` shows all of them. Set it for every table, one table, or one column:

```css
:root { --c-table-lines: 2; }
.my-table { --c-table-lines: none; }
.c-table td.prop-description { --c-table-lines: 5; }
```

## Example Usage

A simple table, rendering the items of a [ListViewModel](/stacks/vue/layers/viewmodels.md):

```vue-html
<c-table :list="list" />
```

A more complex example using more of the available options:

```vue-html
<c-table
  :list="list"
  :props="['firstName', 'lastName']"
  :extra-headers="['Actions']"
>
  <template #item-append="{item}">
    <td>
      <v-btn
        title="Edit"
        text icon
        :to="{name: 'edit-person', params: { id: item.$primaryKey }}"
      >
        <i class="fa fa-edit"></i>
      </v-btn>
    </td>
  </template>
</c-table>
```

## Props

<Prop def="list: ListViewModel" lang="ts" />

The [ListViewModel](/stacks/vue/layers/viewmodels.md) to display pagination information for.

<Prop def="props?: string[]" lang="ts" />

If provided, specifies which properties, and their ordering, should be given a column in the table.

If not provided, all non-key columns that aren't annotated with [[Hidden(HiddenAttribute.Areas.List)]](/modeling/model-components/attributes/hidden.md) are given a column.

<Prop def="extraHeaders?: string[] | {header: string; isFixed: boolean }[]" lang="ts" />

The text contents of one or more extra `th` elements to render in the table. Each header can be defined as either fixed (sticky) or scrollable. Should be used in conjunction with the `item-append` slot.

<Prop def="editable: boolean = false" lang="ts" />

If true, properties in each table cell will be rendered with [c-input](/stacks/vue/coalesce-vue-vuetify/components/c-input.md). Non-editable properties will be rendered in accordance with the value of the `admin` prop.

<Prop def="admin: boolean = false" lang="ts" />

If true, properties in each table cell will be rendered with [c-admin-display](/stacks/vue/coalesce-vue-vuetify/components/c-admin-display.md) instead of [c-display](/stacks/vue/coalesce-vue-vuetify/components/c-display.md).

<Prop def="fillHeight?: boolean" lang="ts" />

Fill the height given by the parent. Rows scroll inside, under pinned column headings. The parent must give the table a bounded height, for example as a flex item in a column of fixed height.

<Prop def="tableProps?: VTable['$props']" lang="ts" />

Props passed to the [v-table](https://vuetifyjs.com/en/components/tables/), e.g. `{ density: 'compact' }`.

<Prop def="loaders?: { [flags: string]: ApiCaller | ApiCaller[] }" lang="ts" />

More loaders for the [c-loader-status](/stacks/vue/coalesce-vue-vuetify/components/c-loader-status.md) around the table, beside the list's own `$load`.

## Slots

`item-prepend` - A slot rendered before the `td` elements of each row. Receives the row's `item`.

`item-append` - A slot rendered after the `td` elements on each row that render the properties of each item in the table. Should be provided zero or more additional `td` elements. The number should match the number of additional headers provided to the `extraHeaders` prop.

`header-append` - A slot rendered at the end of each column heading, after its sort indicator. Receives a `TableHeader` as `header`. `header.prop` is the column's property name.

## Events

`click:item` - A row was clicked, other than on a link or button in it.

`contextmenu:header` - A column heading was right-clicked. Receives the mouse event and the `header`.
