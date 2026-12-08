<template>
  <LabHost :title="meta.displayName">
    <c-admin-editor-page
      :id="id"
      :key="type + id"
      :type="type"
      class="pa-0"
      v-bind="editorPageProps"
    />
  </LabHost>
</template>

<script setup lang="ts">
import { ModelType } from "coalesce-vue";
import $metadata from "@/metadata.g";
import LabHost from "./LabHost.vue";
import { editorPageProps } from "./state";

const props = defineProps<{ type: string; id?: string }>();
const meta = ($metadata.types as unknown as Record<string, ModelType>)[
  props.type
];
</script>
