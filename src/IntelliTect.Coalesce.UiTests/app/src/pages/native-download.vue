<template>
  <v-container>
    <v-btn
      color="primary"
      :loading="caller.isLoading"
      @click="caller.downloadWithArgs()"
    >
      Download
    </v-btn>
    <c-loader-status
      :loaders="{ 'no-initial-content no-loading-content': [caller] }"
    >
      Download started.
    </c-loader-status>
  </v-container>
</template>

<script setup lang="ts">
import { ComplexModelViewModel } from "@test-targets/viewmodels.g";

const vm = new ComplexModelViewModel({ complexModelId: 1 });
const caller = vm.downloadAttachmentSlow;
</script>
