import { computed, reactive, ref, watch } from "vue";

export type Host = "playground" | "cards" | "sidebar" | "bare" | "tab";

export interface LabConfig {
  host: Host;

  // Look
  surface: "elevated" | "outlined" | "tonal" | "flat";
  toolbarColor: "none" | "primary" | "tonal";
  headings: "plain" | "tinted" | "caps";
  lines: "rows" | "grid" | "zebra";
  density: "default" | "compact";
  rowActions: "always" | "hover";

  // Structure
  title: "toolbar" | "page" | "none";
  toolbar: "two-row" | "one-row";
  filters: "menu" | "chips" | "facets";
  pagination: "toolbar" | "footer" | "both";
  frame: "none" | "table";
  fillHeight: boolean;
  methods: "below" | "menu";
}

type Style = Omit<LabConfig, "host">;

export const classic: Style = {
  surface: "elevated",
  toolbarColor: "primary",
  headings: "plain",
  lines: "rows",
  density: "default",
  rowActions: "always",
  title: "toolbar",
  toolbar: "two-row",
  filters: "menu",
  pagination: "both",
  frame: "none",
  fillHeight: false,
  methods: "below",
};

export const presets: {
  key: string;
  title: string;
  like: string;
  style: Style;
}[] = [
  {
    key: "classic",
    title: "Classic",
    like: "The 6.x look, through props",
    style: classic,
  },
  {
    key: "refresh",
    title: "Refresh",
    like: "The 7.0 defaults",
    style: {
      ...classic,
      surface: "outlined",
      toolbarColor: "primary",
      headings: "tinted",
      toolbar: "one-row",
      filters: "chips",
      pagination: "footer",
    },
  },
  {
    key: "datatable",
    title: "Data table",
    like: "shadcn/ui and TanStack data tables",
    style: {
      ...classic,
      surface: "flat",
      toolbarColor: "none",
      rowActions: "hover",
      title: "page",
      toolbar: "one-row",
      filters: "facets",
      pagination: "footer",
      frame: "table",
      methods: "menu",
    },
  },
  {
    key: "quiet",
    title: "Quiet",
    like: "Stripe and Linear dashboards",
    style: {
      ...classic,
      surface: "flat",
      toolbarColor: "none",
      headings: "caps",
      density: "compact",
      rowActions: "hover",
      title: "page",
      toolbar: "one-row",
      filters: "facets",
      pagination: "footer",
      methods: "menu",
    },
  },
  {
    key: "grid",
    title: "Grid",
    like: "Airtable and AG Grid",
    style: {
      ...classic,
      surface: "outlined",
      toolbarColor: "tonal",
      headings: "tinted",
      lines: "grid",
      density: "compact",
      toolbar: "one-row",
      filters: "chips",
      pagination: "footer",
      fillHeight: true,
      methods: "menu",
    },
  },
  {
    key: "tonal",
    title: "Tonal",
    like: "Material 3 surfaces",
    style: {
      ...classic,
      surface: "tonal",
      toolbarColor: "none",
      title: "page",
      toolbar: "one-row",
      filters: "chips",
      pagination: "footer",
      frame: "table",
    },
  },
];

export const hosts: { key: Host; title: string; like: string }[] = [
  { key: "playground", title: "Playground", like: "This app as it is" },
  { key: "cards", title: "Cards", like: "Tinted background, everything is a card" },
  { key: "sidebar", title: "Sidebar", like: "Side nav, full-bleed content" },
  { key: "bare", title: "Bare", like: "Plain page, centred column, no cards" },
  { key: "tab", title: "Tab", like: "A tab inside another record's page" },
];

const stored = JSON.parse(localStorage.getItem("admin-lab") ?? "null");
export const config = reactive<LabConfig>({
  host: "playground",
  ...classic,
  ...stored,
});

// ?preset=, ?host= and ?lab.<knob>= override the stored config, so a link reproduces a combination.
const query = new URLSearchParams(location.search);
const presetFromQuery = presets.find((p) => p.key == query.get("preset"));
if (presetFromQuery) Object.assign(config, presetFromQuery.style);
if (query.get("host")) config.host = query.get("host") as Host;
for (const [k, v] of query) {
  if (!k.startsWith("lab.")) continue;
  const key = k.slice(4) as keyof LabConfig;
  (config as any)[key] =
    v == "true" ? true : v == "false" ? false : /^\d+$/.test(v) ? +v : v;
}

watch(config, (v) => localStorage.setItem("admin-lab", JSON.stringify(v)), {
  deep: true,
});

// A filled-height page has no room for methods below the table.
watch(
  () => config.fillHeight,
  (fill) => {
    if (fill) config.methods = "menu";
  },
  { immediate: true },
);

export function applyPreset(key: string) {
  Object.assign(config, presets.find((p) => p.key == key)!.style);
}

function sameStyle(a: Style, b: Style) {
  return (Object.keys(classic) as (keyof Style)[]).every((k) => a[k] == b[k]);
}

export const activePreset = computed(() =>
  presets.find((p) => sameStyle(p.style, config)),
);

/** The page components' props for the current config. */
export const pageProps = computed(() => ({
  variant: config.surface,
  color: config.toolbarColor == "none" ? "" : "primary",
  toolbarVariant: config.toolbarColor == "tonal" ? "tonal" : "flat",
  density: config.density,
  titlePlacement: config.title,
  methods: config.methods,
}));

/** c-admin-table-page's props for the current config. */
export const tablePageProps = computed(() => ({
  ...pageProps.value,
  headerStyle: config.headings,
  lines: config.lines,
  rowActions: config.rowActions,
  toolbarLayout: config.toolbar,
  filters: config.filters,
  pagination: config.pagination,
  frame: config.frame,
  fillHeight: config.fillHeight,
}));

export const panelOpen = ref(query.get("panel") != "false");

/** Hides the playground's floating chat, for screenshots. */
export const hideChat = query.get("chat") == "false";

// ?motion=false turns transitions off, for screenshots: headless captures otherwise catch fades midway.
if (query.get("motion") == "false") {
  const style = document.createElement("style");
  style.textContent =
    "*, *::before, *::after { transition: none !important; animation: none !important; }";
  document.head.appendChild(style);
}
