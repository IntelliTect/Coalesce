<template>
  <v-card
    class="c-admin-table"
    :class="[
      'type-' + metadata.name,
      surface.class,
      'c-admin-table--frame-' + props.frame,
      'c-admin-table--row-actions-' + props.rowActions,
      { 'c-admin-table--fill': props.fillHeight },
    ]"
    :variant="surface.variant"
  >
    <c-admin-table-toolbar
      v-model:editable="toolbarEditable"
      :list="viewModel"
      :page-sizes="pageSizes"
      :color="props.color"
      :toolbar-variant="props.toolbarVariant"
      :density="props.density"
      :layout="props.toolbarLayout"
      :pagination="props.pagination"
      :filters="props.filters"
      :title-placement="props.titlePlacement"
      :methods="effectiveMethods"
      :selected-columns="effectiveColumns"
      @update:selected-columns="onColumnsUpdated"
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
      v-if="props.filters != 'menu'"
      class="c-admin-table--chips"
      :list="viewModel"
      :exclude="props.filters == 'facets' ? facetKeys : undefined"
    />

    <v-card-text class="c-admin-table--body">
      <c-table
        admin
        class="c-admin-table--grid"
        :editable="editable"
        :list="viewModel"
        :header-style="props.headerStyle"
        :lines="props.lines"
        :fill="props.fillHeight"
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

      <c-admin-create-btn
        v-if="editable"
        :list
        label="Add Item"
        :color
        class="my-2"
        @add="addItem"
      ></c-admin-create-btn>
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
  type AdminFilters,
  type AdminFrame,
  type AdminHeaderStyle,
  type AdminLines,
  type AdminMethods,
  type AdminPagination,
  type AdminRowActions,
  type AdminTableToolbarLayout,
  type AdminTitlePlacement,
  type AdminToolbarVariant,
  type AdminVariant,
} from "../../composables/useAdminDefaults";

import CAdminCreateBtn from "./c-admin-create-btn.vue";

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
    /** A solid toolbar in `color`, or a tint of it. */
    toolbarVariant?: AdminToolbarVariant;
    density?: AdminDensity;
    /** `none` leaves the model name out of the toolbar. `page` also leaves out the parts a page header shows. */
    titlePlacement?: AdminTitlePlacement;
    /** The look of the column headings. */
    headerStyle?: AdminHeaderStyle;
    /** How rows are separated. */
    lines?: AdminLines;
    /** Show row actions always, or only while the pointer is over the row (touch screens always show them). */
    rowActions?: AdminRowActions;
    /** Which controls the toolbar shows, in which order: a named layout, or rows of part names. */
    toolbarLayout?: AdminTableToolbarLayout;
    /** Columns & Filters only, plus chips for active filters, or plus quick-filter buttons for enum and boolean properties. */
    filters?: AdminFilters;
    /** Where page controls appear. */
    pagination?: AdminPagination;
    /** `table` draws a box around the table itself. */
    frame?: AdminFrame;
    /** Fill the height given by the parent, scrolling the rows inside with the column headings pinned. */
    fillHeight?: boolean;
    /** `menu` puts an Actions menu for the list's static methods in the toolbar. */
    methods?: AdminMethods;
  }>(),
  {
    autoSave: "auto",
    color: "primary",
    variant: "outlined",
    toolbarVariant: "flat",
    density: "default",
    titlePlacement: "toolbar",
    headerStyle: "tinted",
    lines: "rows",
    rowActions: "always",
    toolbarLayout: "one-row",
    filters: "chips",
    pagination: "footer",
    frame: "none",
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

// Properties that c-list-filter-facets offers, so their filters aren't repeated as chips.
const facetKeys = computed(() =>
  Object.values(metadata.value.props)
    .filter(
      (p) =>
        p.role == "value" &&
        (p.type == "enum" || p.type == "boolean") &&
        !p.noFilter &&
        ((p.hidden ?? 0) & HiddenAreas.List) == 0,
    )
    .map((p) => p.name),
);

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

function addItem(meta: ModelType) {
  const vm = new ViewModel.typeLookup![meta.name]();
  copyParamsToNewViewModel(vm, props.list.$params);
  props.list.$items.push(vm);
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
    padding: 6px 8px 6px 16px;
    border-top: $border;
  }
  .c-admin-table-toolbar--button-create {
    margin: 8px 16px;
  }
  .c-admin-table-toolbar .c-admin-table-toolbar--button-create {
    margin: 0;
  }

  // ---- Box around the table itself ----
  &.c-admin-table--frame-table {
    > .c-admin-table--body {
      padding: 0 12px 12px;
    }
    .c-admin-table--grid {
      border: $border;
      border-radius: 10px;
      overflow: hidden;
      background: rgb(var(--v-theme-surface));
    }
    > .c-admin-table-toolbar.c-admin-toolbar--plain {
      border-bottom: none;
    }
    > .c-admin-table--footer {
      border-top: none;
    }
  }
  &.c-admin-surface--tonal {
    padding: 4px 8px;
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
    .c-table .v-table {
      background: transparent;
    }
    &.c-admin-table--frame-table .c-admin-table--grid {
      border-color: transparent;
      border-radius: 14px;
    }
  }
  &.c-admin-surface--flat {
    .c-admin-table--grid {
      border-top: $border;
      border-bottom: $border;
    }
    &.c-admin-table--frame-table .c-admin-table--grid {
      border: $border;
    }
    .c-admin-toolbar--plain {
      border-bottom: none;
    }
    .c-admin-table--footer {
      border-top: none;
    }
  }

  // ---- Row actions shown only on hover, where the device has hover ----
  @media (hover: hover) {
    &.c-admin-table--row-actions-hover {
      .c-admin-table--actions .v-btn {
        opacity: 0;
        transition: opacity 0.1s;
      }
      tbody tr:hover .c-admin-table--actions .v-btn,
      .c-admin-table--actions .v-btn:focus-visible {
        opacity: 1;
      }
      .fixed-column-right {
        background: transparent;
        backdrop-filter: none;
        box-shadow: none;
      }
      // The heading would sit over the columns scrolled beneath it.
      thead th.fixed-column-right {
        color: transparent;
      }
      tbody tr:hover .fixed-column-right {
        background: color-mix(
          in srgb,
          rgb(var(--v-theme-surface)) 80%,
          transparent
        );
        backdrop-filter: blur(12px);
      }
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

    &:hover {
      filter: brightness(1.2);
    }
  }
}
</style>
