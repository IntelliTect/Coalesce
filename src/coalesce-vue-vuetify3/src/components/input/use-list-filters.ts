import { computed, nextTick, reactive, Ref } from "vue";
import {
  getDateKind,
  isDateOrTimeValue,
  isTemporalType,
  mapToDto,
  ModelReferenceNavigationProperty,
  parseValue,
  type ListViewModel,
  type ModelType,
  type Property,
} from "coalesce-vue";

export interface FilterInfo {
  key: string;
  selectFor: ModelType | ModelReferenceNavigationProperty | null;
  selectForMultiple: boolean;
  displayName: string;
  isDefined: boolean;
  isActive: boolean;
  isNull: boolean;
  value?: any;
  propMeta?: Property;
  remove(): void;
}

const filterTypes = ["string", "number", "boolean", "enum", "date"];
const isFilterType = (type: string) =>
  filterTypes.includes(type) || isTemporalType(type);

export function useListFilters(list: Ref<ListViewModel | undefined | null>) {
  // Compute filters
  const filters = computed((): FilterInfo[] => {
    if (!list.value) return [];

    const listValue = list.value;
    const filter = listValue.$params.filter ?? {};
    const meta: ModelType = listValue.$metadata;

    // Start with the set of valid filter properties
    const filterNames = (Object.values(meta.props) as Property[])
      .filter(
        (p) =>
          !p.noFilter &&
          (isFilterType(p.type) ||
            (p.type == "collection" && isFilterType(p.itemType.type))),
      )
      .map((p) => p.name);

    // Add in any actually existing filters that aren't represented by a prop.
    // This is unlikely, but someone can write a custom datasource that can look for any filter prop.
    for (const key in filter) {
      if (!filterNames.includes(key)) filterNames.push(key);
    }

    return filterNames
      .map((key) => {
        const value = filter[key];
        let propMeta = meta.props[key] ?? null;

        if (propMeta) {
          if (
            propMeta?.role == "value" &&
            (propMeta?.type == "enum" || propMeta?.type == "number")
          ) {
            // single enums and numbers accept CSV collections
            propMeta = {
              ...propMeta,
              type: "collection",
              itemType: propMeta,
            } as any;
          } else if (
            (propMeta?.type == "date" || isTemporalType(propMeta?.type)) &&
            propMeta.role == "value"
          ) {
            // We don't use dates as datepickers at the moment
            // because date filter behavior uses complex filtering that allows
            // a time to either be included or excluded, which can't be done with a picker.
            propMeta = {
              ...propMeta,
              type: "string",
            } as any;
          }
          propMeta = {
            ...propMeta,
            rules: undefined,
            // If createOnly is true, it changes input to only accept when the field blurs
            createOnly: false,
          } as any;
        }

        const selectFor = !propMeta
          ? null
          : propMeta.role == "primaryKey"
            ? meta
            : propMeta.role == "referenceNavigation"
              ? propMeta
              : propMeta.role == "foreignKey"
                ? (propMeta.navigationProp ?? propMeta.principalType)
                : null;

        const selectForMultiple =
          !!selectFor &&
          // Multiple disabled in string keys for now because commas are ambiguous.
          // Is this restriction not useful since real world keys are unlikely to contain commas?
          propMeta.type != "string" &&
          // For dates, only System.DateOnly supports CSV on the backend.
          // This check isn't perfect because of DateKindAttribute, but its close enough.
          !(propMeta.type == "date" && propMeta.dateKind != "date") &&
          !(isTemporalType(propMeta.type) && propMeta.type != "plainDate");

        return {
          key,
          selectFor,
          selectForMultiple,
          get value() {
            if (propMeta) {
              if (selectForMultiple && typeof value == "string") {
                return value
                  .split(",")
                  .filter((x) => x)
                  .map((v) => parseValue(v, propMeta));
              }
              return parseValue(value, propMeta) as any;
            }
            return filter[key];
          },
          set value(value) {
            if (selectFor && value) {
              // If this is a key-like value, it could be a date, which requires correct mapping.
              if (Array.isArray(value)) {
                value = value.map((v) => mapToDto(v, propMeta));
              } else {
                value = mapToDto(value, propMeta);
              }
            }

            if (Array.isArray(value)) {
              value = value.join(",");
            }

            (listValue.$params.filter ??= {})[key] = value;
          },
          propMeta,
          isNull: value === null || value === "null",
          isDefined: key in filter,
          // Both undefined and emptystring are considered by Coalesce to be "not filtered".
          // `null` as a value is a filter that checks that the value is `null`.
          isActive: value !== "" && value !== undefined,
          displayName:
            (propMeta?.role == "foreignKey"
              ? propMeta.navigationProp?.displayName
              : undefined) ??
            propMeta?.displayName ??
            key,

          remove() {
            delete listValue.$params.filter![key];
          },
        } as FilterInfo;
      })
      .sort((a, b) => a.displayName.localeCompare(b.displayName));
  });

  const activeFilters = computed(() =>
    filters.value.filter((info) => info.isActive),
  );
  const activeCount = computed(() => activeFilters.value.length);

  function getFilterInfo(prop: Property | string): FilterInfo | undefined {
    if (typeof prop == "object") {
      if (prop.role == "referenceNavigation") {
        prop = prop.foreignKey;
      }
      prop = prop.name;
    }
    return filters.value.find((f) => f.key === prop);
  }

  return {
    filters,
    activeFilters,
    activeCount,
    getFilterInfo,
  };
}

interface FilterBarState {
  /** A filter picked to add, shown as a chip until its editor closes, even before it has a value. */
  pendingKey: string | null;
  /** The filter whose editor is open. */
  openKey: string | null;
}

const states = new WeakMap<ListViewModel, FilterBarState>();

/** State shared by a list's filter chips and its Filter button, which can sit apart, e.g. in a toolbar. */
export function useFilterBarState(list: ListViewModel) {
  let state = states.get(list);
  if (!state) {
    state = reactive({ pendingKey: null, openKey: null });
    states.set(list, state);
  }
  return state;
}

/** Opens a filter's editor, adding its chip if the filter bar doesn't show one. */
export async function openFilter(list: ListViewModel, key: string) {
  const state = useFilterBarState(list);
  state.pendingKey = key;
  // The chip has to render before its editor can open.
  await nextTick();
  state.openKey = key;
}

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
  if (isDateOrTimeValue(m)) {
    return getDateKind(m) == "time" ? "time" : "date";
  }
  return "text";
}
