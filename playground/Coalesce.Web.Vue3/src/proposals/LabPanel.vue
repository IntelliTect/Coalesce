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
      <div v-for="k in g.knobs" :key="k.prop" class="lab-panel__knob">
        <div class="lab-panel__knob-label">
          {{ k.label }} <code>{{ attrName(k.prop) }}</code>
        </div>
        <v-chip-group
          v-model="(config as any)[k.prop]"
          mandatory
          column
          color="primary"
        >
          <v-chip
            v-for="o in k.options"
            :key="String(o)"
            :value="o"
            :disabled="k.prop == 'methods' && o == 'below' && config.fillHeight"
            size="x-small"
            label
            variant="outlined"
          >
            {{ o === true ? "on" : o === false ? "off" : o === "" ? '""' : o }}
          </v-chip>
        </v-chip-group>
        <div
          v-if="k.prop == 'methods' && config.fillHeight"
          class="lab-panel__hint"
        >
          Fill height leaves no room below the table.
        </div>
      </div>
    </section>

    <section>
      <h3>Usage <span>props that differ from the defaults</span></h3>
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
  changedProps,
  propNames,
  editorPageNames,
  type LabProps,
} from "./state";

const attrName = (prop: string) =>
  prop.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

const groups: {
  title: string;
  sub: string;
  knobs: { prop: keyof LabProps; label: string; options: any[] }[];
}[] = [
  {
    title: "Look",
    sub: "the refresh",
    knobs: [
      {
        prop: "variant",
        label: "Surface",
        options: ["elevated", "outlined", "tonal", "flat"],
      },
      { prop: "color", label: "Color", options: ["", "primary"] },
      { prop: "density", label: "Density", options: ["default", "compact"] },
    ],
  },
  {
    title: "Structure",
    sub: "the flexibility",
    knobs: [
      {
        prop: "titlePlacement",
        label: "Title",
        options: ["toolbar", "page", "none"],
      },
      {
        prop: "toolbarLayout",
        label: "Toolbar layout",
        options: ["two-row", "one-row"],
      },
      {
        prop: "filters",
        label: "Filters",
        options: ["menu", "chips", "facets"],
      },
      {
        prop: "pagination",
        label: "Pagination",
        options: ["toolbar", "footer", "both"],
      },
      { prop: "fillHeight", label: "Fill height", options: [false, true] },
      { prop: "methods", label: "Methods", options: ["below", "menu"] },
    ],
  },
];

const route = useRoute();

const usage = computed(() => {
  const type = (route.params.type as string) || "Person";
  const tag = (name: string, props: string[]) =>
    `<${name}\n  type="${type}"` +
    props.map((p) => `\n  ${p}`).join("") +
    "\n/>";

  return (
    tag("c-admin-table-page", changedProps(propNames)) +
    "\n\n" +
    tag("c-admin-editor-page", changedProps(editorPageNames))
  );
});

const copied = ref(false);
function copyLink() {
  const q = new URLSearchParams({ host: config.host });
  for (const k of propNames) {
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
    font:
      12px/1.5 "Roboto Mono",
      monospace;
    padding: 8px 10px;
    margin-bottom: 8px;
    border-radius: 6px;
    background: rgba(var(--v-theme-on-surface), 0.05);
    white-space: pre;
    overflow-x: auto;
  }
}
</style>
