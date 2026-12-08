<template>
  <v-badge
    v-if="badge"
    :content="badge"
    location="top start"
    floating
    color="secondary"
  >
    <v-icon :start="$vuetify.display.mdAndUp">{{ icon }}</v-icon>
  </v-badge>
  <v-icon v-else :start="$vuetify.display.mdAndUp">{{ icon }}</v-icon>
  <span class="hidden-sm-and-down">{{ label }}</span>
</template>

<script setup lang="ts">
/** A toolbar button's icon and label. Below Vuetify's `md` breakpoint only the icon shows. */
defineOptions({ name: "c-admin-icon-label" });

defineProps<{
  icon: string;
  label: string;
  /** A count shown on the icon. */
  badge?: number;
}>();
</script>
