import { useDefaults } from "vuetify";

export type AdminVariant = "elevated" | "outlined" | "tonal" | "flat";
export type AdminDensity = "default" | "compact";
export type AdminTitlePlacement = "toolbar" | "page" | "none";
export type AdminMethods = "panels" | "menu";
export type AdminPagination = "toolbar" | "footer" | "both";
export type AdminTableToolbarLayout = "one-row" | "two-row" | string[][];

/** The values each shared admin prop accepts. */
const allowed: Record<string, readonly unknown[]> = {
  variant: ["elevated", "outlined", "tonal", "flat"],
  density: ["default", "compact"],
  titlePlacement: ["toolbar", "page", "none"],
  methods: ["panels", "menu"],
  pagination: ["toolbar", "footer", "both"],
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

/** The props and classes that give an admin toolbar its color. */
export function adminToolbarColor(color: string | null | undefined) {
  if (!color) {
    return { color: undefined, class: "c-admin-toolbar--plain", style: {} };
  }
  return { color, class: "c-admin-toolbar--solid", style: {} };
}

/** Where a table's methods go. A filled-height table has no room for them below it. */
export function adminTableMethods(methods: AdminMethods, fillHeight: boolean) {
  return fillHeight ? "menu" : methods;
}

/** The props and classes that give an admin card its surface. */
export function adminSurface(variant: AdminVariant) {
  return {
    variant: variant == "elevated" ? ("elevated" as const) : ("flat" as const),
    class: ["c-admin-surface", "c-admin-surface--" + variant],
  };
}
