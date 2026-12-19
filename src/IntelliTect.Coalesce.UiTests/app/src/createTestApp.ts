import "vuetify/styles";
import "@fontsource/roboto/latin.css";
import "@fontsource/roboto/latin-italic.css";
import "@fortawesome/fontawesome-free/css/all.css";
// This is imported by path because coalesce-vue-vuetify3's package.json marks only .css files
// as side effects, so a production build drops index.ts's own import of it.
import "../../../coalesce-vue-vuetify3/src/shared.scss";

import { createApp } from "vue";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import { aliases, fa } from "vuetify/iconsets/fa";
import { createRouter, createWebHistory } from "vue-router";
import type { Domain } from "coalesce-vue";
import {
  createCoalesceVuetify,
  CAdminEditorPage,
  CAdminTablePage,
} from "coalesce-vue-vuetify3";
import * as coalesceComponents from "coalesce-vue-vuetify3/components";

import App from "./App.vue";

/** Mounts the test app for one set of generated test targets, whose viewmodels.g the caller has imported. */
export function createTestApp(metadata: Domain, base = "/") {
  const pages = import.meta.glob("./pages/*.vue");

  const router = createRouter({
    history: createWebHistory(base),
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
        metadata,
        components: coalesceComponents,
        adminNativeDownloads: true,
      }),
    )
    .mount("#app");
}
