<template>
  <c-search-menu
    v-bind="$attrs"
    :items="listed"
    :item-key="(f) => f.key"
    :item-title="(f) => f.displayName"
    class-prefix="c-list-filter-add"
    icon="fa fa-filter"
    label="Filter"
    :badge="activeCount"
    search-label="Find a filter"
    close-on-pick
    @pick="(f) => openFilter(props.list, f.key)"
  >
    <template #prepend="{ item }">
      <v-icon
        class="c-list-filter-add--applied"
        :class="{ 'c-list-filter-add--applied-hidden': !item.isActive }"
        size="small"
        :aria-hidden="!item.isActive"
        :aria-label="item.isActive ? 'Applied' : undefined"
        role="img"
      >
        fa fa-check
      </v-icon>
    </template>
  </c-search-menu>
</template>

<script setup lang="ts">
import { computed, toRef } from "vue";
import { HiddenAreas, type ListViewModel } from "coalesce-vue";
import { useListFilters, type FilterInfo } from "./use-list-filters";
import { openFilter } from "./use-list-filters";
import { shownProperty } from "../admin/util";
import CSearchMenu from "./c-search-menu.vue";

defineOptions({
  name: "c-list-filter-add",
  inheritAttrs: false,
});

const props = defineProps<{
  list: ListViewModel;

  /** Names of filters not to offer unless applied, e.g. ones already pinned as chips. */
  exclude?: string[];
}>();

const { filters, activeCount } = useListFilters(toRef(props, "list"));

const shownProp = (f: FilterInfo): any => shownProperty(f.propMeta!);

// Every applied filter is listed, so the menu shows each filter the badge counts.
const listed = computed(() => {
  // The Columns menu uses the same order: the table's columns.
  const order = Object.keys(props.list.$metadata.props);
  // A filter with no property, e.g. one a custom data source reads, goes last.
  const rank = (f: FilterInfo) =>
    f.propMeta ? order.indexOf(shownProp(f).name) : order.length;
  return filters.value
    .filter(
      (f) =>
        f.isActive ||
        (!props.exclude?.includes(f.key) &&
          f.propMeta &&
          ((shownProp(f).hidden ?? 0) & HiddenAreas.List) == 0),
    )
    .sort((a, b) => rank(a) - rank(b));
});
</script>

<style lang="scss">
.c-list-filter-add--applied-hidden {
  visibility: hidden;
}
</style>
