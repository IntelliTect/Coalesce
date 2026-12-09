<template>
  <v-card-title class="c-admin-dialog-header c-admin-card-title">
    {{ title }}
    <v-spacer />
    <v-btn
      icon="fa fa-xmark"
      variant="text"
      size="small"
      aria-label="Close"
      @click="emit('close')"
    />
  </v-card-title>
  <v-card-subtitle v-if="subtitle" class="c-admin-dialog-header--subtitle">
    {{ subtitle }}
  </v-card-subtitle>
  <v-divider />
</template>

<script setup lang="ts">
defineOptions({
  name: "c-admin-dialog-header",
});

defineProps<{
  title: string;
  subtitle?: string;
}>();

const emit = defineEmits<{ close: [] }>();
</script>
