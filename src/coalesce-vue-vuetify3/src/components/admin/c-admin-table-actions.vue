<template>
  <template v-for="part in parts" :key="part">
    <slot v-if="part == 'actions'" :list="list" :editable="editable">
      <component
        :is="toolbarActionsExtension"
        v-if="toolbarActionsExtension"
        :list="list"
        :editable="editable"
      />
    </slot>
    <c-admin-methods
      v-else-if="part == 'methods' && methods == 'menu'"
      :model="list"
      :area="HiddenAreas.List"
      methods="menu"
      :density="density"
      auto-reload-model
    />
    <c-admin-create-btn
      v-else-if="part == 'create' && !editable"
      :list="list"
      label="Create"
      :color="color ? undefined : 'primary'"
      :variant="color ? 'outlined' : 'flat'"
      @add="(_meta: ModelType, route: string) => router.push(route)"
    />
  </template>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { HiddenAreas, type ListViewModel, type ModelType } from "coalesce-vue";
import { useAdminExtensions } from "../../composables/useAdminExtensions";
import type {
  AdminDensity,
  AdminMethods,
} from "../../composables/useAdminDefaults";
import type { TableActionPart } from "./useAdminTable";
import CAdminCreateBtn from "./c-admin-create-btn.vue";

/** A table's toolbar actions, its methods menu and its Create button, for its toolbar or a page header. */
defineOptions({
  name: "c-admin-table-actions",
});

const props = withDefaults(
  defineProps<{
    list: ListViewModel;
    parts: readonly TableActionPart[];
    editable?: boolean | null;
    /** The toolbar's color. Create is outlined on a colored toolbar. */
    color?: string;
    methods?: AdminMethods;
    density?: AdminDensity;
  }>(),
  { editable: null, color: "", methods: "panels", density: "default" },
);

const router = useRouter();
const { resolve } = useAdminExtensions();
const toolbarActionsExtension = computed(() =>
  resolve(props.list.$metadata, "tableToolbarActions"),
);
</script>
