<template>
  <div class="admin-look" :class="{ 'admin-look--fill': look.fillHeight }">
    <div class="admin-look__controls">
      <label>
        page
        <select v-model="page">
          <option value="table">table</option>
          <option value="editor">editor</option>
          <option value="audit">audit log</option>
        </select>
      </label>
      <label v-if="page != 'audit'">
        type
        <select v-model="type">
          <option v-for="t in types" :key="t.value" :value="t.value">
            {{ t.title }}
          </option>
        </select>
      </label>
      <label>
        preset
        <select
          :value="activePreset ?? ''"
          @change="
            Object.assign(
              look,
              presets.find(
                (p) => p.key == ($event.target as HTMLSelectElement).value,
              )!.props,
            )
          "
        >
          <option value="" disabled>custom</option>
          <option v-for="p in presets" :key="p.key" :value="p.key">
            {{ p.title }}
          </option>
        </select>
      </label>
      <label v-for="k in knobs" :key="k.prop">
        {{ k.prop }}
        <select v-model="look[k.prop]">
          <option v-for="o in k.options" :key="String(o)" :value="o">
            {{ optionTitle(o) }}
          </option>
        </select>
      </label>
    </div>

    <c-admin-table-page
      v-if="page == 'table'"
      :key="type + look.fillHeight"
      :type="type"
      class="pa-0"
      v-bind="look"
    />
    <c-admin-editor-page
      v-else-if="page == 'editor' && editorId != null"
      :id="editorId"
      :key="type + editorId"
      :type="type"
      class="pa-0"
      v-bind="pick(editorProps)"
    />
    <c-admin-audit-log-page
      v-else-if="page == 'audit'"
      type="AuditLog"
      class="pa-0"
      v-bind="pick(auditProps)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { ListViewModel } from "coalesce-vue";
import $metadata from "@/metadata.g";

type Props = {
  variant: "elevated" | "outlined" | "tonal" | "flat";
  color: "" | "primary";
  density: "default" | "compact";
  titlePlacement: "toolbar" | "page" | "none";
  toolbarLayout: "one-row" | "two-row";
  pagination: "toolbar" | "footer" | "both";
  fillHeight: boolean;
  methods: "panels" | "menu";
};

// c-admin-table-page's own defaults.
const defaults: Props = {
  variant: "outlined",
  color: "primary",
  density: "default",
  titlePlacement: "toolbar",
  toolbarLayout: "one-row",
  pagination: "footer",
  fillHeight: false,
  methods: "panels",
};

const presets: { key: string; title: string; props: Props }[] = [
  {
    key: "classic",
    title: "Classic (6.x)",
    props: {
      ...defaults,
      variant: "elevated",
      toolbarLayout: "two-row",
      pagination: "both",
    },
  },
  { key: "refresh", title: "Refresh (7.0 defaults)", props: defaults },
  {
    key: "datatable",
    title: "Data table",
    props: {
      ...defaults,
      variant: "flat",
      color: "",
      titlePlacement: "page",
      methods: "menu",
    },
  },
  {
    key: "quiet",
    title: "Quiet",
    props: {
      ...defaults,
      variant: "flat",
      color: "",
      density: "compact",
      titlePlacement: "page",
      methods: "menu",
    },
  },
  {
    key: "grid",
    title: "Grid",
    props: {
      ...defaults,
      density: "compact",
      fillHeight: true,
      methods: "menu",
    },
  },
  {
    key: "tonal",
    title: "Tonal",
    props: { ...defaults, variant: "tonal", titlePlacement: "page" },
  },
];

const knobs: { prop: keyof Props; options: any[] }[] = [
  { prop: "variant", options: ["elevated", "outlined", "tonal", "flat"] },
  { prop: "color", options: ["primary", ""] },
  { prop: "density", options: ["default", "compact"] },
  { prop: "titlePlacement", options: ["toolbar", "page", "none"] },
  { prop: "toolbarLayout", options: ["one-row", "two-row"] },
  { prop: "pagination", options: ["footer", "toolbar", "both"] },
  { prop: "fillHeight", options: [false, true] },
  { prop: "methods", options: ["panels", "menu"] },
];

const optionTitle = (o: unknown) =>
  o === true ? "on" : o === false ? "off" : o === "" ? '""' : String(o);

const look = reactive<Props>({ ...defaults });

const activePreset = computed(
  () =>
    presets.find((p) =>
      (Object.keys(defaults) as (keyof Props)[]).every(
        (k) => p.props[k] == look[k],
      ),
    )?.key ?? null,
);

// A filled page has no room for methods below the table.
watch(
  () => look.fillHeight,
  (fill) => {
    if (fill) look.methods = "menu";
  },
);

const editorProps = [
  "variant",
  "color",
  "density",
  "titlePlacement",
  "methods",
] as const;
const auditProps = [
  "variant",
  "color",
  "density",
  "titlePlacement",
  "fillHeight",
] as const;
const pick = (names: readonly (keyof Props)[]) =>
  Object.fromEntries(names.map((k) => [k, look[k]]));

const page = ref<"table" | "editor" | "audit">("table");

// Metadata has a `props` key, which v-select would read as item props.
const types = Object.values($metadata.types)
  .filter((t) => t.type == "model")
  .map((t) => ({ value: t.name, title: t.displayName }))
  .sort((a, b) => a.title.localeCompare(b.title));
const type = ref("Person");

// The editor shows the type's first record.
const editorId = ref<string | number | null>(null);
watch(
  [page, type],
  async () => {
    if (page.value != "editor") return;
    editorId.value = null;
    const list = new ListViewModel.typeLookup![type.value]();
    list.$pageSize = 1;
    await list.$load();
    editorId.value = (list.$items[0] as any)?.$primaryKey ?? null;
  },
  { immediate: true },
);
</script>

<style lang="scss">
.admin-look {
  // A wide table scrolls inside the page instead of widening the examples layout.
  contain: inline-size;

  .admin-look__controls {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 10px;
    margin-bottom: 8px;
    font-size: 11px;
    line-height: 1;
    color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));

    label {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    select {
      height: 20px;
      padding: 0 2px;
      font-size: 12px;
      color: rgb(var(--v-theme-on-surface));
      background: rgb(var(--v-theme-surface));
      border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
      border-radius: 3px;
      appearance: auto;
    }
  }

  // A filled page takes the room under the controls rather than the window's height.
  &.admin-look--fill {
    height: calc(100vh - var(--v-layout-top) - 24px);
    display: flex;
    flex-direction: column;

    .c-admin-table-page--fill,
    .c-admin-audit-log-page--fill {
      height: auto;
      flex: 1 1 0;
      min-height: 0;
    }
  }
}
</style>
