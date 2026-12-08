<template>
  <LabHost :title="meta.displayName" :fill="config.fillHeight">
    <c-admin-table-page
      :key="type"
      :type="type"
      class="pa-0"
      v-bind="tablePageProps"
    />
  </LabHost>
</template>

<script setup lang="ts">
import { ModelType } from "coalesce-vue";
import $metadata from "@/metadata.g";
import LabHost from "./LabHost.vue";
import { config, tablePageProps } from "./state";

const props = defineProps<{ type: string }>();
const meta = ($metadata.types as unknown as Record<string, ModelType>)[
  props.type
];
</script>
