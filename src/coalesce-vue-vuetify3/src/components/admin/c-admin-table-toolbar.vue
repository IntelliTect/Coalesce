<template>
  <v-sheet
    class="c-admin-table-toolbar"
    :class="[
      toolbar.class,
      {
        'c-admin-table-toolbar--compact': props.density == 'compact',
        'c-admin-table-toolbar--phone': xs,
      },
    ]"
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

              <c-admin-table-actions
                v-else-if="isActionPart(part)"
                :list
                :parts="[part]"
                :editable
                :color="props.color"
                :methods="props.methods"
                :density="props.density"
              >
                <template v-if="$slots['toolbar-actions']" #default="p">
                  <slot name="toolbar-actions" v-bind="p" />
                </template>
              </c-admin-table-actions>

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
                  <c-icon-label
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

              <div
                v-else-if="part == 'page-arrows' || (part == 'page' && xs)"
                class="c-admin-table-toolbar--page-arrows"
              >
                <span
                  v-if="part == 'page-arrows'"
                  class="c-admin-table-toolbar--page-range"
                  :class="{
                    'c-admin-table-toolbar--page-range-pending':
                      requestedRange.pending,
                  }"
                  >{{ requestedRange.text }}</span
                >
                <v-btn
                  icon="$prev"
                  size="small"
                  aria-label="Previous page"
                  title="Previous page"
                  :disabled="!list.$hasPreviousPage"
                  @click="list.$previousPage()"
                />
                <span
                  v-if="part == 'page'"
                  class="c-admin-table-toolbar--page-number"
                >
                  <span
                    :style="{
                      minWidth: String(list.$load.pageCount ?? 1).length + 'ch',
                    }"
                    >{{ list.$effectivePage }}</span
                  >
                </span>
                <v-btn
                  icon="$next"
                  size="small"
                  aria-label="Next page"
                  title="Next page"
                  :disabled="!list.$hasNextPage"
                  @click="list.$nextPage()"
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
import {
  computed,
  getCurrentInstance,
  PropType,
  shallowRef,
  toRef,
  watch,
} from "vue";
import { ListViewModel, ModelType } from "coalesce-vue";
import { useDisplay } from "vuetify";
import {
  tablePageHeaderParts,
  useAdminTable,
  type TableActionPart,
} from "./useAdminTable";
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
import CAdminTableActions from "./c-admin-table-actions.vue";
import CIconLabel from "../display/c-icon-label.vue";
import CAdminTableColumns from "./c-admin-table-columns.vue";
import CListFilterAdd from "../input/c-list-filter-add.vue";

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

// Add row only shows when the parent handles add-row.
const hasAddRow = !!getCurrentInstance()?.vnode.props?.onAddRow;

const { metadata } = useAdminTable(toRef(rawProps, "list"));

const isActionPart = (part: string): part is TableActionPart =>
  part == "actions" || part == "methods" || part == "create";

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
      "spacer",
      "page-arrows",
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
const phoneHiddenParts = [
  "columns",
  "editable",
  "page-arrows",
  "range",
  "page-size",
  "divider",
];
const { xs } = useDisplay();

// The range follows the requested page, so it moves on click instead of after the response.
// It compares against the last successful load: a failed one clears $load's paging, and
// the server can normalize the page size, so the size that load asked for is kept too.
function loadedPaging() {
  const list = props.list;
  const load = list.$load;
  return {
    page: load.page,
    pageSize: load.pageSize,
    pageCount: load.pageCount,
    totalCount: load.totalCount,
    requestedSize: list.$params.pageSize ?? null,
    rows: (list.$modelOnlyMode ? list.$modelItems : list.$items)?.length ?? 0,
  };
}
const loaded = shallowRef(loadedPaging());
watch(
  () => props.list.$load.result,
  () => {
    if (props.list.$load.wasSuccessful) loaded.value = loadedPaging();
  },
);

const requestedRange = computed(() => {
  const list = props.list;
  const load = list.$load;
  const last = loaded.value;
  const total = last.totalCount;
  const n = (x: number) => x.toLocaleString();
  const of = total == null || total == -1 ? "" : ` of ${n(total)}`;

  // The server returns a page past the end as asked, while $effectivePage stops at the last one.
  const lastPage =
    last.page != null && last.pageCount != null && last.pageCount > 0
      ? Math.min(last.page, last.pageCount)
      : last.page;
  const failed = load.wasSuccessful === false && !load.isLoading;
  const pending =
    !failed &&
    (load.isLoading ||
      lastPage != list.$effectivePage ||
      (list.$params.pageSize ?? null) != last.requestedSize);

  if (total == 0) return { text: "0–0 of 0", pending };

  if (pending || last.page == null || last.pageSize == null) {
    const page = list.$effectivePage;
    const pageSize = list.$params.pageSize ?? last.pageSize ?? list.$pageSize;
    const start = (page - 1) * pageSize + 1;
    const end =
      total == null || total == -1
        ? page * pageSize
        : Math.min(page * pageSize, total);
    return { text: `${n(start)}–${n(end)}${of}`, pending: !failed };
  }

  if (!last.rows) return { text: `0–0${of}`, pending };
  const start = (last.page - 1) * last.pageSize + 1;
  return { text: `${n(start)}–${n(start + last.rows - 1)}${of}`, pending };
});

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
            if (pagingInToolbar && part == "page-arrows") return false;
            if (
              xs.value &&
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
              tablePageHeaderParts.includes(part as TableActionPart)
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
</script>

<style lang="scss">
@use "../../variables" as *;

.c-admin-table-toolbar {
  display: flex;
  flex-direction: column;
  border-radius: 0;

  .c-admin-table-toolbar--row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    min-height: $toolbar-height;
    padding: 8px $toolbar-inset;
  }
  // Its parts wrap one at a time with the row's, so the end group can share their last line.
  .c-admin-table-toolbar--start {
    display: contents;
  }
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
  .c-admin-table-toolbar--page-range {
    font-size: 14px;
    white-space: nowrap;
    margin-inline-end: 4px;
    opacity: 0.8;
    font-variant-numeric: tabular-nums;
    transition: opacity 0.15s;
  }
  .c-admin-table-toolbar--page-range-pending {
    opacity: 0.45;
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
    min-height: $toolbar-height-compact;
    padding-block: 4px;
  }
}
</style>
