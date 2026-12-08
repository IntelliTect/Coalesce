<template>
  <div
    ref="cTable"
    class="c-table"
    :class="{
      'c-table--editable': editable,
      'c-table--fill': fillHeight,
    }"
  >
    <c-loader-status
      :loaders="{ 'no-initial-content': [listVm.$load], ...loaders }"
      progress-absolute
      :fill-height="fillHeight"
    >
      <v-table
        style="--v-table-header-height: 40px"
        :fixed-header="fillHeight || undefined"
        v-bind="tableProps"
      >
        <thead>
          <tr>
            <th
              v-for="header in headers"
              :key="'header-' + header.value"
              class="text-left"
              :class="{
                ['fixed-column-right']:
                  header.isFixed && isHorizontalScrollbarVisible,
                sortable: header.sortable,
                ['prop-' + header.prop]: !!header.prop,
                ['th-' + header.value]: !header.prop,
              }"
              @click="header.sortable && listVm.$orderByToggle(header.value)"
              @contextmenu="emit('contextmenu:header', $event, header)"
            >
              {{ header.text }}
              <v-icon v-if="listVm.$params.orderBy == header.value">
                fa fa-caret-up
              </v-icon>
              <v-icon
                v-else-if="listVm.$params.orderByDescending == header.value"
              >
                fa fa-caret-down
              </v-icon>
              <slot name="header-append" :header="header" />
            </th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(item, index) in listVm.$modelOnlyMode
              ? listVm.$modelItems
              : listVm.$items"
            :key="listVm.$modelOnlyMode ? index : (item as any).$stableId"
            @click="onRowClick($event, item)"
          >
            <slot name="item-prepend" :item="item" />
            <td
              v-for="prop in effectiveProps"
              :key="prop.name"
              :class="[
                'prop-' + prop.name,
                'c-table--type-' + prop.type,
                prop.type == 'date' && 'c-table--date-' + prop.dateKind,
                editable &&
                  (isPropReadOnly(prop, item)
                    ? 'c-table--cell-readonly'
                    : 'c-table--cell-input'),
              ]"
              class="text-xs-left"
            >
              <component
                :is="admin ? resolveAdminInputComponent(prop) : CInput"
                v-if="editable && !isPropReadOnly(prop, item)"
                :model="item"
                :for="prop"
                label=""
                hide-details="auto"
                hint=""
                density="compact"
                variant="plain"
                rows="1"
                max-rows="6"
                auto-grow
                validate-on="eager"
              >
                <!-- Rows and auto-grow for textarea inputs -->
                <component
                  :is="admin ? resolveAdminDisplayComponent(prop) : CDisplay"
                  :model="item"
                  :for="prop"
                  :model-value="(item as any)[prop.name]"
                />
              </component>

              <component
                :is="resolveAdminDisplayComponent(prop)"
                v-else-if="admin"
                class="c-table--clamp"
                :model="item"
                :for="prop"
                :model-value="(item as any)[prop.name]"
              />
              <c-display
                v-else
                class="c-table--clamp"
                :model="item"
                :for="prop"
              />
            </td>
            <slot
              name="item-append"
              :item="item"
              :isHorizontalScrollbarVisible="isHorizontalScrollbarVisible"
            />
          </tr>
        </tbody>
      </v-table>
    </c-loader-status>
  </div>
</template>

<script setup lang="ts" generic="TList extends ListViewModel = ListViewModel">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  useTemplateRef,
  watch,
} from "vue";
import { ListViewModel, ModelType, HiddenAreas } from "coalesce-vue";
import { VTable } from "vuetify/components";
import { isPropReadOnly } from "../../util";
import { useAdminOverrides } from "../../composables/useAdminOverrides";
import CInput from "../input/c-input.vue";
import CDisplay from "./c-display.vue";
import type { TableHeader } from "./c-table-header";

const props = defineProps<{
  list: TList;

  /** The names of properties on the listed items to be shown as columns. */
  props?: string[];
  admin?: boolean;
  editable?: boolean;
  extraHeaders?: Array<{ header: string; isFixed: boolean }> | Array<string>;
  loaders?: any;

  /** Additional props to pass to VTable */
  tableProps?: VTable["$props"];

  /** Fill the height given by the parent, scrolling the rows inside with the column headings pinned. */
  fillHeight?: boolean;
}>();

type ViewModelType =
  TList extends ListViewModel<any, any, infer TViewModel> ? TViewModel : never;

defineSlots<{
  ["header-append"]?(props: { header: TableHeader }): any;
  ["item-prepend"]?(props: { item: ViewModelType }): any;
  ["item-append"]?(props: {
    item: ViewModelType;
    isHorizontalScrollbarVisible: boolean;
  }): any;
}>();

const emit = defineEmits<{
  "click:item": [arg: ViewModelType];
  "contextmenu:header": [event: MouseEvent, header: TableHeader];
}>();

// Silly wrapper because using `list` directly in the template
// has Typescript bugs right now in vue-language-tools.
const listVm = computed(() => props.list);
const { resolveAdminInputComponent, resolveAdminDisplayComponent } =
  useAdminOverrides();

const cTable = useTemplateRef("cTable");
const isHorizontalScrollbarVisible = ref(false);

function checkHorizontalScrollbar() {
  const divElement = cTable.value;
  const tableElement = divElement?.querySelector("table");
  if (tableElement && divElement) {
    isHorizontalScrollbarVisible.value =
      divElement.clientWidth < tableElement.clientWidth;
  }
}

// Clamped cells get their full text as a tooltip. Only titles set here are
// removed again, so a title from a display component is left alone.
function updateClampTitles() {
  cTable.value
    ?.querySelectorAll<HTMLElement>(".c-table--clamp")
    .forEach((el) => {
      const clamped =
        el.scrollHeight > el.clientHeight + 1 ||
        el.scrollWidth > el.clientWidth + 1;
      if (clamped && (!el.title || "clampTitle" in el.dataset)) {
        el.title = el.textContent?.trim() ?? "";
        el.dataset.clampTitle = "";
      } else if (!clamped && "clampTitle" in el.dataset) {
        el.removeAttribute("title");
        delete el.dataset.clampTitle;
      }
    });
}

const resizeObserver = new ResizeObserver(() => {
  checkHorizontalScrollbar();
  updateClampTitles();
});

// A filled table keeps its size as rows load or columns change, so the ResizeObserver alone misses them.
watch(
  () => {
    const list = props.list;
    const rows = list.$modelOnlyMode ? list.$modelItems : list.$items;
    return [
      list.$load.result,
      rows,
      rows?.length,
      props.props,
      props.editable,
      props.tableProps,
    ];
  },
  () =>
    nextTick(() => {
      checkHorizontalScrollbar();
      updateClampTitles();
    }),
  { flush: "post" },
);

onMounted(() => {
  if (cTable.value) {
    resizeObserver.observe(cTable.value);
  }
  checkHorizontalScrollbar();
});

onUnmounted(() => {
  resizeObserver.disconnect();
});

const metadata = computed((): ModelType => props.list.$metadata);

const effectiveProps = computed(() => {
  if (props.props?.length) {
    return props.props
      .map((propName) => metadata.value.props[propName])
      .filter((prop) => !!prop);
  }

  return Object.values(metadata.value.props).filter(
    (p) => p.hidden === undefined || (p.hidden & HiddenAreas.List) == 0,
  );
});

const headers = computed((): TableHeader[] => {
  return [
    ...effectiveProps.value.map((o) => ({
      text: o.displayName,
      value: o.name,
      sortable: o.type != "collection",
      align: "left",
      prop: o.name,
      isFixed: false,
    })),
    ...(props.extraHeaders || []).map((h) => {
      if (typeof h === "string") {
        return {
          text: h,
          value: h,
          sortable: false,
          prop: undefined,
          isFixed: false,
        };
      } else {
        return {
          text: h.header,
          value: h.header,
          sortable: false,
          prop: undefined,
          isFixed: h.isFixed,
        };
      }
    }),
  ];
});

function onRowClick(event: MouseEvent, item: ViewModelType) {
  if (props.editable) return;

  // Clicks on links inside rows are not considered row clicks.
  if (event.target instanceof HTMLElement && event.target.closest("a,button")) {
    return;
  }

  // Browsers will emit a click even if the user was clicking-and-dragging to select text.
  if (window.getSelection()?.toString()) {
    return;
  }

  emit("click:item", item);
}
</script>

<style lang="scss">
.c-table {
  word-break: initial;

  img {
    // Images can come from c-display for a property with subtype `image-url`.
    max-height: 50px;
    max-width: 150px;
  }
  // Edit mode is a grid: each cell is its input, outlined by the column and row lines.
  &.c-table--editable .v-table tr {
    td {
      padding: 0px 0px;
    }
    th {
      padding: 0px 8px;
    }
    th,
    td {
      border-right: thin solid
        rgba(var(--v-border-color), var(--v-border-opacity));
    }
    // The table's own edge closes the last column.
    th:last-child,
    td:last-child {
      border-right: none;
    }
    td {
      .v-field {
        font-size: 14px;
      }
      .v-input {
        min-width: 120px;
      }
      // Room for the value beside the field's arrow or calendar icon.
      &.c-table--type-date .v-input,
      &.c-table--type-enum .v-input,
      &.c-table--type-model .v-input {
        min-width: 160px;
      }
      &.c-table--date-datetime .v-input,
      &.c-table--type-collection .v-input,
      .v-textarea {
        min-width: 200px;
      }
      &.c-table--type-boolean .v-input {
        min-width: 0;
      }
      .v-switch {
        margin-left: 16px;
      }
      .v-input__slot {
        margin-bottom: 0px;
      }
      // Plain fields keep top padding for a floating label; these cells have none.
      // The append icons below get the same padding, to stay level with the text.
      .v-field__input {
        padding: 4px 8px;
      }
      .v-field__append-inner {
        padding-top: 4px;
        padding-bottom: 4px;
        padding-right: 6px;
      }
      .v-select__selection {
        min-width: 0;
      }
      .v-select__selection-text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .v-input__details {
        padding: 0 8px 4px;
      }

      textarea {
        line-height: 1.1;
      }
      // Vuetify fades the top of a textarea to make room for a floating label, which these cells don't have.
      .v-textarea .v-field__input {
        mask-image: none;
        -webkit-mask-image: none;
      }
    }
    // The field fills its cell, even one another column has made taller, so a click anywhere in the cell reaches it.
    // A cell's own height is what lets its contents' 100% resolve to the row's height.
    td.c-table--cell-input {
      height: 1px;

      > .v-input,
      > .v-input > .v-input__control,
      > .v-input > .v-input__control > .v-field {
        height: 100%;
      }
      > .v-input > .v-input__control > .v-field {
        align-items: center;
      }
    }
    td.c-table--cell-input:focus-within {
      box-shadow: inset 0 0 0 2px rgb(var(--v-theme-primary));
    }
    td.c-table--cell-input:has(.v-input--error) {
      box-shadow: inset 0 0 0 1px rgb(var(--v-theme-error));
      &:focus-within {
        box-shadow: inset 0 0 0 2px rgb(var(--v-theme-error));
      }
    }
    td.c-table--cell-readonly {
      background: rgba(var(--v-theme-on-surface), 0.04);
    }
    td:not(.c-admin-table--actions) > *:not(.v-input) {
      display: block;
      padding: 10px 8px;
    }
    // Read-only values stay one line, like the inputs beside them. The full text is in the tooltip.
    // Margin, not padding: the clamp clips at its padding edge, which would show part of the next line.
    td.c-table--cell-readonly > .c-table--clamp {
      display: -webkit-box;
      -webkit-line-clamp: 1;
      line-clamp: 1;
      padding: 0;
      margin: 10px 8px;
    }
  }

  th {
    vertical-align: bottom;
    .v-icon {
      font-size: 16px;
    }
  }

  // A cell's min-content width is its longest unbreakable run, so one long value
  // would otherwise widen its column without limit. max-width caps that, and
  // break-word (unlike anywhere) still leaves ordinary words whole.
  // Short values stay on one line; text gets enough width not to stack a word per line.
  &:not(.c-table--editable) {
    td.c-table--type-date,
    td.c-table--type-number,
    td.c-table--type-enum {
      white-space: nowrap;
    }
    td.c-table--type-string,
    td.c-table--type-model {
      > .c-table--clamp {
        min-width: 12ch;
      }
    }
  }

  .c-table--clamp {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
    max-width: 48ch;
    overflow-wrap: break-word;
    // Inline and clipped, it would sit on the baseline with descender space below.
    vertical-align: top;
  }

  // Compact rows stay one line high.
  .v-table--density-compact {
    th,
    td {
      white-space: nowrap;
    }
    .c-table--clamp {
      -webkit-line-clamp: 1;
      line-clamp: 1;
    }
  }
  &.c-table--fill {
    display: flex;
    flex-direction: column;
    flex: 1 1 0;
    min-height: 0;

    .v-table {
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .v-table__wrapper {
      flex: 1 1 0;
      min-height: 0;
    }
    thead th.fixed-column-right {
      z-index: 3;
    }
  }

  .fixed-column-right {
    position: sticky;
    right: 0;
    background: color-mix(
      in srgb,
      rgb(var(--v-theme-surface)) 70%,
      transparent
    );
    backdrop-filter: blur(12px);
    .v-theme--dark & {
      background: color-mix(
        in srgb,
        rgb(var(--v-theme-surface)) 85%,
        transparent
      );
      backdrop-filter: blur(12px) brightness(3);
    }
    box-shadow: -2px 2px 4px 0px rgba(0, 0, 0, 0.4);
  }
  th.fixed-column-right {
    border-top-left-radius: 8px;
  }
}

// Workaround https://bugzilla.mozilla.org/show_bug.cgi?id=1803813
@-moz-document url-prefix() {
  *:has(.fixed-column-right) {
    border-radius: 0 !important;
  }
}
</style>
