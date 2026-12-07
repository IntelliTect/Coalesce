<template>
  <LabHost title="Audit Logs" :fill="config.fillHeight">
    <c-admin-audit-log-page
      type="AuditLog"
      class="pa-0"
      v-bind="pageProps"
      :header-style="config.headings"
      :fill-height="config.fillHeight"
    />
  </LabHost>
</template>

<script setup lang="ts">
import LabHost from "./LabHost.vue";
import { config, pageProps } from "./state";
</script>
