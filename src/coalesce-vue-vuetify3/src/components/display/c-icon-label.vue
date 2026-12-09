<template>
  <v-badge
    v-if="badge"
    :content="badge"
    location="top start"
    floating
    color="secondary"
  >
    <v-icon class="c-icon-label--icon">{{ icon }}</v-icon>
  </v-badge>
  <v-icon v-else class="c-icon-label--icon">{{ icon }}</v-icon>
  <span class="c-icon-label--text">{{ label }}</span>
</template>

<script setup lang="ts">
/** A toolbar button's icon and label. Below Vuetify's `md` breakpoint only the icon shows. */
defineOptions({ name: "c-icon-label" });

defineProps<{
  icon: string;
  label: string;
  /** A count shown on the icon. */
  badge?: number;
}>();
</script>

<style lang="scss">
@use "../../variables" as *;

// The spacing Vuetify gives a button's start icon.
.c-icon-label--icon {
  margin-inline: calc(var(--v-btn-height) / -9) calc(var(--v-btn-height) / 4.5);
}
@media (max-width: #{$breakpoint-md - 0.02px}) {
  .c-icon-label--icon {
    margin-inline: 0;
  }
  .c-icon-label--text {
    display: none;
  }
}
</style>
