<template>
  <v-menu v-model="open" :close-on-content-click="false">
    <template #activator="{ props: menuProps }">
      <v-btn
        v-bind="{ ...menuProps, ...$attrs }"
        class="c-list-filter-add"
        variant="text"
        aria-label="Filter"
      >
        <v-badge
          :model-value="!!activeCount"
          :content="activeCount"
          location="top start"
          floating
          color="secondary"
        >
          <v-icon :start="$vuetify.display.mdAndUp">fa fa-filter</v-icon>
        </v-badge>
        <span class="hidden-sm-and-down">Filter</span>
      </v-btn>
    </template>
    <v-card
      class="c-list-filter-add--menu"
      min-width="260"
      @keydown.capture="onKeydown"
    >
      <v-text-field
        v-model="search"
        aria-label="Find a filter"
        placeholder="Filter by…"
        prepend-inner-icon="fa fa-search"
        variant="solo-filled"
        density="compact"
        flat
        hide-details
        autofocus
      />
      <v-list
        v-model:navigation-index="navIndex"
        navigation-strategy="track"
        density="compact"
        max-height="360"
      >
        <v-list-item
          v-for="(f, i) in addable"
          :key="f.key"
          :index="i"
          :class="'c-list-filter-add--' + f.key"
          :title="f.displayName"
          @click="add(f.key)"
        />
      </v-list>
    </v-card>
  </v-menu>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, toRef, watch } from "vue";
import { HiddenAreas, type ListViewModel } from "coalesce-vue";
import { useListFilters, type FilterInfo } from "./use-list-filters";
import { useFilterBarState } from "./use-filter-bar";
import { useMenuKeyboard } from "./use-menu-keyboard";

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
const bar = computed(() => useFilterBarState(props.list));

const open = ref(false);
const search = ref("");

// A foreign key is hidden from lists; its navigation property is what's shown.
const shownProp = (f: FilterInfo): any =>
  f.propMeta!.role == "foreignKey" && f.propMeta!.navigationProp
    ? f.propMeta!.navigationProp
    : f.propMeta;

const addable = computed(() => {
  const q = search.value.toLowerCase();
  // In the table's column order, as the Columns menu lists them.
  const order = Object.keys(props.list.$metadata.props);
  return filters.value
    .filter(
      (f) =>
        !f.isActive &&
        !props.exclude?.includes(f.key) &&
        f.propMeta &&
        ((shownProp(f).hidden ?? 0) & HiddenAreas.List) == 0 &&
        f.displayName.toLowerCase().includes(q),
    )
    .sort(
      (a, b) =>
        order.indexOf(shownProp(a).name) - order.indexOf(shownProp(b).name),
    );
});

async function add(key: string) {
  open.value = false;
  search.value = "";
  bar.value.pendingKey = key;
  await nextTick();
  bar.value.openKey = key;
}

const { navIndex, onKeydown } = useMenuKeyboard(
  addable,
  (f) => add(f.key),
  search,
);
watch(open, () => (navIndex.value = -1));
</script>
