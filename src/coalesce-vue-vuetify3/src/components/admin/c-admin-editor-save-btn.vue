<template>
  <v-btn
    title="Save"
    :color="isBulkSaveDirty ? 'success' : undefined"
    :variant="isBulkSaveDirty ? 'elevated' : 'text'"
    :loading="model.$bulkSave.isLoading"
    @click="model.$bulkSave()"
  >
    <c-icon-label icon="fa fa-save" label="Save" />
  </v-btn>
</template>

<script setup lang="ts">
import type { ViewModel } from "coalesce-vue";
import { useAdminEditor } from "./useAdminEditor";
import CIconLabel from "../display/c-icon-label.vue";

defineOptions({
  name: "c-admin-editor-save-btn",
});

const props = defineProps<{ model: ViewModel }>();

const { isBulkSaveDirty } = useAdminEditor(() => props.model);
</script>
