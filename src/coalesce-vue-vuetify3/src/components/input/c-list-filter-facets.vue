<template>
  <v-menu
    v-for="facet in facets"
    :key="facet.key"
    :close-on-content-click="false"
  >
    <template #activator="{ props: menuProps }">
      <v-btn
        v-bind="menuProps"
        class="c-list-filter-facets--button"
        :class="[
          'c-list-filter-facets--button-' + facet.key,
          { 'c-list-filter-facets--active': facet.selected.length },
        ]"
        variant="outlined"
        size="small"
        rounded="lg"
      >
        <v-icon start size="x-small">fa fa-circle-plus</v-icon>
        {{ facet.displayName }}
        <template v-if="facet.selected.length">
          <span class="c-list-filter-facets--separator"></span>
          <span class="c-list-filter-facets--value">
            {{
              facet.selected.length > 2
                ? facet.selected.length + " selected"
                : facet.options
                    .filter((o) => facet.selected.includes(o.value))
                    .map((o) => o.title)
                    .join(", ")
            }}
          </span>
        </template>
      </v-btn>
    </template>
    <v-list density="compact" min-width="200" :aria-label="facet.displayName">
      <v-list-item
        v-for="option in facet.options"
        :key="String(option.value)"
        @click="facet.toggle(option.value)"
      >
        <template #prepend>
          <v-checkbox-btn
            :model-value="facet.selected.includes(option.value)"
            :aria-label="option.title"
            density="compact"
            class="mr-1"
            tabindex="-1"
          />
        </template>
        {{ option.title }}
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script setup lang="ts">
import { computed, toRef } from "vue";
import { HiddenAreas, ListViewModel } from "coalesce-vue";
import { useListFilters, type FilterInfo } from "./use-list-filters";

defineOptions({
  name: "c-list-filter-facets",
});

const props = defineProps<{
  list: ListViewModel;

  /** Names of the enum or boolean properties to offer. Defaults to every filterable enum or boolean property shown in lists. */
  props?: string[];
}>();

const { filters } = useListFilters(toRef(props, "list"));

/** Filters that can be offered as a facet: enums (multi-select) and booleans (single-select). */
function facetKind(f: FilterInfo) {
  const meta = f.propMeta;
  if (!meta || meta.role != "value") return null;
  // use-list-filters widens single enums to a collection of enums, since the server ORs CSV values.
  if (meta.type == "collection" && meta.itemType.type == "enum") return "enum";
  // Booleans are single-select: "true,false" would not parse.
  if (meta.type == "boolean") return "boolean";
  return null;
}

/** A filter's parsed value, or undefined when it can't be parsed (e.g. typed into the URL by hand). */
function safeValue(f: FilterInfo) {
  try {
    return f.value;
  } catch {
    return undefined;
  }
}

interface Facet {
  key: string;
  displayName: string;
  options: { value: any; title: string }[];
  selected: any[];
  toggle(value: any): void;
}

/** The names of the properties shown as facets. */
const facetKeys = computed(() => facets.value.map((f) => f.key));
defineExpose({ facetKeys });

const facets = computed((): Facet[] =>
  filters.value
    .filter((f) => facetKind(f))
    .filter((f) =>
      props.props
        ? props.props.includes(f.key)
        : (((f.propMeta!.hidden ?? 0) as number) & HiddenAreas.List) == 0,
    )
    .map((f) => {
      if (facetKind(f) == "enum") {
        const itemType = (f.propMeta as any).itemType;
        const value = f.isActive ? safeValue(f) : undefined;
        const selected: any[] = (Array.isArray(value) ? value : []).filter(
          (v: any) => v != null,
        );
        return {
          key: f.key,
          displayName: f.displayName,
          options: itemType.typeDef.values.map((v: any) => ({
            value: v.value,
            title: v.displayName,
          })),
          selected,
          toggle(value: any) {
            const next = selected.includes(value)
              ? selected.filter((v) => v != value)
              : [...selected, value];
            if (next.length) f.value = next;
            else f.remove();
          },
        };
      }

      const value = f.isActive && !f.isNull ? safeValue(f) : undefined;
      const selected = value === undefined ? [] : [value];
      return {
        key: f.key,
        displayName: f.displayName,
        options: [
          { value: true, title: "Yes" },
          { value: false, title: "No" },
        ],
        selected,
        toggle(value: any) {
          if (selected.includes(value)) f.remove();
          else f.value = value;
        },
      };
    }),
);
</script>

<style lang="scss">
.c-list-filter-facets--button {
  border-style: dashed !important;
  text-transform: none;
  letter-spacing: 0;
  flex: 0 0 auto;

  &.c-list-filter-facets--active {
    border-style: solid !important;
  }
}
.c-list-filter-facets--separator {
  width: 1px;
  height: 14px;
  margin: 0 8px;
  background: currentColor;
  opacity: 0.3;
}
.c-list-filter-facets--value {
  font-weight: 400;
  padding: 1px 6px;
  border-radius: 4px;
  background: color-mix(in srgb, currentColor 10%, transparent);
}
</style>
