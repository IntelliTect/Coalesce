<template>
  <LabHost :title="meta.displayName">
    <c-admin-editor-page
      :key="type + id"
      :type="type"
      :id="id"
      class="pa-0"
      v-bind="pageProps"
    />
  </LabHost>
</template>

<script setup lang="ts">
import { ModelType } from "coalesce-vue";
import $metadata from "@/metadata.g";
import LabHost from "./LabHost.vue";
import { pageProps } from "./state";

const props = defineProps<{ type: string; id?: string }>();
const meta = ($metadata.types as Record<string, ModelType>)[props.type];
</script>
