<template>
  <v-sheet
    class="c-admin-table-toolbar c-admin-table-toolbar--layout"
    :class="[
      toolbar.class,
      { 'c-admin-table-toolbar--compact': props.density == 'compact' },
    ]"
    :style="toolbar.style"
    :color="toolbar.color"
  >
    <v-defaults-provider :defaults="{ VBtn: { variant: 'text' } }">
      <div
        v-for="(row, rowIndex) in rows"
        :key="rowIndex"
        class="c-admin-table-toolbar--row"
      >
        <div
          v-for="(group, groupIndex) in row"
          :key="groupIndex"
          :class="
            groupIndex == 0
              ? 'c-admin-table-toolbar--start'
              : 'c-admin-table-toolbar--end'
          "
        >
          <template v-for="(part, partIndex) in group" :key="part + partIndex">
            <v-spacer v-if="part == 'spacer'" />
            <v-divider
              v-else-if="part == 'divider'"
              vertical
              class="c-admin-table-toolbar--divider"
            />
            <slot v-else :name="`part-${part}`" v-bind="slotProps">
              <div
                v-if="part == 'title'"
                class="c-admin-table-toolbar--model-name"
              >
                {{ metadata.displayName }}
              </div>

              <c-admin-create-btn
                v-else-if="part == 'create'"
                :list
                label="Create"
                :color="toolbar.color ? undefined : 'primary'"
                :variant="toolbar.color ? 'outlined' : 'flat'"
                @add="addItem"
              ></c-admin-create-btn>

              <v-btn
                v-else-if="part == 'reload'"
                class="c-admin-table-toolbar--button-reload"
                icon="$loading"
                size="small"
                aria-label="Reload"
                title="Reload"
                @click="list.$load()"
              />

              <v-btn
                v-else-if="part == 'editable' && editable !== null"
                class="c-admin-table-toolbar--button-editable"
                :variant="editable ? 'tonal' : 'text'"
                :prepend-icon="editable ? 'fa fa-check' : '$edit'"
                :title="editable ? 'Make Read-only' : 'Make Editable'"
                @click="editable = !editable"
              >
                {{ editable ? "Done" : "Edit" }}
              </v-btn>

              <slot
                v-else-if="part == 'actions'"
                name="toolbar-actions"
                :list="list"
                :editable="editable"
              >
                <component
                  :is="toolbarActionsExtension"
                  v-if="toolbarActionsExtension"
                  :list="list"
                  :editable="editable"
                />
              </slot>

              <c-admin-methods
                v-else-if="part == 'methods' && props.methods == 'menu'"
                :model="list"
                :area="HiddenAreas.List"
                layout="menu"
                auto-reload-model
              />

              <v-text-field
                v-else-if="part == 'search'"
                v-model="list.$params.search"
                class="c-admin-table-toolbar--search"
                hide-details
                prepend-inner-icon="fa fa-search"
                :placeholder="'Search ' + metadata.displayName.toLowerCase()"
                aria-label="Search"
                variant="solo-filled"
                flat
                density="compact"
                single-line
                clearable
              ></v-text-field>

              <c-list-filter-facets
                v-else-if="part == 'facets' && props.filters == 'facets'"
                :list="list"
              />

              <c-list-filters
                v-else-if="part == 'filters'"
                v-model:selected-columns="selectedColumns"
                :list="list"
                column-selection
              />

              <span
                v-else-if="part == 'range'"
                class="c-admin-table-toolbar--range"
              >
                <c-list-range-display :list="list" />
              </span>

              <c-list-page
                v-else-if="part == 'page'"
                class="c-admin-table-toolbar--page"
                :list="list"
              />

              <c-list-page-size
                v-else-if="part == 'page-size'"
                :list="list"
                :items="pageSizes"
              />
            </slot>
          </template>
        </div>
      </div>
    </v-defaults-provider>
  </v-sheet>
</template>

<script setup lang="ts">
import { computed, PropType, toRef } from "vue";
import { HiddenAreas, ListViewModel, ModelType } from "coalesce-vue";
import { useAdminTable } from "./useAdminTable";
import { useAdminExtensions } from "../../composables/useAdminExtensions";
import {
  adminToolbarColor,
  useAdminDefaults,
  type AdminDensity,
  type AdminFilters,
  type AdminMethods,
  type AdminPagination,
  type AdminTableToolbarLayout,
  type AdminTitlePlacement,
  type AdminToolbarVariant,
} from "../../composables/useAdminDefaults";

import CAdminCreateBtn from "./c-admin-create-btn.vue";
import { useRouter } from "vue-router";

defineOptions({
  name: "c-admin-table-toolbar",
});

const rawProps = defineProps({
  list: { required: true, type: Object as PropType<ListViewModel> },
  pageSizes: { required: false, type: Array as PropType<number[]> },
  color: { required: false, type: String, default: "primary" },
  /** A solid toolbar in `color`, or a tint of it. */
  toolbarVariant: {
    type: String as PropType<AdminToolbarVariant>,
    default: "flat",
  },
  density: { type: String as PropType<AdminDensity>, default: "default" },
  /** Which controls appear, in which order: a named layout, or rows of part names. */
  layout: {
    type: [String, Array] as PropType<AdminTableToolbarLayout>,
    default: "one-row",
  },
  /** Where page controls appear. The toolbar shows them for `toolbar` and `both`. */
  pagination: {
    type: String as PropType<AdminPagination>,
    default: "footer",
  },
  /** `facets` adds quick-filter buttons for enum and boolean properties. */
  filters: { type: String as PropType<AdminFilters>, default: "chips" },
  /** `page` and `none` leave the title out, and `page` also leaves out the parts a page header shows. */
  titlePlacement: {
    type: String as PropType<AdminTitlePlacement>,
    default: "toolbar",
  },
  /** `menu` adds an Actions menu for the list's static methods. */
  methods: { type: String as PropType<AdminMethods>, default: "below" },
});
const props = useAdminDefaults(rawProps, "CAdminTableToolbar");

const editable = defineModel<boolean | null>("editable", {
  default: null,
  required: false,
});

const selectedColumns = defineModel<string[] | null>("selectedColumns", {
  required: false,
  default: null,
});

const { metadata } = useAdminTable(toRef(rawProps, "list"));
const { resolve } = useAdminExtensions();

const toolbarActionsExtension = computed(() =>
  resolve(metadata.value, "tableToolbarActions"),
);

const toolbar = computed(() =>
  adminToolbarColor(props.color, props.toolbarVariant),
);

const slotProps = computed(() => ({
  list: props.list,
  editable: editable.value,
}));

const namedLayouts: Record<"one-row" | "two-row", string[][]> = {
  "two-row": [
    [
      "title",
      "divider",
      "create",
      "reload",
      "editable",
      "actions",
      "methods",
      "spacer",
      "range",
      "spacer",
      "page",
    ],
    ["search", "divider", "facets", "filters", "spacer", "page-size"],
  ],
  "one-row": [
    [
      "title",
      "divider",
      "search",
      "facets",
      "filters",
      "spacer",
      "range",
      "page",
      "page-size",
      "editable",
      "reload",
      "actions",
      "methods",
      "create",
    ],
  ],
};

const pagingParts = ["range", "page", "page-size"];
const pageHeaderParts = ["create", "actions", "methods"];

/** Rows of parts, each split into a start group and a right-aligned end group after its last spacer. */
const rows = computed(() => {
  const layout = props.layout;
  const pagingInToolbar = props.pagination != "footer";

  const filter = (source: string[][]) =>
    source
      .map((row) =>
        tidy(
          row.filter((part, i) => {
            if (!pagingInToolbar && pagingParts.includes(part)) return false;
            if (props.titlePlacement != "toolbar") {
              if (part == "title") return false;
              // The divider that separated the title.
              if (part == "divider" && row[i - 1] == "title") return false;
            }
            if (
              props.titlePlacement == "page" &&
              pageHeaderParts.includes(part)
            )
              return false;
            return true;
          }),
        ),
      )
      .filter((row) => row.some((p) => p != "spacer" && p != "divider"));

  let result = filter(
    typeof layout == "string"
      ? (namedLayouts[layout] ?? namedLayouts["one-row"])
      : layout,
  );

  // With the title in a page header and paging in the footer,
  // the first row of `two-row` would hold only Reload and Edit.
  if (
    layout == "two-row" &&
    props.titlePlacement != "toolbar" &&
    !pagingInToolbar
  ) {
    result = filter(namedLayouts["one-row"]);
  }

  return result.map((row) => {
    const lastSpacer = row.lastIndexOf("spacer");
    if (lastSpacer < 0) return [row];
    return [row.slice(0, lastSpacer), row.slice(lastSpacer + 1)];
  });
});

/** Drops dividers that no longer separate anything. */
function tidy(row: string[]) {
  return row.filter((part, i) => {
    if (part != "divider") return true;
    const prev = row[i - 1];
    const next = row[i + 1];
    return (
      prev != null &&
      next != null &&
      prev != "divider" &&
      prev != "spacer" &&
      next != "spacer"
    );
  });
}

const router = useRouter();
function addItem(meta: ModelType, route: string) {
  router.push(route);
}
</script>

<style lang="scss">
.c-admin-table-toolbar--layout {
  display: flex;
  flex-direction: column;
  border-radius: 0;

  .c-admin-table-toolbar--row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    min-height: 56px;
    padding: 8px 12px;
  }
  .c-admin-table-toolbar--start {
    display: flex;
    align-items: center;
    flex: 1 1 auto;
    gap: 6px;
    min-width: 0;
    flex-wrap: wrap;
  }
  // Wraps to its own line as a block, staying right-aligned.
  .c-admin-table-toolbar--end {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
    flex-wrap: wrap;
  }
  .c-admin-table-toolbar--model-name {
    font-size: 18px;
    font-weight: 600;
    white-space: nowrap;
    padding-left: 4px;
  }
  .c-admin-table-toolbar--divider {
    height: 24px;
    align-self: center;
    margin: 0 6px;
  }
  .c-admin-table-toolbar--search {
    flex: 0 1 280px;
    min-width: 160px;
    .v-field {
      border-radius: 8px;
    }
  }
  .c-admin-table-toolbar--range {
    white-space: nowrap;
    font-size: 14px;
    margin: 0 8px;
    opacity: 0.8;
  }
  .c-list-page,
  .c-list-page-size {
    font-size: 14px;
    white-space: nowrap;
  }
  .v-btn {
    min-width: auto;
  }

  // Workaround a vuetify bug where the caret will be white.
  input[type="text"] {
    caret-color: currentColor !important;
  }

  &.c-admin-table-toolbar--compact .c-admin-table-toolbar--row {
    min-height: 48px;
    padding-block: 4px;
  }
}
</style>
