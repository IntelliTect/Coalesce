# c-list-filter-facets

<!-- MARKER:summary -->

Quick-filter buttons for the enum and boolean properties of a [ListViewModel](/stacks/vue/layers/viewmodels.md). Each opens a menu of values to filter by.

<!-- MARKER:summary-end -->

Enum properties accept several values, which the default data source matches as any of them. Boolean properties take one value. [c-admin-table](/stacks/vue/coalesce-vue-vuetify/components/c-admin-table.md) shows them in its toolbar when `filters` is `facets`.

## Examples

``` vue-html
<c-list-filter-facets :list="personList" />
<c-list-filter-facets :list="personList" :props="['gender']" />
```

## Props

<Prop def="list: ListViewModel" lang="ts" />

The [ListViewModel](/stacks/vue/layers/viewmodels.md) to filter.

<Prop def="props?: string[]" lang="ts" />

Names of the enum or boolean properties to offer. Defaults to every filterable enum or boolean property that isn't hidden from lists.
