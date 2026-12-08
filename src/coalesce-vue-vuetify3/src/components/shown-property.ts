import type { Property } from "coalesce-vue";

/** The property admin tables, filters and method results show for `prop`: a foreign key's navigation property, or `prop` itself. */
export function shownProperty(prop: Property): Property {
  return prop.role == "foreignKey" && prop.navigationProp
    ? prop.navigationProp
    : prop;
}

/** A foreign key that's shown as its navigation property instead. */
export function isShownAsNavigation(prop: Property) {
  return shownProperty(prop) !== prop;
}
