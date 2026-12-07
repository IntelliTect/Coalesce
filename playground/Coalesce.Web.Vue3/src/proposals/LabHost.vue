<template>
  <div
    class="lab-host"
    :class="['lab-host--' + config.host, { 'lab-host--fill': fill }]"
  >
    <template v-if="config.host == 'sidebar'">
      <aside class="lab-host__nav">
        <div class="lab-host__brand">
          <span class="lab-host__logo">A</span> Acme Ops
        </div>
        <a
          v-for="item in nav"
          :key="item.title"
          class="lab-host__nav-item"
          :class="{ 'lab-host__nav-item--active': item.active }"
        >
          <i :class="item.icon"></i> {{ item.title }}
        </a>
      </aside>
      <div class="lab-host__main">
        <div class="lab-host__topbar">
          <span class="lab-host__crumb">Admin</span>
          <i class="fa fa-chevron-right lab-host__crumb-sep"></i>
          <span>{{ title }}</span>
          <v-spacer />
          <div class="lab-host__search">
            <i class="fa fa-search"></i> Search Acme… <kbd>⌘K</kbd>
          </div>
          <span class="lab-host__avatar">JD</span>
        </div>
        <div class="lab-host__content"><slot /></div>
      </div>
    </template>

    <template v-else-if="config.host == 'tab'">
      <div class="lab-host__parent">
        <div class="lab-host__parent-head">
          <span class="lab-host__parent-icon">PP</span>
          <div>
            <h2>Project Phoenix</h2>
            <div class="lab-host__parent-sub">
              Owned by Operations · Updated 2 days ago
            </div>
          </div>
          <v-spacer />
          <v-btn variant="outlined" size="small">Share</v-btn>
        </div>
        <v-tabs model-value="data" density="compact" color="primary">
          <v-tab value="overview">Overview</v-tab>
          <v-tab value="data">{{ title }}</v-tab>
          <v-tab value="files">Files</v-tab>
          <v-tab value="settings">Settings</v-tab>
        </v-tabs>
        <v-divider />
        <div class="lab-host__content"><slot /></div>
      </div>
    </template>

    <div v-else class="lab-host__content"><slot /></div>
  </div>
</template>

<script setup lang="ts">
import { config } from "./state";

defineProps<{ title: string; fill?: boolean }>();

const nav = [
  { icon: "fa fa-gauge", title: "Dashboard" },
  { icon: "fa fa-users", title: "People", active: true },
  { icon: "fa fa-briefcase", title: "Cases" },
  { icon: "fa fa-chart-line", title: "Reports" },
  { icon: "fa fa-gear", title: "Settings" },
];
</script>

<style lang="scss">
$border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
$muted: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));

.lab-host {
  // Horizontal padding a full-bleed page uses inside its own rows.
  --lab-gutter: 0px;
  min-height: calc(100vh - var(--v-layout-top));

  &--fill {
    height: calc(100vh - var(--v-layout-top));
    display: flex;
    flex-direction: column;
    .lab-host__content,
    .lab-host__main,
    .lab-host__parent {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
  }

  // A filled page takes the host's height rather than the window's.
  &--fill .c-admin-table-page--fill,
  &--fill .c-admin-audit-log-page--fill {
    height: auto;
    flex: 1 1 0;
    min-height: 0;
  }
  &--sidebar .lab-host__content {
    padding: 20px 24px;
  }

  &--playground .lab-host__content {
    padding: 16px;
  }

  &--cards {
    background: rgba(var(--v-theme-on-surface), 0.05);
    .lab-host__content {
      padding: 24px;
      max-width: 1600px;
      margin: 0 auto;
      width: 100%;
    }
  }

  &--bare {
    background: rgb(var(--v-theme-surface));
    .lab-host__content {
      max-width: 1120px;
      margin: 0 auto;
      width: 100%;
      padding: 40px 32px;
    }
  }

  &--sidebar {
    display: flex;
    flex-direction: row !important;
    --lab-gutter: 24px;
  }
  &__nav {
    flex: 0 0 210px;
    padding: 14px 10px;
    border-right: $border;
    background: rgba(var(--v-theme-on-surface), 0.025);
  }
  &__brand {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
    padding: 4px 8px 16px;
  }
  &__logo {
    width: 26px;
    height: 26px;
    border-radius: 7px;
    display: grid;
    place-items: center;
    color: white;
    font-size: 13px;
    background: rgb(var(--v-theme-primary));
  }
  &__nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 10px;
    border-radius: 6px;
    font-size: 14px;
    color: $muted !important;
    cursor: pointer;
    i {
      width: 16px;
      text-align: center;
      font-size: 13px;
    }
    &--active {
      color: rgb(var(--v-theme-on-surface)) !important;
      font-weight: 500;
      background: rgba(var(--v-theme-on-surface), 0.07);
    }
  }
  &__main {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  &__topbar {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 52px;
    flex: 0 0 52px;
    padding: 0 var(--lab-gutter);
    border-bottom: $border;
    font-size: 14px;
  }
  &__crumb {
    color: $muted;
  }
  &__crumb-sep {
    font-size: 9px;
    color: $muted;
  }
  &__search {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px 10px;
    width: 240px;
    border: $border;
    border-radius: 8px;
    color: $muted;
    font-size: 13px;
    kbd {
      margin-left: auto;
      font-size: 11px;
    }
  }
  &__avatar {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 600;
    background: rgba(var(--v-theme-primary), 0.15);
    color: rgb(var(--v-theme-primary));
  }

  &--tab .lab-host__parent {
    padding: 24px 32px 0;
  }
  &__parent-head {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 12px;
    h2 {
      font-size: 22px;
      font-weight: 600;
    }
  }
  &__parent-icon {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    display: grid;
    place-items: center;
    font-weight: 700;
    color: white;
    background: linear-gradient(135deg, #f97316, #db2777);
  }
  &__parent-sub {
    font-size: 13px;
    color: $muted;
  }
  &--tab .lab-host__content {
    padding: 16px 0 24px;
  }
}
</style>
