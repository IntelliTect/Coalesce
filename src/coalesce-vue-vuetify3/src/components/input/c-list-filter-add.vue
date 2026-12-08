<template>
  <c-search-menu
    v-bind="$attrs"
    :items="addable"
    :item-key="(f) => f.key"
    :item-title="(f) => f.displayName"
    class-prefix="c-list-filter-add"
    icon="fa fa-filter"
    label="Filter"
    :badge="activeCount"
    search-label="Find a filter"
    close-on-pick
    @pick="(f) => openFilter(props.list, f.key)"
  />
</template>

<script setup lang="ts">
import { computed, toRef } from "vue";
import { HiddenAreas, type ListViewModel } from "coalesce-vue";
import { useListFilters, type FilterInfo } from "./use-list-filters";
import { openFilter } from "./use-filter-bar";
import { shownProperty } from "../shown-property";
import CSearchMenu from "./c-search-menu.vue";

defineOptions({
  name: "c-list-filter-add",
  inheritAttrs: false,
});

const props = defineProps<{
  list: ListViewModel;

  /** Names of filters not to offer, e.g. ones already pinned as chips. */
  exclude?: string[];
}>();

const { filters, activeCount } = useListFilters(toRef(props, "list"));

const shownProp = (f: FilterInfo): any => shownProperty(f.propMeta!);

const addable = computed(() => {
  // In the table's column order, as the Columns menu lists them.
  const order = Object.keys(props.list.$metadata.props);
  return filters.value
    .filter(
      (f) =>
        !f.isActive &&
        !props.exclude?.includes(f.key) &&
        f.propMeta &&
        ((shownProp(f).hidden ?? 0) & HiddenAreas.List) == 0,
    )
    .sort(
      (a, b) =>
        order.indexOf(shownProp(a).name) - order.indexOf(shownProp(b).name),
    );
});
</script>
