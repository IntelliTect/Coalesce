<template>
  <div v-if="chips.length" class="c-list-filter-chips">
    <v-chip
      v-for="chip in chips"
      :key="chip.key"
      class="c-list-filter-chips--chip"
      :class="'c-list-filter-chips--chip-' + chip.key"
      size="small"
      label
      closable
      :close-label="'Remove ' + chip.displayName + ' filter'"
      @click:close="chip.remove()"
    >
      <span class="c-list-filter-chips--label">{{ chip.displayName }}:</span
      >&nbsp;{{ chip.text }}
    </v-chip>
    <v-btn
      v-if="chips.length > 1"
      class="c-list-filter-chips--clear"
      size="small"
      variant="text"
      @click="clear"
    >
      Clear all
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import { computed, toRef } from "vue";
import { ListViewModel, valueDisplay } from "coalesce-vue";
import { useListFilters } from "./use-list-filters";

defineOptions({
  name: "c-list-filter-chips",
});

const props = defineProps<{
  list: ListViewModel;

  /** Names of filters not to show as chips, e.g. those already shown by c-list-filter-facets. */
  exclude?: string[];
}>();

const { activeFilters } = useListFilters(toRef(props, "list"));

const chips = computed(() =>
  activeFilters.value
    .filter((f) => !props.exclude?.includes(f.key))
    .map((f) => ({
      key: f.key,
      displayName: f.displayName,
      text: f.isNull
        ? "No value"
        : f.propMeta
          ? (valueDisplay(f.value, f.propMeta) ?? "")
          : String(f.value),
      remove: f.remove,
    })),
);

function clear() {
  for (const chip of chips.value) chip.remove();
}
</script>

<style lang="scss">
.c-list-filter-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.c-list-filter-chips--label {
  opacity: 0.7;
}
</style>
