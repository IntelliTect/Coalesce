import { computed, reactive, ref, watch } from "vue";

export type Host = "playground" | "cards" | "sidebar" | "bare" | "tab";

/** The admin page props the lab controls, under their real names. */
export interface LabProps {
  variant: "elevated" | "outlined" | "tonal" | "flat";
  color: "" | "primary";
  density: "default" | "compact";
  titlePlacement: "toolbar" | "page" | "none";
  toolbarLayout: "two-row" | "one-row";
  filters: "menu" | "chips" | "facets";
  pagination: "toolbar" | "footer" | "both";
  fillHeight: boolean;
  methods: "below" | "menu";
}

export interface LabConfig extends LabProps {
  host: Host;
}

/** c-admin-table-page's own defaults. */
export const defaults: LabProps = {
  variant: "outlined",
  color: "primary",
  density: "default",
  titlePlacement: "toolbar",
  toolbarLayout: "one-row",
  filters: "chips",
  pagination: "footer",
  fillHeight: false,
  methods: "below",
};

const propNames = Object.keys(defaults) as (keyof LabProps)[];

const classic: LabProps = {
  ...defaults,
  variant: "elevated",
  toolbarLayout: "two-row",
  filters: "menu",
  pagination: "both",
};

export const presets: {
  key: string;
  title: string;
  like: string;
  style: LabProps;
}[] = [
  {
    key: "classic",
    title: "Classic",
    like: "Close to the 6.x look",
    style: classic,
  },
  {
    key: "refresh",
    title: "Refresh",
    like: "The 7.0 defaults",
    style: defaults,
  },
  {
    key: "datatable",
    title: "Data table",
    like: "shadcn/ui and TanStack data tables",
    style: {
      ...defaults,
      variant: "flat",
      color: "",
      titlePlacement: "page",
      filters: "facets",
      methods: "menu",
    },
  },
  {
    key: "quiet",
    title: "Quiet",
    like: "Stripe and Linear dashboards",
    style: {
      ...defaults,
      variant: "flat",
      color: "",
      density: "compact",
      titlePlacement: "page",
      filters: "facets",
      methods: "menu",
    },
  },
  {
    key: "grid",
    title: "Grid",
    like: "Airtable and AG Grid",
    style: {
      ...defaults,
      density: "compact",
      fillHeight: true,
      methods: "menu",
    },
  },
  {
    key: "tonal",
    title: "Tonal",
    like: "Material 3 surfaces",
    style: {
      ...defaults,
      variant: "tonal",
      titlePlacement: "page",
    },
  },
];

export const hosts: { key: Host; title: string; like: string }[] = [
  { key: "playground", title: "Playground", like: "This app as it is" },
  {
    key: "cards",
    title: "Cards",
    like: "Tinted background, everything is a card",
  },
  { key: "sidebar", title: "Sidebar", like: "Side nav, full-bleed content" },
  { key: "bare", title: "Bare", like: "Plain page, centred column, no cards" },
  { key: "tab", title: "Tab", like: "A tab inside another record's page" },
];

const stored = JSON.parse(localStorage.getItem("admin-lab-props") ?? "{}");
export const config = reactive<LabConfig>({
  host: stored.host ?? "playground",
  ...defaults,
  ...Object.fromEntries(
    propNames.filter((k) => k in stored).map((k) => [k, stored[k]]),
  ),
});

// ?preset=, ?host= and ?lab.<knob>= override the stored config, so a link reproduces a combination.
const query = new URLSearchParams(location.search);
const presetFromQuery = presets.find((p) => p.key == query.get("preset"));
if (presetFromQuery) Object.assign(config, presetFromQuery.style);
if (query.get("host")) config.host = query.get("host") as Host;
for (const [k, v] of query) {
  if (!k.startsWith("lab.")) continue;
  const key = k.slice(4) as keyof LabProps;
  if (!propNames.includes(key)) continue;
  (config as any)[key] =
    v == "true" ? true : v == "false" ? false : /^\d+$/.test(v) ? +v : v;
}

watch(
  config,
  (v) => localStorage.setItem("admin-lab-props", JSON.stringify(v)),
  {
    deep: true,
  },
);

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

function sameStyle(a: LabProps, b: LabProps) {
  return propNames.every((k) => a[k] == b[k]);
}

export const activePreset = computed(() =>
  presets.find((p) => sameStyle(p.style, config)),
);

/** The props from the config that differ from the defaults, as they'd be written in a template. */
export function changedProps(names: (keyof LabProps)[]) {
  return names
    .filter((k) => config[k] != defaults[k])
    .map((k) => {
      const attr = k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
      return config[k] === true ? attr : `${attr}="${config[k]}"`;
    });
}

const pick = <K extends keyof LabProps>(names: K[]) =>
  computed(
    () =>
      Object.fromEntries(names.map((k) => [k, config[k]])) as unknown as Pick<
        LabProps,
        K
      >,
  );

export const editorPageNames: (keyof LabProps)[] = [
  "variant",
  "color",
  "density",
  "titlePlacement",
  "methods",
];
export const auditPageNames: (keyof LabProps)[] = [
  "variant",
  "color",
  "density",
  "titlePlacement",
  "fillHeight",
];

export const tablePageProps = pick(propNames);
export const editorPageProps = pick(editorPageNames);
export const auditPageProps = pick(auditPageNames);
export { propNames };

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
