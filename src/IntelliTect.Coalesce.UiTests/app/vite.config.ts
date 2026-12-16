import path from "node:path";
import { defineConfig } from "vite";
import createVuePlugin from "@vitejs/plugin-vue";

const srcRoot = path.resolve(import.meta.dirname, "../../") + "/";

export default defineConfig({
  plugins: [createVuePlugin()],

  resolve: {
    dedupe: ["vue", "vue-router", "vuetify"],
    // Build against the libraries' sources so the tests cover the current code without building them first.
    alias: [
      { find: "@", replacement: path.resolve(import.meta.dirname, "src") },
      {
        find: "@test-targets-temporal",
        replacement: srcRoot + "test-targets-temporal",
      },
      { find: "@test-targets", replacement: srcRoot + "test-targets" },
      { find: "coalesce-vue/lib", replacement: srcRoot + "coalesce-vue/src" },
      { find: "coalesce-vue", replacement: srcRoot + "coalesce-vue/src" },
      {
        find: "coalesce-vue-vuetify3/components",
        replacement: srcRoot + "coalesce-vue-vuetify3/src/components/index.ts",
      },
      {
        find: "coalesce-vue-vuetify3",
        replacement: srcRoot + "coalesce-vue-vuetify3/src/index.ts",
      },
    ],
  },

  build: {
    outDir: "dist",
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        index: path.resolve(import.meta.dirname, "index.html"),
        temporal: path.resolve(import.meta.dirname, "temporal.html"),
      },
    },
  },
});
