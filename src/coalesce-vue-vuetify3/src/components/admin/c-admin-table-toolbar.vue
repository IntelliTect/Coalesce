<template>
  <v-sheet
    class="c-admin-table-toolbar c-admin-table-toolbar--layout"
    :class="[
      toolbar.class,
      {
        'c-admin-table-toolbar--compact': props.density == 'compact',
        'c-admin-table-toolbar--phone': $vuetify.display.xs,
      },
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
                class="c-admin-table-toolbar--model-name c-admin-card-title"
              >
                {{ metadata.displayName }}
              </div>

              <c-admin-create-btn
                v-else-if="part == 'create' && !editable"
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

              <template v-else-if="part == 'editable' && editable !== null">
                <v-btn
                  class="c-admin-table-toolbar--button-editable"
                  :color="editable && !toolbar.color ? 'primary' : undefined"
                  :variant="
                    editable ? (toolbar.color ? 'outlined' : 'flat') : 'text'
                  "
                  :title="editable ? 'Make Read-only' : 'Make Editable'"
                  @click="editable = !editable"
                >
                  <c-admin-icon-label
                    :icon="editable ? 'fa fa-check' : '$edit'"
                    :label="editable ? 'Done' : 'Edit'"
                  />
                </v-btn>
                <c-admin-create-btn
                  v-if="editable && hasAddRow"
                  :list
                  label="Add row"
                  variant="tonal"
                  @add="(meta: ModelType) => emit('add-row', meta)"
                ></c-admin-create-btn>
              </template>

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
                placeholder="Search"
                aria-label="Search"
                variant="solo-filled"
                flat
                density="compact"
                single-line
                clearable
              ></v-text-field>

              <c-list-filter-add
                v-else-if="part == 'filter'"
                :list="list"
                class="c-admin-table-toolbar--button-filter"
              />

              <c-admin-table-columns
                v-else-if="part == 'columns'"
                v-model:selected-columns="selectedColumns"
                :list="list"
              />

              <span
                v-else-if="part == 'range'"
                class="c-admin-table-toolbar--range"
              >
                <c-list-range-display :list="list" />
              </span>

              <!-- On phones the full pager is too wide to share a line. -->
              <div
                v-else-if="
                  part == 'page-arrows' ||
                  (part == 'page' && $vuetify.display.xs)
                "
                class="c-admin-table-toolbar--page-arrows"
              >
                <v-btn
                  icon="$prev"
                  size="small"
                  aria-label="Previous page"
                  title="Previous page"
                  :disabled="!list.$hasPreviousPage"
                  @click="list.$page = effectivePage(list) - 1"
                />
                <span class="c-admin-table-toolbar--page-number">
                  <template v-if="!$vuetify.display.xs">Page&nbsp;</template>
                  <span
                    :style="{
                      minWidth: String(list.$load.pageCount ?? 1).length + 'ch',
                    }"
                    >{{ effectivePage(list) }}</span
                  >
                </span>
                <v-btn
                  icon="$next"
                  size="small"
                  aria-label="Next page"
                  title="Next page"
                  :disabled="!list.$hasNextPage"
                  @click="list.$page = effectivePage(list) + 1"
                />
              </div>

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
import { computed, getCurrentInstance, PropType, toRef } from "vue";
import { HiddenAreas, ListViewModel, ModelType } from "coalesce-vue";
import { useDisplay } from "vuetify";
import { useAdminTable } from "./useAdminTable";
import { useAdminExtensions } from "../../composables/useAdminExtensions";
import {
  adminToolbarColor,
  useAdminDefaults,
  type AdminDensity,
  type AdminMethods,
  type AdminPagination,
  type AdminTableToolbarLayout,
  type AdminTitlePlacement,
} from "../../composables/useAdminDefaults";

import CAdminCreateBtn from "./c-admin-create-btn.vue";
import CAdminIconLabel from "./c-admin-icon-label.vue";
import { effectivePage } from "../input/effective-page";
import CAdminTableColumns from "./c-admin-table-columns.vue";
import CListFilterAdd from "../input/c-list-filter-add.vue";
import { useRouter } from "vue-router";

defineOptions({
  name: "c-admin-table-toolbar",
});

const rawProps = defineProps({
  list: { required: true, type: Object as PropType<ListViewModel> },
  pageSizes: { required: false, type: Array as PropType<number[]> },
  color: { required: false, type: String, default: "primary" },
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
  /** `page` and `none` leave the title out, and `page` also leaves out the parts a page header shows. */
  titlePlacement: {
    type: String as PropType<AdminTitlePlacement>,
    default: "toolbar",
  },
  /** `menu` adds an Actions menu for the list's static methods. */
  methods: { type: String as PropType<AdminMethods>, default: "panels" },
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

const emit = defineEmits<{
  /** Add a row inline, while editing. */
  "add-row": [metadata: ModelType];
}>();

// Add row only shows where something adds the row, as c-admin-table does.
const hasAddRow = !!getCurrentInstance()?.vnode.props?.onAddRow;

const { metadata } = useAdminTable(toRef(rawProps, "list"));
const { resolve } = useAdminExtensions();

const toolbarActionsExtension = computed(() =>
  resolve(metadata.value, "tableToolbarActions"),
);

const toolbar = computed(() => adminToolbarColor(props.color));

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
    ["search", "divider", "filter", "columns", "spacer", "page-size"],
  ],
  "one-row": [
    [
      "title",
      "divider",
      "search",
      "filter",
      "columns",
      "reload",
      "page-arrows",
      "spacer",
      "range",
      "page",
      "page-size",
      "actions",
      "methods",
      "editable",
      "create",
    ],
  ],
};

const pagingParts = ["range", "page", "page-size"];
// Little use on a phone: few columns fit, grid editing needs room, the footer pages,
// the pager already counts pages, and a divider costs a line its last button.
const phoneHiddenParts = [
  "columns",
  "editable",
  "page-arrows",
  "range",
  "page-size",
  "divider",
];
const display = useDisplay();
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
            // The full page controls replace the arrows.
            if (pagingInToolbar && part == "page-arrows") return false;
            if (
              display.xs.value &&
              phoneHiddenParts.includes(part) &&
              // Done stays until editing ends.
              !(part == "editable" && editable.value)
            )
              return false;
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

  const result = filter(
    typeof layout == "string"
      ? (namedLayouts[layout] ?? namedLayouts["one-row"])
      : layout,
  );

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
  // Its parts wrap one at a time with the row's, so the end group can share their last line.
  .c-admin-table-toolbar--start {
    display: contents;
  }
  // Wraps to its own line as a block, staying right-aligned.
  .c-admin-table-toolbar--end {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
    flex-wrap: wrap;
  }
  // The title keeps its space when phones drop the divider after it.
  .c-admin-table-toolbar--model-name {
    padding-left: 4px;
    margin-inline-end: 6px;
  }
  .c-admin-table-toolbar--model-name + .c-admin-table-toolbar--divider {
    margin-inline-start: 0;
  }
  .c-admin-table-toolbar--divider {
    height: 24px;
    align-self: center;
    margin: 0 6px;
  }
  .c-admin-table-toolbar--search {
    // Lines break by the basis, so the search shrinks before its neighbors wrap.
    flex: 1 0 120px;
    max-width: 220px;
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
  .c-admin-table-toolbar--page-arrows {
    display: flex;
    align-items: center;
  }
  .c-admin-table-toolbar--page-number {
    font-size: 14px;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    // Sized to the last page's number, so the next arrow doesn't move.
    > span {
      display: inline-block;
      text-align: center;
    }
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

  // Phones: the right-hand group joins the title's line, and the search starts the next.
  &.c-admin-table-toolbar--phone {
    .c-admin-table-toolbar--row:has(.c-admin-table-toolbar--model-name):has(
        .c-admin-table-toolbar--search
      ) {
      > .c-admin-table-toolbar--start > * {
        order: 2;
      }
      > .c-admin-table-toolbar--start > .c-admin-table-toolbar--model-name {
        order: 0;
      }
      > .c-admin-table-toolbar--end,
      &::after {
        order: 1;
      }
      &::after {
        content: "";
        flex-basis: 100%;
      }
    }
  }

  &.c-admin-table-toolbar--compact .c-admin-table-toolbar--row {
    min-height: 48px;
    padding-block: 4px;
  }
}
</style>
