<template>
  <div class="lab-panel">
    <div class="lab-panel__head">
      <div>
        <div class="lab-panel__title">Admin page lab</div>
        <div class="lab-panel__sub">
          Each control is a proposed prop. Presets are starting points.
        </div>
      </div>
      <v-btn
        icon="fa fa-xmark"
        variant="text"
        size="small"
        @click="panelOpen = false"
      />
    </div>

    <section>
      <h3>App layout <span>where the page is hosted</span></h3>
      <v-chip-group v-model="config.host" mandatory column color="primary">
        <v-chip
          v-for="h in hosts"
          :key="h.key"
          :value="h.key"
          :title="h.like"
          size="small"
          label
          variant="outlined"
        >
          {{ h.title }}
        </v-chip>
      </v-chip-group>
      <div class="lab-panel__hint">
        {{ hosts.find((h) => h.key == config.host)?.like }}
      </div>
    </section>

    <section>
      <h3>Preset</h3>
      <v-chip-group
        :model-value="activePreset?.key"
        column
        color="primary"
        @update:model-value="(k: any) => k && applyPreset(k)"
      >
        <v-chip
          v-for="p in presets"
          :key="p.key"
          :value="p.key"
          size="small"
          label
          variant="outlined"
        >
          {{ p.title }}
        </v-chip>
      </v-chip-group>
      <div class="lab-panel__hint">
        {{ activePreset ? "Like: " + activePreset.like : "Custom combination" }}
      </div>
    </section>

    <section v-for="g in groups" :key="g.title">
      <h3>
        {{ g.title }} <span>{{ g.sub }}</span>
      </h3>
      <div v-for="k in g.knobs" :key="k.key" class="lab-panel__knob">
        <div class="lab-panel__knob-label">
          {{ k.label }} <code>{{ k.prop }}</code>
        </div>
        <v-chip-group
          v-model="(config as any)[k.key]"
          mandatory
          column
          color="primary"
        >
          <v-chip
            v-for="o in k.options"
            :key="String(o)"
            :value="o"
            :disabled="k.key == 'methods' && o == 'below' && config.fillHeight"
            size="x-small"
            label
            variant="outlined"
          >
            {{ o === true ? "on" : o === false ? "off" : o }}
          </v-chip>
        </v-chip-group>
        <div
          v-if="k.key == 'methods' && config.fillHeight"
          class="lab-panel__hint"
        >
          Fill height leaves no room below the table.
        </div>
      </div>
    </section>

    <section>
      <h3>Usage <span>props that differ from today's defaults</span></h3>
      <pre class="lab-panel__code">{{ usage }}</pre>
      <v-btn
        size="small"
        variant="tonal"
        prepend-icon="fa fa-link"
        block
        @click="copyLink"
      >
        {{ copied ? "Copied" : "Copy link to this combination" }}
      </v-btn>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import {
  config,
  presets,
  hosts,
  activePreset,
  applyPreset,
  panelOpen,
  classic,
} from "./state";

const groups = [
  {
    title: "Look",
    sub: "the refresh",
    knobs: [
      { key: "surface", label: "Surface", prop: "variant", options: ["elevated", "outlined", "tonal", "flat"] },
      { key: "toolbarColor", label: "Toolbar colour", prop: "color", options: ["none", "primary", "tonal"] },
      { key: "headings", label: "Column headings", prop: "header-style", options: ["plain", "tinted", "caps"] },
      { key: "lines", label: "Row lines", prop: "lines", options: ["rows", "grid", "zebra"] },
      { key: "density", label: "Density", prop: "density", options: ["default", "compact"] },
      { key: "rowActions", label: "Row actions", prop: "row-actions", options: ["always", "hover"] },
    ],
  },
  {
    title: "Structure",
    sub: "the flexibility",
    knobs: [
      { key: "title", label: "Title", prop: "title", options: ["toolbar", "page", "none"] },
      { key: "toolbar", label: "Toolbar", prop: "toolbar", options: ["two-row", "one-row"] },
      { key: "filters", label: "Filters", prop: "filters", options: ["menu", "chips", "facets"] },
      { key: "pagination", label: "Pagination", prop: "pagination", options: ["toolbar", "footer", "both"] },
      { key: "frame", label: "Box around table", prop: "frame", options: ["none", "table"] },
      { key: "fillHeight", label: "Fill height", prop: "fill-height", options: [false, true] },
      { key: "methods", label: "Methods", prop: "methods", options: ["below", "menu"] },
    ],
  },
];

const route = useRoute();

const usage = computed(() => {
  const type = (route.params.type as string) || "Person";
  const shared: string[] = [];
  if (config.surface != classic.surface) shared.push(`variant="${config.surface}"`);
  if (config.toolbarColor == "primary") shared.push(`color="primary"`);
  if (config.toolbarColor == "tonal") shared.push(`color="primary"`, `toolbar-variant="tonal"`);
  if (config.title != classic.title) shared.push(`title="${config.title}"`);
  if (config.density != classic.density) shared.push(`density="${config.density}"`);

  const table = [...shared];
  if (config.headings != classic.headings) table.push(`header-style="${config.headings}"`);
  if (config.lines != classic.lines) table.push(`lines="${config.lines}"`);
  if (config.rowActions != classic.rowActions) table.push(`row-actions="${config.rowActions}"`);
  if (config.toolbar != classic.toolbar) table.push(`toolbar="${config.toolbar}"`);
  if (config.filters != classic.filters) table.push(`filters="${config.filters}"`);
  if (config.pagination != classic.pagination) table.push(`pagination="${config.pagination}"`);
  if (config.frame != classic.frame) table.push(`frame="${config.frame}"`);
  if (config.fillHeight) table.push(`fill-height`);
  if (config.methods != classic.methods) table.push(`methods="${config.methods}"`);

  const editor = [...shared];
  if (config.methods != classic.methods) editor.push(`methods="${config.methods}"`);

  const tag = (name: string, props: string[]) =>
    `<${name}\n  type="${type}"` +
    props.map((p) => `\n  ${p}`).join("") +
    "\n/>";

  return (
    tag("c-admin-table-page", table) + "\n\n" + tag("c-admin-editor-page", editor)
  );
});

const copied = ref(false);
function copyLink() {
  const q = new URLSearchParams({ host: config.host });
  for (const k of Object.keys(classic) as (keyof typeof classic)[]) {
    q.set("lab." + k, String(config[k]));
  }
  navigator.clipboard.writeText(
    location.origin + location.pathname + "?" + q.toString(),
  );
  copied.value = true;
  setTimeout(() => (copied.value = false), 1500);
}
</script>

<style lang="scss">
.lab-panel {
  padding: 12px 16px 24px;
  font-size: 13px;

  &__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 4px;
  }
  &__title {
    font-size: 16px;
    font-weight: 600;
  }
  &__sub,
  &__hint {
    color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
    font-size: 12px;
  }

  section {
    padding: 12px 0;
    border-top: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
    &:first-of-type {
      border-top: none;
    }
  }

  h3 {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 4px;
    span {
      font-weight: 400;
      text-transform: none;
      letter-spacing: 0;
      color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
    }
  }

  &__knob {
    margin-top: 6px;
  }
  &__knob-label {
    font-weight: 500;
    code {
      font-size: 11px;
      padding: 0 4px;
      border-radius: 3px;
      background: rgba(var(--v-theme-on-surface), 0.06);
      color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
    }
  }
  .v-chip-group {
    padding: 2px 0;
  }

  &__code {
    font: 12px/1.5 "Roboto Mono", monospace;
    padding: 8px 10px;
    margin-bottom: 8px;
    border-radius: 6px;
    background: rgba(var(--v-theme-on-surface), 0.05);
    white-space: pre;
    overflow-x: auto;
  }
}
</style>
