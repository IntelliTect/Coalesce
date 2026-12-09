<template>
  <v-navigation-drawer
    v-model="drawer"
    :permanent="!mobile"
    :temporary="mobile"
    width="260"
    class="examples-nav"
  >
    <v-list density="compact" nav>
      <template v-for="dir in pages" :key="dir.name">
        <v-list-subheader>{{ dir.name }}</v-list-subheader>
        <v-list-item
          v-for="page in dir.children"
          :key="page.path"
          :to="'/examples/' + page.path"
          :title="page.name"
          color="primary"
          @click="mobile && (drawer = false)"
        />
      </template>
    </v-list>
  </v-navigation-drawer>

  <v-container fluid class="pa-4">
    <v-btn
      v-if="mobile"
      prepend-icon="fa fa-bars"
      variant="tonal"
      size="small"
      class="mb-3"
      @click="drawer = !drawer"
    >
      Examples
    </v-btn>
    <router-view v-slot="{ Component }">
      <div v-if="!Component" class="mt-16 text-center text-medium-emphasis">
        Pick an example.
      </div>
      <component :is="Component" />
    </router-view>
  </v-container>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useDisplay } from "vuetify";

const { mobile } = useDisplay();
const drawer = ref(!mobile.value);
watch(mobile, (m) => (drawer.value = !m));

const examples = import.meta.glob("@/examples/**/*.vue");
const pages = computed(() => {
  const paths = Object.entries(examples).map((e) =>
    e[0].replace("/src/examples/", ""),
  );
  const directories = new Set(paths.map((e) => e.substring(0, e.indexOf("/"))));
  return [...directories.values()]
    .map((dir) => ({
      name: dir,
      children: paths
        .filter((e) => e.startsWith(dir + "/"))
        .map((x) => {
          const path = x.replace(".vue", "");
          return {
            path: path,
            name: path.replace(dir + "/", "").replace("-examples", ""),
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
});
</script>

<style>
.examples-nav .v-list-subheader {
  font-family: monospace;
  font-size: 13px;
  min-height: 32px;
  padding-top: 8px;
}
.examples-nav .v-list-item {
  min-height: 32px !important;
  padding-inline-start: 20px !important;
}
.examples-nav .v-list-item-title {
  font-size: 14px;
  font-weight: 400;
}
.examples-nav .v-list-item--active .v-list-item-title {
  font-weight: 500;
}
</style>
