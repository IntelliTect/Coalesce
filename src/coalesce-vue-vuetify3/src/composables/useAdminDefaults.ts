import { useDefaults } from "vuetify";

export type AdminVariant = "elevated" | "outlined" | "tonal" | "flat";
export type AdminToolbarVariant = "flat" | "tonal";
export type AdminDensity = "default" | "compact";
export type AdminTitlePlacement = "toolbar" | "page" | "none";
export type AdminMethods = "below" | "menu";
export type AdminHeaderStyle = "plain" | "tinted" | "caps";
export type AdminLines = "rows" | "grid" | "zebra";
export type AdminRowActions = "always" | "hover";
export type AdminFilters = "menu" | "chips" | "facets";
export type AdminPagination = "toolbar" | "footer" | "both";
export type AdminFrame = "none" | "table";
export type AdminTableToolbarLayout = "one-row" | "two-row" | string[][];

/** The values each shared admin prop accepts. */
const allowed: Record<string, readonly unknown[]> = {
  variant: ["elevated", "outlined", "tonal", "flat"],
  toolbarVariant: ["flat", "tonal"],
  density: ["default", "compact"],
  titlePlacement: ["toolbar", "page", "none"],
  methods: ["below", "menu"],
  headerStyle: ["plain", "tinted", "caps"],
  lines: ["rows", "grid", "zebra"],
  rowActions: ["always", "hover"],
  filters: ["menu", "chips", "facets"],
  pagination: ["toolbar", "footer", "both"],
  frame: ["none", "table"],
};

/**
 * Applies app-wide defaults from Vuetify's `defaults` option (or a `v-defaults-provider`)
 * to an admin component's props, keyed by the component's PascalCase name.
 */
export function useAdminDefaults<T extends Record<string, any>>(
  props: T,
  name: string,
): T {
  const merged = useDefaults(props, name);
  return new Proxy(merged, {
    get(target, key, receiver) {
      const value = Reflect.get(target, key, receiver);
      // Vuetify's `global` defaults (e.g. `density: "comfortable"`) also reach these props.
      // Values the admin components don't understand fall back to the component's own.
      const values = typeof key == "string" ? allowed[key] : undefined;
      if (values && !values.includes(value)) {
        return Reflect.get(props, key);
      }
      return value;
    },
  });
}

const cssColor =
  /^(#|rgba?\(|hsla?\(|hwb\(|lab\(|lch\(|oklab\(|oklch\(|color\(|var\()/i;

/** The props and classes that give an admin toolbar its color. */
export function adminToolbarColor(
  color: string | null | undefined,
  variant: AdminToolbarVariant,
) {
  if (!color) {
    return { color: undefined, class: "c-admin-toolbar--plain", style: {} };
  }
  if (variant == "tonal") {
    return {
      color: undefined,
      class: "c-admin-toolbar--tonal",
      style: {
        "--c-admin-toolbar-color": cssColor.test(color)
          ? color
          : `rgb(var(--v-theme-${color}))`,
      },
    };
  }
  return { color, class: "c-admin-toolbar--solid", style: {} };
}

/** The props and classes that give an admin card its surface. */
export function adminSurface(variant: AdminVariant) {
  return {
    variant: variant == "elevated" ? ("elevated" as const) : ("flat" as const),
    class: ["c-admin-surface", "c-admin-surface--" + variant],
  };
}
