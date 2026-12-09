<template>
  <c-search-menu
    :items="availableProps"
    :item-key="(p) => p.name"
    :item-title="(p) => p.displayName"
    class-prefix="c-admin-table-columns"
    icon="fa fa-columns"
    label="Columns"
    search-label="Find a column"
    :searchable="availableProps.length > 10"
    @pick="(p) => toggle(p.name)"
  >
    <template #prepend="{ item }">
      <v-checkbox-btn
        density="compact"
        class="c-admin-table-columns--check"
        :aria-label="`Show ${item.displayName}`"
        :model-value="selectedColumns?.includes(item.name) ?? false"
      />
    </template>
    <template #actions>
      <v-divider />
      <v-card-actions>
        <v-btn
          class="c-admin-table-columns--all"
          size="small"
          variant="tonal"
          prepend-icon="fa fa-eye"
          @click="selectedColumns = availableProps.map((p) => p.name)"
        >
          Show all
        </v-btn>
        <v-spacer />
        <v-btn
          class="c-admin-table-columns--reset"
          size="small"
          variant="tonal"
          prepend-icon="fa fa-rotate-left"
          @click="selectedColumns = null"
        >
          Reset
        </v-btn>
      </v-card-actions>
    </template>
  </c-search-menu>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { ListViewModel, ModelType } from "coalesce-vue";
import { isShownAsNavigation } from "../shown-property";
import CSearchMenu from "../input/c-search-menu.vue";

defineOptions({
  name: "c-admin-table-columns",
});

const props = defineProps<{ list: ListViewModel }>();

/** The shown columns. `null` restores the defaults. */
const selectedColumns = defineModel<string[] | null>("selectedColumns", {
  required: false,
  default: null,
});

const availableProps = computed(() =>
  Object.values((props.list.$metadata as ModelType).props).filter(
    (p) => !isShownAsNavigation(p),
  ),
);

function toggle(name: string) {
  const current = selectedColumns.value ?? [];
  selectedColumns.value = current.includes(name)
    ? current.filter((c) => c != name)
    : [...current, name];
}
</script>

<style lang="scss">
.c-admin-table-columns--check {
  margin-inline-end: 8px;
}
</style>
