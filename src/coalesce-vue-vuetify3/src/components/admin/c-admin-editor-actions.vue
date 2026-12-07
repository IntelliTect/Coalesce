<template>
  <v-btn
    v-if="!model.$isAutoSaveEnabled && showContent && canEdit"
    title="Save"
    :color="isBulkSaveDirty ? 'success' : undefined"
    :variant="isBulkSaveDirty ? 'elevated' : 'text'"
    :loading="model.$bulkSave.isLoading"
    prepend-icon="fa fa-save"
    @click="model.$bulkSave()"
  >
    <span class="hidden-sm-and-down">Save</span>
  </v-btn>
  <v-btn
    v-if="canDelete"
    variant="text"
    :disabled="!hasPk"
    title="Delete"
    prepend-icon="fa fa-trash-alt"
    @click="onDelete"
  >
    <span class="hidden-sm-and-down">Delete</span>
  </v-btn>
  <v-btn
    variant="text"
    :disabled="!hasPk"
    title="Reload"
    prepend-icon="$loading"
    @click="reload"
  >
    <span class="hidden-sm-and-down">Reload</span>
  </v-btn>
</template>

<script setup lang="ts">
import type { ViewModel } from "coalesce-vue";
import { useAdminEditor } from "./useAdminEditor";

defineOptions({
  name: "c-admin-editor-actions",
});

const props = withDefaults(
  defineProps<{
    model: ViewModel;
    deletable?: boolean;
  }>(),
  { deletable: true },
);

const emit = defineEmits<{ deleted: [] }>();

const {
  showContent,
  hasPk,
  canEdit,
  canDelete,
  isBulkSaveDirty,
  deleteWithConfirmation,
  reload,
} = useAdminEditor(
  () => props.model,
  () => props.deletable,
);

async function onDelete() {
  if (await deleteWithConfirmation()) emit("deleted");
}
</script>
