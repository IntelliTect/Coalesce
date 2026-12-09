<template>
  <v-menu v-model="open" :close-on-content-click="false">
    <template #activator="{ props: menuProps }">
      <v-btn
        v-bind="{ ...menuProps, ...$attrs }"
        :class="classPrefix"
        variant="text"
        :aria-label="label"
      >
        <c-icon-label :icon="icon" :label="label" :badge="badge" />
      </v-btn>
    </template>
    <v-card
      ref="card"
      class="c-search-menu"
      :class="classPrefix + '--menu'"
      min-width="260"
      tabindex="-1"
      @keydown.capture="onKeydown"
    >
      <v-text-field
        v-if="searchable"
        v-model="search"
        :aria-label="searchLabel"
        :placeholder="searchLabel + '…'"
        prepend-inner-icon="fa fa-search"
        variant="solo-filled"
        density="compact"
        flat
        hide-details
        autofocus
      />
      <v-list density="compact" max-height="400">
        <v-list-item
          v-for="(item, i) in shownItems"
          :key="itemKey(item)"
          :class="[
            classPrefix + '--' + itemKey(item),
            { 'c-menu-keyboard--highlighted': i == navIndex },
          ]"
          :title="itemTitle(item)"
          @click="pick(item)"
        >
          <template v-if="$slots.prepend" #prepend>
            <slot name="prepend" :item="item" />
          </template>
        </v-list-item>
      </v-list>
      <slot name="actions" />
    </v-card>
  </v-menu>
</template>

<script setup lang="ts" generic="T">
import { computed, nextTick, ref, useTemplateRef, watch } from "vue";
import { useMenuKeyboard } from "../../composables/useMenuKeyboard";
import CIconLabel from "../display/c-icon-label.vue";

/** A toolbar button whose menu lists items to pick, with a search field and keyboard navigation. */
defineOptions({
  name: "c-search-menu",
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    items: readonly T[];
    itemKey: (item: T) => string;
    itemTitle: (item: T) => string;
    /** The button's class, and the start of the menu's and the items' classes. */
    classPrefix: string;
    icon: string;
    label: string;
    badge?: number;
    searchLabel: string;
    searchable?: boolean;
    closeOnPick?: boolean;
  }>(),
  { searchable: true },
);

const emit = defineEmits<{ pick: [item: T] }>();

const open = ref(false);
const search = ref("");

const shownItems = computed(() => {
  const q = search.value.toLowerCase();
  return props.items.filter((i) =>
    props.itemTitle(i).toLowerCase().includes(q),
  );
});

function pick(item: T) {
  if (props.closeOnPick) open.value = false;
  emit("pick", item);
}

const { navIndex, onKeydown } = useMenuKeyboard(shownItems, pick, search);

const card = useTemplateRef<{ $el: HTMLElement }>("card");
watch(open, async (o) => {
  if (!o) {
    search.value = "";
    return;
  }
  navIndex.value = -1;
  // Without a search field to focus, the menu takes focus so the arrow keys work.
  if (!props.searchable) {
    await nextTick();
    card.value?.$el.focus();
  }
});
</script>

<style lang="scss">
// Focused only to take the arrow keys; the highlighted item shows where they are.
.c-search-menu:focus {
  outline: none;
}
</style>
