<template>
  <header class="c-admin-page-header">
    <nav v-if="crumbs?.length" class="c-admin-page-header--crumbs">
      <template v-for="(crumb, i) in crumbs" :key="i">
        <router-link v-if="crumb.to" :to="crumb.to">{{
          crumb.title
        }}</router-link>
        <span v-else>{{ crumb.title }}</span>
        <v-icon v-if="i < crumbs.length - 1" size="x-small">
          fa fa-chevron-right
        </v-icon>
      </template>
    </nav>
    <div class="c-admin-page-header--row">
      <h1 class="c-admin-page-header--title">
        <slot name="title">{{ title }}</slot>
        <v-chip
          v-if="count != null && count >= 0"
          class="c-admin-page-header--count"
          size="small"
          variant="tonal"
          label
        >
          {{ count.toLocaleString() }}
        </v-chip>
      </h1>
      <div class="c-admin-page-header--actions">
        <v-defaults-provider :defaults="{ VBtn: { variant: 'text' } }">
          <slot name="actions" />
        </v-defaults-provider>
      </div>
    </div>
    <div
      v-if="description || $slots.description"
      class="c-admin-page-header--description"
    >
      <slot name="description">{{ description }}</slot>
    </div>
  </header>
</template>

<script setup lang="ts">
defineOptions({
  name: "c-admin-page-header",
});

defineProps<{
  title: string;
  description?: string;
  /** Shown next to the title. */
  count?: number;
  crumbs?: { title: string; to?: string }[];
}>();
</script>

<style lang="scss">
.c-admin-page-header {
  margin: 4px 0 16px;

  .c-admin-page-header--crumbs {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    margin-bottom: 4px;
    color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
    a {
      color: rgb(var(--v-theme-primary));
      text-decoration: none;
      &:hover {
        text-decoration: underline;
      }
    }
  }
  .c-admin-page-header--row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 16px;
    min-height: 40px;
  }
  .c-admin-page-header--title {
    margin: 0;
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 24px;
    font-weight: 500;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
  }
  .c-admin-page-header--actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    // Stays right-aligned when it wraps under the title.
    margin-left: auto;
  }
  .c-admin-page-header--description {
    margin-top: 2px;
    font-size: 14px;
    color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
  }
}
</style>
