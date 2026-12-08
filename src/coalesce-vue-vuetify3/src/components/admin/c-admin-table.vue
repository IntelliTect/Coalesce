<template>
  <v-card
    class="c-admin-table"
    :class="[
      'type-' + metadata.name,
      surface.class,
      { 'c-admin-table--fill': props.fillHeight },
    ]"
    :variant="surface.variant"
  >
    <c-admin-table-toolbar
      v-model:editable="toolbarEditable"
      :list="viewModel"
      :page-sizes="pageSizes"
      :color="props.color"
      :density="props.density"
      :layout="props.toolbarLayout"
      :pagination="props.pagination"
      :title-placement="props.titlePlacement"
      :methods="effectiveMethods"
      :selected-columns="effectiveColumns"
      @update:selected-columns="onColumnsUpdated"
      @add-row="addItem"
    >
      <template v-for="name in forwardedSlots" :key="name" #[name]="slotProps">
        <slot :name="name" v-bind="slotProps" />
      </template>
    </c-admin-table-toolbar>

    <div
      v-if="metadata.description && props.titlePlacement == 'toolbar'"
      class="c-admin-page--description"
    >
      <slot name="description" :metadata="metadata">
        <i class="fa fa-info-circle"></i>
        {{ metadata.displayName }}: {{ metadata.description }}
      </slot>
    </div>

    <c-list-filter-chips
      class="c-admin-table--chips"
      :list="viewModel"
      :add-button="false"
    />

    <v-card-text class="c-admin-table--body">
      <c-table
        admin
        class="c-admin-table--grid"
        :editable="editable"
        :list="viewModel"
        :fill-height="props.fillHeight"
        :table-props="
          props.density == 'compact' ? { density: 'compact' } : undefined
        "
        :props="effectiveColumns"
        :extra-headers="[{ header: 'Actions', isFixed: true }]"
        :loaders="{
          '': list.$modelOnlyMode
            ? []
            : [
                ...viewModel.$items.map((i) => i.$delete),
                ...(!editable
                  ? []
                  : viewModel.$items.flatMap((i) => [i.$save, i.$bulkSave])),
              ],
        }"
        @contextmenu:header="openHeaderMenu"
        @click:item="
          (item) =>
            $router.push(
              getItemRoute(item) ??
                (() => {
                  throw new Error('Unable to get admin route for item');
                })(),
            )
        "
      >
        <template #header-append="{ header }">
          <v-menu
            v-if="header.prop"
            :model-value="headerMenu == header.prop"
            location="bottom end"
            @update:model-value="
              (open: boolean) => (headerMenu = open ? header.prop! : null)
            "
          >
            <template #activator="{ props: menuProps }">
              <v-btn
                v-bind="menuProps"
                class="c-admin-table--header-menu"
                icon="fa fa-ellipsis-vertical"
                size="x-small"
                variant="text"
                density="comfortable"
                :aria-label="`${header.text} options`"
                @click.stop
              />
            </template>
            <v-list density="compact" class="c-admin-table--header-menu-list">
              <template v-if="header.sortable">
                <v-list-item
                  title="Sort ascending"
                  prepend-icon="fa fa-arrow-up"
                  @click="sort(header.prop!, false)"
                />
                <v-list-item
                  title="Sort descending"
                  prepend-icon="fa fa-arrow-down"
                  @click="sort(header.prop!, true)"
                />
                <v-list-item
                  v-if="isSorted(header.prop!)"
                  title="Clear sort"
                  prepend-icon="fa fa-xmark"
                  @click="clearSort"
                />
                <v-divider />
              </template>
              <v-list-item
                v-if="columnFilter(header.prop!)"
                title="Filter…"
                prepend-icon="fa fa-filter"
                @click="filterColumn(header.prop!)"
              />
              <v-list-item
                v-if="effectiveColumns.length > 1 && !$vuetify.display.xs"
                title="Hide column"
                prepend-icon="fa fa-eye-slash"
                @click="hideColumn(header.prop!)"
              />
            </v-list>
          </v-menu>
        </template>

        <template #item-append="{ item, isHorizontalScrollbarVisible }">
          <td
            width="1%"
            :class="{ ['fixed-column-right']: isHorizontalScrollbarVisible }"
            class="c-admin-table--actions"
          >
            <div class="d-flex flex-nowrap text-no-wrap ga-1" no-gutters>
              <slot
                name="row-actions"
                :model="item"
                :list="viewModel"
                :editable="editable"
              >
                <component
                  :is="tableRowActionsExtension"
                  v-if="tableRowActionsExtension"
                  :model="item"
                  :list="viewModel"
                  :editable="editable"
                />
              </slot>

              <v-btn
                v-if="editable && !effectiveAutoSave"
                title="Save"
                color="success"
                :variant="item.$bulkSavePreview().isDirty ? 'elevated' : 'text'"
                :loading="item.$bulkSave.isLoading"
                icon
                @click="item.$bulkSave()"
              >
                <!-- Using an <i> directly is more performant than v-icon. -->
                <i aria-hidden="true" class="v-icon notranslate fa fa-save"></i>
              </v-btn>

              <v-btn
                :title="canEdit || hasInstanceMethods ? 'Edit' : 'View'"
                variant="text"
                icon
                :to="getItemRoute(item)"
              >
                <i
                  aria-hidden="true"
                  class="v-icon notranslate fa"
                  :class="
                    canEdit || hasInstanceMethods ? 'fa-edit' : 'fa-ellipsis-h'
                  "
                ></i>
              </v-btn>

              <v-btn
                v-if="canDelete"
                title="Delete"
                variant="text"
                icon
                :loading="item.$delete.isLoading"
                @click="deleteItemWithConfirmation(item)"
              >
                <i
                  aria-hidden="true"
                  class="v-icon notranslate fa fa-trash-alt"
                ></i>
              </v-btn>
            </div>
          </td>
        </template>
      </c-table>
    </v-card-text>

    <c-list-pagination
      v-if="props.pagination != 'toolbar'"
      :list="list"
      :page-sizes="pageSizes"
      class="c-admin-table--footer"
    ></c-list-pagination>
  </v-card>
</template>

<script setup lang="ts">
import {
  ListViewModel,
  ViewModel,
  useBindListParametersToQueryString,
  ModelType,
  HiddenAreas,
  useBindToQueryString,
} from "coalesce-vue";

import {
  computed,
  customRef,
  nextTick,
  ref,
  toRef,
  watch,
  getCurrentInstance,
  onMounted,
  useSlots,
} from "vue";
import { useRoute } from "vue-router";
import { useAdminTable } from "./useAdminTable";
import { useAdminExtensions } from "../../composables/useAdminExtensions";
import { copyParamsToNewViewModel } from "./util";
import {
  adminSurface,
  useAdminDefaults,
  type AdminDensity,
  type AdminMethods,
  type AdminPagination,
  type AdminTableToolbarLayout,
  type AdminTitlePlacement,
  type AdminVariant,
} from "../../composables/useAdminDefaults";

import type { TableHeader } from "../display/c-table-header";
import { useListFilters } from "../input/use-list-filters";
import { useFilterBarState } from "../input/use-filter-bar";

defineOptions({
  name: "c-admin-table",
});

const rawProps = withDefaults(
  defineProps<{
    list: ListViewModel;
    pageSizes?: number[];
    color?: string;
    queryBind?: boolean;
    autoSave?: "auto" | boolean;
    columns?: string[];
    columnSelectionKey?: string;

    /** The card's surface. */
    variant?: AdminVariant;
    density?: AdminDensity;
    /** `none` leaves the model name out of the toolbar. `page` also leaves out the parts a page header shows. */
    titlePlacement?: AdminTitlePlacement;
    /** Which controls the toolbar shows, in which order: a named layout, or rows of part names. */
    toolbarLayout?: AdminTableToolbarLayout;
    /** Where page controls appear. */
    pagination?: AdminPagination;
    /** Fill the height given by the parent, scrolling the rows inside with the column headings pinned. */
    fillHeight?: boolean;
    /** `menu` puts an Actions menu for the list's static methods in the toolbar. */
    methods?: AdminMethods;
  }>(),
  {
    autoSave: "auto",
    color: "primary",
    variant: "outlined",
    density: "default",
    titlePlacement: "toolbar",
    toolbarLayout: "one-row",
    pagination: "footer",
    fillHeight: false,
    methods: "below",
  },
);
const props = useAdminDefaults(rawProps, "CAdminTable");

const route = useRoute();
const instance = getCurrentInstance()!;
const { metadata, canEdit, canDelete, hasInstanceMethods, getItemRoute } =
  useAdminTable(toRef(rawProps, "list"));
const { resolve } = useAdminExtensions();

const editable = defineModel<boolean>("editable", { default: false });

// The toolbar's edit toggle only appears when the type can be edited.
const toolbarEditable = computed({
  get: () => (canEdit.value ? editable.value : null),
  set: (v) => (editable.value = !!v),
});

const surface = computed(() => adminSurface(props.variant));

// A filled-height table has no room for methods below it.
const effectiveMethods = computed(() =>
  props.fillHeight ? "menu" : props.methods,
);

const slots = useSlots();
const forwardedSlots = computed(
  () =>
    Object.keys(slots).filter(
      (name) => name == "toolbar-actions" || name.startsWith("part-"),
    ) as any[],
);

// ---- Column heading menus

const headerMenu = ref<string | null>(null);
const { getFilterInfo } = useListFilters(computed(() => viewModel.value));

function openHeaderMenu(event: MouseEvent, header: TableHeader) {
  if (!header.prop) return;
  event.preventDefault();
  headerMenu.value = header.prop;
}

function sort(prop: string, descending: boolean) {
  const params = viewModel.value.$params;
  // Clear the other direction first, so the two never name the field at the same time.
  if (descending) {
    params.orderBy = null;
    params.orderByDescending = prop;
  } else {
    params.orderByDescending = null;
    params.orderBy = prop;
  }
}
function isSorted(prop: string) {
  const params = viewModel.value.$params;
  return params.orderBy == prop || params.orderByDescending == prop;
}
function clearSort() {
  viewModel.value.$params.orderBy = null;
  viewModel.value.$params.orderByDescending = null;
}

function columnFilter(prop: string) {
  const meta = metadata.value.props[prop];
  return meta ? getFilterInfo(meta) : undefined;
}
async function filterColumn(prop: string) {
  const filter = columnFilter(prop);
  if (!filter) return;
  // Opens the column's chip in the filter bar, adding it if it isn't there.
  const bar = useFilterBarState(viewModel.value);
  bar.pendingKey = filter.key;
  await nextTick();
  bar.openKey = filter.key;
}

function hideColumn(prop: string) {
  onColumnsUpdated(effectiveColumns.value.filter((c) => c != prop));
}

const tableRowActionsExtension = computed(() =>
  resolve(metadata.value, "tableRowActions"),
);

const viewModel = computed((): ListViewModel => {
  if (props.list instanceof ListViewModel) return props.list;
  throw Error(
    "c-admin-table: prop `list` is required, and must be a ListViewModel.",
  );
});

// Column selection logic
const availableProps = computed(() => {
  return Object.values(metadata.value.props).filter((p) => {
    if (p.role == "foreignKey" && p.navigationProp) {
      return false;
    }
    return true;
  });
});

const defaultColumns = computed(() => {
  return (
    props.columns ||
    availableProps.value
      .filter(
        (p) => p.hidden === undefined || (p.hidden & HiddenAreas.List) == 0,
      )
      .map((p) => p.name)
  );
});

const storageKey = computed(() => {
  const base = `c-admin-columns-${metadata.value.name}`;
  if (props.columnSelectionKey) {
    return `${base}-${props.columnSelectionKey}`;
  }
  return `${base}-${route.path}`;
});

const effectiveColumns = computed(() => {
  const defaults = defaultColumns.value;
  const saved = columnPreferences.value;

  if (!saved || Object.keys(saved).length === 0) {
    return defaults;
  }

  // Start with defaults and apply preferences
  const result: string[] = [];
  for (const col of availableProps.value.map((p) => p.name)) {
    const preference = saved[col];
    if (preference === true) {
      // Explicitly included
      result.push(col);
    } else if (preference === false) {
      // Explicitly excluded - skip
    } else if (defaults.includes(col)) {
      // No explicit preference, but in defaults
      result.push(col);
    }
  }

  return result;
});

function onColumnsUpdated(newColumns: string[] | null) {
  if (newColumns == null) {
    columnPreferences.value = null;
    return;
  }

  const currentEffective = effectiveColumns.value;
  const preferences = columnPreferences.value || {};

  // IMPORTANT: Only make changes to "preferences" based on the user's explicit change.
  // Don't capture the entire column state into preferences so that when adjustments
  // are made to a table's defaults, they aren't preemptively excluded for the user
  // if the user has never made an explicit decision about the column.

  for (const newCol of newColumns) {
    if (!currentEffective.includes(newCol)) {
      // Column is newly selected.
      preferences[newCol] = true;
    }
  }
  for (const oldCol of currentEffective) {
    if (!newColumns.includes(oldCol)) {
      // Column is newly deselected.
      preferences[oldCol] = false;
    }
  }

  columnPreferences.value = preferences;
}

const columnPreferences = customRef<Record<string, boolean> | null>(
  (track, trigger) => {
    return {
      get(): Record<string, boolean> | null {
        track();
        const saved = localStorage.getItem(storageKey.value);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (
            typeof parsed === "object" &&
            parsed !== null &&
            !Array.isArray(parsed)
          ) {
            return parsed;
          }
        }
        return null;
      },
      set(preferences: Record<string, boolean> | null) {
        if (preferences === null) {
          localStorage.removeItem(storageKey.value);
        } else {
          localStorage.setItem(storageKey.value, JSON.stringify(preferences));
        }
        trigger();
      },
    };
  },
);

const effectiveAutoSave = computed(() => {
  if (!editable.value) return false;

  const value = props.autoSave;
  if (value == null || value == "auto") {
    const meta = metadata.value;
    for (const propName in meta.props) {
      if (meta.props[propName].createOnly) {
        return false;
      }
    }
    return true;
  }
  return value;
});

async function deleteItemWithConfirmation(item: ViewModel<any, any>) {
  if (confirm("Are you sure you wish to delete this item?")) {
    await item.$delete();
    await viewModel.value.$load();
  }
}

/** Adds a new row at the top of the table, ready to fill in. */
async function addItem(meta: ModelType) {
  const vm = new ViewModel.typeLookup![meta.name]();
  copyParamsToNewViewModel(vm, props.list.$params);
  props.list.$items.unshift(vm);
  await nextTick();
  (instance.proxy!.$el as HTMLElement)
    .querySelector<HTMLElement>(
      ".c-table tbody tr td.c-table--cell-input :is(input:not([type=hidden]), textarea)",
    )
    ?.focus();
}

onMounted(() => {
  if (props.queryBind) {
    useBindToQueryString(editable, {
      queryKey: "editable",
      parse: (v) => v === "true",
    });

    // Set up two-way binding between list parameters and query string
    useBindListParametersToQueryString(viewModel.value);
  }

  watch(
    () => effectiveAutoSave.value,
    (effectiveAutoSave) => {
      if (effectiveAutoSave && !viewModel.value.$isAutoSaveEnabled) {
        viewModel.value.$startAutoSave(instance);
      } else if (!effectiveAutoSave && viewModel.value.$isAutoSaveEnabled) {
        viewModel.value.$stopAutoSave();
      }
    },
    { immediate: true },
  );

  viewModel.value.$load.setConcurrency("debounce");
  viewModel.value.$startAutoLoad(instance);
  viewModel.value.$load();
});
</script>

<style lang="scss">
$border: thin solid rgba(var(--v-border-color), var(--v-border-opacity));

.c-admin-table {
  > .c-admin-table--body {
    padding: 0;
  }
  > .c-admin-page--description {
    margin: 0;
    padding: 10px 16px;
    border-bottom: $border;
  }
  > .c-admin-table--chips {
    padding: 8px 12px;
  }
  > .c-admin-table--footer {
    padding: 6px 16px;
    border-top: $border;
    // The pager's outer edges line up with the cells' text.
    .c-list-page-size > :first-child {
      margin-inline-start: 0;
    }
    // Phones hide the "Page Size" label, so the select comes first.
    @media (max-width: 599.98px) {
      .c-list-page-size > :nth-child(2) {
        margin-inline-start: 0;
      }
    }
    .c-list-page > :last-child {
      margin-inline-end: 0;
    }
  }
  .c-admin-table-toolbar--button-create {
    margin: 8px 16px;
  }
  .c-admin-table-toolbar .c-admin-table-toolbar--button-create {
    margin: 0;
  }

  .c-table thead th {
    white-space: nowrap;
  }
  // Centers the last row icon over the footer's next-page arrow, in both modes.
  .c-table .v-table tr td.c-admin-table--actions {
    padding-inline-end: 8px;
  }

  // ---- Tonal: the table sits on its own surface inside the tint ----
  &.c-admin-surface--tonal {
    padding: 4px 8px 8px;
    .c-admin-table-toolbar--layout {
      border-radius: 14px;
      margin: 4px 0;
    }
    .c-admin-toolbar--plain {
      border-bottom: none;
    }
    .c-admin-table--footer {
      border-top: none;
    }
    .c-admin-table--grid {
      border-radius: 14px;
      overflow: hidden;
      background: rgb(var(--v-theme-surface));
    }
  }
  &.c-admin-surface--flat {
    .c-admin-table--grid {
      border-top: $border;
      border-bottom: $border;
    }
    .c-admin-toolbar--plain {
      border-bottom: none;
    }
    .c-admin-table--footer {
      border-top: none;
    }
    // With no edge to inset from, line up with the page header.
    .c-admin-toolbar--plain .c-admin-table-toolbar--row,
    > .c-admin-table--chips {
      padding-inline: 0;
    }
  }

  // ---- Fill height: the rows scroll inside, under pinned column headings ----
  &.c-admin-table--fill {
    display: flex;
    flex-direction: column;
    flex: 1 1 0;
    min-height: 0;

    > .c-admin-table--body,
    .c-admin-table--grid {
      display: flex;
      flex-direction: column;
      flex: 1 1 0;
      min-height: 0;
    }
  }

  // A heading's menu button shows on hover or focus, or always where there's no hover.
  .c-admin-table--header-menu {
    margin-left: 2px;
    opacity: 0;
    vertical-align: middle;
  }
  th:hover .c-admin-table--header-menu,
  th:focus-within .c-admin-table--header-menu,
  .c-admin-table--header-menu[aria-expanded="true"] {
    opacity: 1;
  }
  @media (hover: none) {
    .c-admin-table--header-menu {
      opacity: 1;
    }
  }

  .c-table:not(.c-table--editable) tbody tr {
    &:hover {
      cursor: pointer;
      td:not(.fixed-column-right) {
        background: rgba(var(--v-border-color), var(--v-hover-opacity));
      }
    }
  }
  a:not(.v-btn) {
    text-decoration: none;

    // Prevents unclickable space between wrapped lines in links that have to wrap to multiple lines:
    display: inline-block;
    // Inline, so only the text is a link, but still clamped to the cell's line limit.
    &.c-table--clamp {
      display: -webkit-inline-box;
    }

    &:hover {
      filter: brightness(1.2);
    }
  }
}
</style>
