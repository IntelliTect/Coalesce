import type { ListViewModel, Property } from "coalesce-vue";
import type { FilterInfo } from "./use-list-filters";

export type FilterKind =
  | "select"
  | "text"
  | "boolean"
  | "enum"
  | "enum-all"
  | "number"
  | "values"
  | "time"
  | "date";

/** A filter's value as it's sent to the server: `"null"` filters for empty values, and `null` is no filter. */
export function getFilterValue(list: ListViewModel, key: string) {
  const v = list.$params.filter?.[key];
  return v === undefined ? null : v === null ? "null" : String(v);
}

export function setFilterValue(
  list: ListViewModel,
  key: string,
  value: string | null,
) {
  const filter = (list.$params.filter ??= {});
  if (value == null || value === "") delete filter[key];
  else filter[key] = value;
}

/** The property's own metadata. use-list-filters widens some types for its inputs. */
export function filterProp(list: ListViewModel, key: string) {
  return list.$metadata.props[key] as Property | undefined;
}

/** Which editor a filter gets, and how its chip reads. */
export function filterKind(list: ListViewModel, f: FilterInfo): FilterKind {
  if (f.selectFor) return "select";
  const m = filterProp(list, f.key);
  if (!m) return "text";
  if (m.type == "collection") {
    // The server matches a collection only when it has every value.
    return m.itemType.type == "enum" ? "enum-all" : "values";
  }
  if (m.type == "boolean") return "boolean";
  if (m.type == "enum") return "enum";
  if (m.type == "number") return "number";
  if (m.type == "date") return m.dateKind == "time" ? "time" : "date";
  return "text";
}
