<template>
  <v-menu v-model="open" :close-on-content-click="false">
    <template #activator="{ props: menuProps }">
      <v-btn
        v-bind="menuProps"
        class="c-admin-table-columns"
        variant="text"
        aria-label="Columns"
      >
        <v-icon :start="$vuetify.display.mdAndUp">fa fa-columns</v-icon>
        <span class="hidden-sm-and-down">Columns</span>
      </v-btn>
    </template>
    <v-card
      ref="card"
      class="c-admin-table-columns--menu"
      min-width="240"
      tabindex="-1"
      @keydown.capture="onKeydown"
    >
      <v-text-field
        v-if="hasSearch"
        v-model="search"
        aria-label="Find a column"
        placeholder="Find a column…"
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
        max-height="420"
      >
        <v-list-item
          v-for="(prop, i) in shownProps"
          :key="prop.name"
          :index="i"
          :class="'c-admin-table-columns--' + prop.name"
          :title="prop.displayName"
          @click="toggle(prop.name)"
        >
          <template #prepend>
            <v-checkbox-btn
              density="compact"
              class="mr-2"
              :aria-label="`Show ${prop.displayName}`"
              :model-value="selectedColumns?.includes(prop.name) ?? false"
            />
          </template>
        </v-list-item>
      </v-list>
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
    </v-card>
  </v-menu>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from "vue";
import type { ListViewModel, ModelType } from "coalesce-vue";
import { useMenuKeyboard } from "../input/use-menu-keyboard";

defineOptions({
  name: "c-admin-table-columns",
});

const props = defineProps<{ list: ListViewModel }>();

/** The shown columns. `null` restores the defaults. */
const selectedColumns = defineModel<string[] | null>("selectedColumns", {
  required: false,
  default: null,
});

const open = ref(false);
const search = ref("");
watch(open, (o) => !o && (search.value = ""));

const availableProps = computed(() =>
  Object.values((props.list.$metadata as ModelType).props).filter(
    (p) => !(p.role == "foreignKey" && p.navigationProp),
  ),
);

const shownProps = computed(() => {
  const q = search.value.toLowerCase();
  return availableProps.value.filter((p) =>
    p.displayName.toLowerCase().includes(q),
  );
});

function toggle(name: string) {
  const current = selectedColumns.value ?? [];
  selectedColumns.value = current.includes(name)
    ? current.filter((c) => c != name)
    : [...current, name];
}

const hasSearch = computed(() => availableProps.value.length > 10);
const { navIndex, onKeydown } = useMenuKeyboard(
  shownProps,
  (p) => toggle(p.name),
  search,
);

// Without a search field to focus, the menu takes focus so the arrow keys work.
const card = useTemplateRef<{ $el: HTMLElement }>("card");
watch(open, async (o) => {
  navIndex.value = -1;
  if (o && !hasSearch.value) {
    await nextTick();
    card.value?.$el.focus();
  }
});
</script>

<style lang="scss">
// Focused only to take the arrow keys; the highlighted item shows where they are.
.c-admin-table-columns--menu:focus {
  outline: none;
}
</style>
