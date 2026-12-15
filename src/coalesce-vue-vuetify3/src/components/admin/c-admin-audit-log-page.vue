<template>
  <v-container
    fluid
    class="c-admin-audit-log-page"
    :class="{
      'c-admin-audit-log-page--fill c-admin-page--fill': props.fillHeight,
    }"
  >
    <c-admin-page-header
      v-if="props.titlePlacement == 'page'"
      :title="listVm.$metadata.displayName"
    />
    <v-card
      class="c-admin-audit-log-page--card"
      :class="surface.class"
      :variant="surface.variant"
    >
      <c-admin-table-toolbar
        :list="listVm"
        :color="props.color"
        :density="props.density"
        :title-placement="props.titlePlacement"
        pagination="footer"
        :layout="[
          ['title', 'divider', 'reload', 'spacer', 'page-arrows'],
          ['filters'],
        ]"
      >
        <template #part-filters>
          <v-defaults-provider
            :defaults="{
              global: {
                hideDetails: 'auto',
                density: 'compact',
                variant: 'outlined',
                clearable: true,
                persistentClear: true,
              },
            }"
          >
            <div class="c-audit-logs--filters">
              <!-- The combobox counts "" as a selection and floats its label. -->
              <v-combobox
                :model-value="filter.type || null"
                :items="
                  Object.values($coalesce.metadata.types)
                    .filter((t) => 'controllerRoute' in t)
                    .map((t) => t.name)
                "
                label="Entity Type"
                class="c-audit-logs--filter-type"
                @update:model-value="filter.type = $event ?? ''"
                :clearable="!!filter.type"
                :list-props="{ density: 'compact' }"
                @click:clear="$nextTick(() => delete filter.type)"
              />

              <v-text-field
                v-model="filter.keyValue"
                label="Key Value"
                class="c-audit-logs--filter-key"
                @click:clear="$nextTick(() => (filter.keyValue = ''))"
              />

              <c-input
                v-model="filter.state"
                :for="listVm.$metadata.props.state"
                class="c-audit-logs--filter-state"
                @click:clear="$nextTick(() => (filter.state = ''))"
              />

              <c-select
                v-if="userPropMeta && 'foreignKey' in userPropMeta"
                v-model:key-value="filter[userPropMeta.foreignKey.name]"
                :for="userPropMeta"
                clearable
                class="c-audit-logs--filter-user"
                @click:clear="
                  $nextTick(
                    () => (filter[(userPropMeta as any).foreignKey.name] = ''),
                  )
                "
              />
            </div>
          </v-defaults-provider>
        </template>
      </c-admin-table-toolbar>

      <v-card-text class="c-admin-audit-log-page--body c-admin-grid">
        <c-loader-status
          :loaders="{
            'no-initial-content no-error-content': [listVm.$load],
          }"
          progress-absolute
          :fill-height="props.fillHeight"
        >
          <v-table
            class="c-audit-logs--table"
            :fixed-header="props.fillHeight || undefined"
            :density="props.density == 'compact' ? 'compact' : undefined"
          >
            <thead>
              <tr>
                <th class="c-audit-logs--column-user-date">By/Date</th>
                <th class="c-audit-logs--column-entity">Entity</th>
                <th class="c-audit-logs--column-details">Details</th>
                <th class="c-audit-logs--column-properties">Properties</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(auditLog, index) in items" :key="auditLog.id!">
                <td class="c-audit-logs--column-user-date">
                  <c-display
                    v-if="userPropMeta"
                    :model="auditLog"
                    element="div"
                    :for="userPropMeta.name"
                    class="text-no-wrap"
                  />
                  <c-display
                    :model="auditLog"
                    element="div"
                    for="date"
                    class="text-no-wrap text-caption"
                    format="M/dd/yy h:mm:ss a z"
                    :title="
                      [
                        propDisplay(auditLog, 'date', {
                          format: {
                            format: 'yyyy-MM-dd HH:mm:ss.SSS z',
                          },
                        }),
                        propDisplay(auditLog, 'date', {
                          format: {
                            format: 'yyyy-MM-dd HH:mm:ss.SSS z',
                            timeZone: 'UTC',
                          },
                        }),
                        (auditLog.date!.valueOf() / 1000).toFixed(3) +
                          ' (Unix Seconds)',
                      ].join('\n')
                    "
                  />
                  <pre
                    :class="timeDiffClass(auditLog, items[index + 1])"
                    title="Time delta from the preceding row"
                    v-text="timeDiff(auditLog, items[index + 1])"
                  ></pre>
                </td>

                <td class="c-audit-logs--column-entity">
                  <pre title="Entity Type">{{ auditLog.type }}</pre>
                  <pre class="c-audit-logs--entity-key" title="Entity Key">{{
                    auditLog.keyValue
                  }}</pre>
                  <div
                    v-if="auditLog.description"
                    class="c-audit-logs--entry-desc text-grey"
                    v-text="auditLog.description"
                  ></div>
                </td>

                <td
                  class="c-audit-logs--column-details c-audit-logs--row-detail"
                >
                  <slot name="row-detail" :item="auditLog">
                    <table>
                      <tbody>
                        <tr class="prop-state">
                          <td>Change:</td>
                          <td><c-display :model="auditLog" for="state" /></td>
                        </tr>
                        <tr
                          v-for="propMeta in otherProps"
                          :key="auditLog.id! + '-prop-' + propMeta.name!"
                          :class="'prop-' + propMeta.name"
                        >
                          <td>{{ propMeta.displayName }}:</td>
                          <td>
                            <c-display
                              :model="auditLog"
                              :for="propMeta"
                              class="text-grey"
                            />
                          </td>
                        </tr>
                        <slot name="row-detail-append" :item="auditLog" />
                      </tbody>
                    </table>
                  </slot>
                </td>

                <td
                  class="c-audit-logs--column-properties c-audit-logs--row-properties"
                >
                  <table>
                    <thead>
                      <tr>
                        <th class="c-audit-logs--property-name">Property</th>
                        <th>Old</th>
                        <th>New</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="prop in auditLog.properties" :key="prop.id!">
                        <td class="c-audit-logs--property-name">
                          {{ prop.propertyName }}
                        </td>
                        <td
                          class="c-audit-logs--property-value c-audit-logs--property-old"
                        >
                          <div class="c-audit-logs--property-value-clamp">
                            <div
                              v-observe-overflow
                              :data-value-key="prop.id + '-old'"
                              class="c-audit-logs--property-value-preview"
                              :class="{
                                'c-audit-logs--property-value-preview--overflowing':
                                  overflowingValues.has(prop.id + '-old'),
                              }"
                            >
                              {{ prop.oldValue }}

                              <span
                                v-if="prop.oldValueDescription"
                                class="c-audit-logs--property-value-desc text-grey"
                              >
                                ({{ prop.oldValueDescription }})
                              </span>
                            </div>
                            <button
                              v-if="overflowingValues.has(prop.id + '-old')"
                              type="button"
                              class="c-audit-logs--property-value-more"
                              @click="showValues(auditLog, prop)"
                            >
                              Show more
                            </button>
                          </div>
                        </td>
                        <td
                          class="c-audit-logs--property-value c-audit-logs--property-new"
                        >
                          <div class="c-audit-logs--property-value-clamp">
                            <div
                              v-observe-overflow
                              :data-value-key="prop.id + '-new'"
                              class="c-audit-logs--property-value-preview"
                              :class="{
                                'c-audit-logs--property-value-preview--overflowing':
                                  overflowingValues.has(prop.id + '-new'),
                              }"
                            >
                              {{ prop.newValue }}

                              <span
                                v-if="prop.newValueDescription"
                                class="c-audit-logs--property-value-desc text-grey"
                              >
                                ({{ prop.newValueDescription }})
                              </span>
                            </div>
                            <button
                              v-if="overflowingValues.has(prop.id + '-new')"
                              type="button"
                              class="c-audit-logs--property-value-more"
                              @click="showValues(auditLog, prop)"
                            >
                              Show more
                            </button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </v-table>
        </c-loader-status>
      </v-card-text>

      <c-list-pagination
        :list="listVm"
        class="c-admin-audit-log-page--footer c-admin-footer"
      />
    </v-card>

    <v-dialog v-model="valuesDialog" max-width="1400" scrollable>
      <v-card v-if="valuesDialogItem" class="c-audit-logs--values-dialog">
        <c-admin-dialog-header
          :title="valuesDialogItem.prop.propertyName ?? ''"
          :subtitle="`${valuesDialogItem.log.type} ${valuesDialogItem.log.keyValue}`"
          @close="valuesDialog = false"
        />
        <v-card-text class="c-audit-logs--values-dialog-body">
          <div
            v-for="side in ['old', 'new'] as const"
            :key="side"
            class="c-audit-logs--values-dialog-pane"
          >
            <div class="c-audit-logs--values-dialog-label">
              {{ side == "old" ? "Old" : "New" }}
            </div>
            <div class="c-audit-logs--values-dialog-value">
              {{ valuesDialogItem.prop[`${side}Value`] }}

              <span
                v-if="valuesDialogItem.prop[`${side}ValueDescription`]"
                class="text-grey"
              >
                ({{ valuesDialogItem.prop[`${side}ValueDescription`] }})
              </span>
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  reactive,
  ref,
  shallowRef,
  toRaw,
  type Directive,
} from "vue";
import {
  adminSurface,
  useAdminDefaults,
  type AdminDensity,
  type AdminTitlePlacement,
  type AdminVariant,
} from "../../composables/useAdminDefaults";
import CAdminPageHeader from "./c-admin-page-header.vue";
import CAdminTableToolbar from "./c-admin-table-toolbar.vue";
import CAdminDialogHeader from "./c-admin-dialog-header.vue";
import { isShownAsNavigation } from "./util";
import { differenceInMilliseconds } from "date-fns";
import {
  HiddenAreas,
  ListViewModel,
  ModelApiClient,
  ModelReferenceNavigationProperty,
  ModelType,
  propDisplay,
  useBindToQueryString,
  ViewModel,
} from "coalesce-vue";

interface AuditLogBase {
  $metadata: ModelType;
  id: number | null;
  type: string | null;
  keyValue: string | null;
  description: string | null;
  date: Date | null;
  state: number | null;
  properties: {
    $metadata: ModelType;
    id: number | null;
    parentId: number | null;
    propertyName: string | null;
    oldValue: string | null;
    oldValueDescription: string | null;
    newValue: string | null;
    newValueDescription: string | null;
  }[];
}

type AuditLogViewModel = ViewModel<AuditLogBase> & AuditLogBase;
type AuditLogListViewModel = ListViewModel<
  AuditLogBase,
  ModelApiClient<AuditLogBase>,
  AuditLogViewModel
>;

const rawProps = withDefaults(
  defineProps<{
    type?: string;
    color?: string;
    list?: AuditLogListViewModel;
    userProp?: string;

    /** How the card around the log looks. */
    variant?: AdminVariant;
    density?: AdminDensity;
    /** Where the title goes: the toolbar, a header above the card, or nowhere. */
    titlePlacement?: AdminTitlePlacement;
    /** Fill the window below the app bar, scrolling the entries inside with the column headings pinned. */
    fillHeight?: boolean;
  }>(),
  {
    color: "primary",
    variant: "outlined",
    density: "default",
    titlePlacement: "toolbar",
    fillHeight: false,
  },
);
const props = useAdminDefaults(rawProps, "CAdminAuditLogPage");
const surface = computed(() => adminSurface(props.variant));

let listVm: AuditLogListViewModel;
if (props.list) {
  listVm = props.list!;
} else {
  if (!props.type) {
    throw Error(
      "c-admin-audit-log-page: If prop `list` is not provided, `type` is required.",
    );
  } else if (!ListViewModel.typeLookup![props.type]) {
    throw Error(
      `No model named ${props.type} is registered to ListViewModel.typeLookup`,
    );
  }
  listVm = new ListViewModel.typeLookup![props.type]() as any;
  listVm.$load.setConcurrency("cancel");
  listVm.$modelOnlyMode = true;
  // A pageSize in the URL still wins.
  if (props.fillHeight) listVm.$params.pageSize = 25;
}

const items = computed(() =>
  listVm.$modelOnlyMode ? toRaw(listVm.$modelItems) : listVm.$items,
);

const userPropMeta = computed(() => {
  if (props.userProp) {
    const prop = listVm.$metadata.props[props.userProp];
    if (prop) {
      return prop;
    }
  }

  return (
    Object.values(listVm.$metadata.props)
      .filter(
        (p): p is ModelReferenceNavigationProperty =>
          p.role == "referenceNavigation",
      )
      // FUTURE: Could there be other props that we detect as representing a user?
      .filter((p) =>
        ["user", "createdby", "changedby"].some((needle) =>
          p.name.toLowerCase().includes(needle),
        ),
      )[0]
  );
});

const otherProps = computed(() => {
  return Object.values(listVm.$metadata.props).filter(
    (p) =>
      ((p.hidden || 0) & HiddenAreas.List) != HiddenAreas.List &&
      p != userPropMeta.value &&
      ![
        "id",
        "type",
        "keyValue",
        "date",
        "state",
        "properties",
        "description",
      ].includes(p.name) &&
      !isShownAsNavigation(p),
  );
});

function timeDiff(current: AuditLogBase, older?: AuditLogBase) {
  if (!older) return "";
  let ms = differenceInMilliseconds(current.date!, older.date!);
  const positive = ms >= 0;
  ms = Math.abs(ms);

  const totalSec = ms / 1000;
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec - hours * 3600) / 60);
  const seconds = totalSec - hours * 3600 - minutes * 60;

  return (
    (positive ? "+" : "-") +
    (hours > 0 ? hours + "h " : "") +
    (hours > 0 || minutes > 0 ? minutes + "m " : "") +
    seconds.toFixed(2) +
    "s"
  );
}

function timeDiffClass(current: AuditLogBase, older?: AuditLogBase) {
  if (!older) return "";
  const diff = current.date!.valueOf() - (older?.date ?? 0).valueOf();
  return diff == 0 ? "text-grey" : diff > 0 ? "text-success" : "text-error";
}

type AuditLogProperty = AuditLogBase["properties"][number];

const valuesDialog = ref(false);
const valuesDialogItem = shallowRef<{
  log: AuditLogBase;
  prop: AuditLogProperty;
}>();

function showValues(log: AuditLogBase, prop: AuditLogProperty) {
  valuesDialogItem.value = { log, prop };
  valuesDialog.value = true;
}

const overflowingValues = reactive(new Set<string>());

const overflowObserver = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    const el = target as HTMLElement;
    const key = el.dataset.valueKey!;
    if (el.scrollHeight > el.clientHeight) overflowingValues.add(key);
    else overflowingValues.delete(key);
  }
});
onBeforeUnmount(() => overflowObserver.disconnect());

const vObserveOverflow: Directive<HTMLElement> = {
  mounted: (el) => overflowObserver.observe(el),
  beforeUnmount: (el) => {
    overflowObserver.unobserve(el);
    overflowingValues.delete(el.dataset.valueKey!);
  },
};

const filter = (listVm.$params.filter = reactive({
  type: "",
  keyValue: "",
  state: "",
}) as { [s: string]: string });

useBindToQueryString(filter, "type");
useBindToQueryString(filter, "keyValue");
useBindToQueryString(filter, "state");
useBindToQueryString(listVm.$params, "page", { parse: parseInt });
useBindToQueryString(listVm.$params, "pageSize", { parse: parseInt });

if (userPropMeta.value && "foreignKey" in userPropMeta.value) {
  const fkName = userPropMeta.value.foreignKey.name;
  filter[fkName] = "";
  useBindToQueryString(filter, fkName, { queryKey: "user" });
}

listVm.$load();
listVm.$useAutoLoad();

defineExpose({
  /** Support for common convention of exposing 'pageTitle' from router-view hosted components. */
  pageTitle: "Audit Logs",
});
</script>

<style lang="scss">
@use "../../variables" as *;

@mixin small {
  font-size: 0.75rem;
  font-weight: 400;
  letter-spacing: 0.0333333333em;
  line-height: 1rem;
}

.c-admin-audit-log-page {
  .c-admin-audit-log-page--body {
    padding: 0;
  }
  .c-admin-audit-log-page--footer {
    flex: none;
  }

  &.c-admin-audit-log-page--fill {
    .c-admin-audit-log-page--body {
      @include fill-height;
    }
    .c-audit-logs--table {
      @include fill-height-table;
    }
    .c-loader-status--content > :not(.c-audit-logs--table) {
      flex: none;
    }
  }
}

.c-audit-logs--filters {
  display: flex;
  flex-wrap: wrap;
  flex: 1 1 auto;
  gap: 8px 16px;

  .c-audit-logs--filter-type,
  .c-audit-logs--filter-key {
    width: 150px;
  }
  .c-audit-logs--filter-state {
    min-width: 210px;
    max-width: 210px;
  }
  .c-audit-logs--filter-user {
    width: 240px;
  }
}
.c-audit-logs--entity-key {
  display: inline-block;
  vertical-align: top;
  white-space: break-spaces;
}

.c-audit-logs--table {
  // The same heading height as c-table.
  &.v-table {
    --v-table-header-height: 40px;
  }

  &.v-table > .v-table__wrapper > table > tbody > tr > td {
    padding-top: 4px;
    padding-bottom: 4px;
  }
  th {
    vertical-align: bottom;
  }
  td {
    vertical-align: top;
    pre {
      margin: 0;
    }
  }
}

.c-audit-logs--column-details {
  min-width: 280px;
}
.c-audit-logs--column-entity {
  min-width: 180px;
}

.c-audit-logs--row-detail {
  @include small;
  font-family: monospace;
  table {
    td {
      white-space: pre-wrap;
      vertical-align: top;
      padding: 0 2px;

      &:first-child {
        white-space: nowrap;
        text-align: right;
      }
    }
  }
}

.c-audit-logs--entry-desc {
  @include small;
}

.c-audit-logs--row-properties table {
  @include small;
  table-layout: fixed;
  border-spacing: 0;
  width: 100%;
  text-align: left;

  min-width: 500px;

  .c-audit-logs--property-name {
    width: 170px;
  }
  .c-audit-logs--property-value {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    overflow: auto;
    min-width: 100px;
  }
  .c-audit-logs--property-value-clamp {
    position: relative;
  }
  .c-audit-logs--property-value-preview {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
  }
  // Fades the end of the last line under Show more, whatever the background.
  .c-audit-logs--property-value-preview--overflowing {
    mask-image:
      linear-gradient(#000, #000),
      linear-gradient(
        to right,
        #000 calc(100% - 7em),
        transparent calc(100% - 5em)
      );
    mask-size:
      100% calc(100% - 1lh),
      100% 1lh;
    mask-position: top, bottom;
    mask-repeat: no-repeat;
  }
  .c-audit-logs--property-value-more {
    position: absolute;
    right: 0;
    bottom: 0;
    line-height: 1lh;
    color: LinkText;
    background: none;
    border: none;
    font: inherit;
    padding: 0;
    // The cell keeps whitespace for the values; here it would indent the text by a space.
    white-space: normal;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
    }
  }

  th,
  td {
    padding: 1px 6px;
    line-height: 1.25rem;
  }
  th {
    border-bottom: 1px solid
      color-mix(in srgb, rgb(var(--v-theme-on-surface)) 15%, transparent);
  }
  tr:not(:last-child) td {
    border-bottom: 1px solid
      color-mix(in srgb, rgb(var(--v-theme-on-surface)) 5%, transparent);
  }
  tr:hover td {
    background: rgba(var(--v-border-color), var(--v-hover-opacity));
  }
}

.c-audit-logs--values-dialog-body.v-card-text {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: minmax(0, 1fr);
  gap: 16px;
  overflow: hidden;

  @media (max-width: 800px) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: repeat(2, minmax(0, 1fr));
  }
}
.c-audit-logs--values-dialog-pane {
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.c-audit-logs--values-dialog-label {
  flex: none;
  margin-bottom: 6px;
  font-weight: bold;
  font-size: 14px;
}
.c-audit-logs--values-dialog-value {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 12px 14px;
  border-radius: 8px;
  background: rgba(var(--v-theme-on-surface), 0.04);
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
