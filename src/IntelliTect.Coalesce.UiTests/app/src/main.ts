import "vuetify/styles";

import { createApp } from "vue";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import { aliases, fa } from "vuetify/iconsets/fa";
import { createRouter, createWebHistory } from "vue-router";
import {
  createCoalesceVuetify,
  CAdminEditorPage,
  CAdminTablePage,
} from "coalesce-vue-vuetify3";
import * as coalesceComponents from "coalesce-vue-vuetify3/components";

// viewmodels.g has side effects: it populates the global ViewModel and ListViewModel lookups.
import "@test-targets/viewmodels.g";
import $metadata from "@test-targets/metadata.g";

import App from "./App.vue";

const pages = import.meta.glob("./pages/*.vue");

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...Object.entries(pages).map(([file, component]) => ({
      path: "/" + file.replace("./pages/", "").replace(".vue", ""),
      component,
    })),
    {
      path: "/admin/:type",
      name: "coalesce-admin-list",
      component: CAdminTablePage,
      props: true,
    },
    {
      path: "/admin/:type/item/:id?",
      name: "coalesce-admin-item",
      component: CAdminEditorPage,
      props: true,
    },
  ],
});

createApp(App)
  .use(router)
  .use(
    createVuetify({
      components,
      directives,
      icons: { defaultSet: "fa", aliases, sets: { fa } },
    }),
  )
  .use(
    createCoalesceVuetify({
      metadata: $metadata,
      components: coalesceComponents,
      adminNativeDownloads: true,
    }),
  )
  .mount("#app");
