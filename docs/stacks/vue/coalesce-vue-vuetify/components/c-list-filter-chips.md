# c-list-filter-chips

<!-- MARKER:summary -->

Shows the active filters of a [ListViewModel](/stacks/vue/layers/viewmodels.md) as removable chips, with a button to clear them all.

<!-- MARKER:summary-end -->

Enum and boolean values show their display names. [c-admin-table](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table.md) shows it under its toolbar when `filters` is `chips` or `facets`.

## Examples

``` vue-html
<c-list-filter-chips :list="personList" />
```

## Props

<Prop def="list: ListViewModel" lang="ts" />

The [ListViewModel](/stacks/vue/layers/viewmodels.md) whose filters to show.

<Prop def="exclude?: string[]" lang="ts" />

Names of filters not to show as chips, e.g. those already shown by [c-list-filter-facets](/stacks/vue/coalesce-vue-vuetify/components/c-list-filter-facets.md).
