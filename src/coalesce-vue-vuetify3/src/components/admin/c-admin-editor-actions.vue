<template>
  <slot :model="model" :editable="canEdit">
    <component
      :is="toolbarActionsExtension"
      v-if="toolbarActionsExtension"
      :model="model"
      :editable="canEdit"
    />
  </slot>
  <c-admin-methods
    v-if="methods == 'menu'"
    :model="model"
    :area="HiddenAreas.Edit"
    methods="menu"
    :density="density"
    auto-reload-model
  />
  <c-admin-editor-save-btn
    v-if="!model.$isAutoSaveEnabled && showContent && canEdit"
    :model="model"
  />
  <v-btn
    v-if="canDelete"
    variant="text"
    :disabled="!hasPk"
    title="Delete"
    @click="onDelete"
  >
    <c-icon-label icon="fa fa-trash-alt" label="Delete" />
  </v-btn>
  <v-btn variant="text" :disabled="!hasPk" title="Reload" @click="reload">
    <c-icon-label icon="$loading" label="Reload" />
  </v-btn>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { HiddenAreas, type ViewModel } from "coalesce-vue";
import { useAdminEditor } from "./useAdminEditor";
import { useAdminExtensions } from "../../composables/useAdminExtensions";
import type {
  AdminDensity,
  AdminMethods,
} from "../../composables/useAdminDefaults";
import CAdminEditorSaveBtn from "./c-admin-editor-save-btn.vue";
import CIconLabel from "../display/c-icon-label.vue";

/** The editor's toolbar actions: the `editorToolbarActions` extension (or the default slot), the methods menu, Save, Delete and Reload. */
defineOptions({
  name: "c-admin-editor-actions",
});

const props = withDefaults(
  defineProps<{
    model: ViewModel;
    deletable?: boolean;
    methods?: AdminMethods;
    density?: AdminDensity;
  }>(),
  { deletable: true, methods: "panels", density: "default" },
);

const emit = defineEmits<{ deleted: [] }>();

const {
  metadata,
  showContent,
  hasPk,
  canEdit,
  canDelete,
  deleteWithConfirmation,
  reload,
} = useAdminEditor(
  () => props.model,
  () => props.deletable,
);

const { resolve } = useAdminExtensions();
const toolbarActionsExtension = computed(() =>
  resolve(metadata.value, "editorToolbarActions"),
);

async function onDelete() {
  if (await deleteWithConfirmation()) emit("deleted");
}
</script>
