<template>
  <v-container
    fluid
    class="c-admin-audit-log-page"
    :class="{ 'c-admin-audit-log-page--fill': props.fillHeight }"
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
      <v-toolbar
        extended
        class="c-admin-table-toolbar"
        :class="toolbar.class"
        :style="toolbar.style"
        :density="props.density == 'compact' ? 'compact' : 'comfortable'"
        :color="toolbar.color"
      >
        <template v-if="props.titlePlacement == 'toolbar'">
          <v-toolbar-title
            class="c-admin-table-toolbar--model-name hidden-xs-only"
          >
            {{ listVm.$metadata.displayName }}
          </v-toolbar-title>

          <v-divider class="hidden-xs-only mx-4" vertical></v-divider>
        </template>

        <v-btn
          class="c-admin-table-toolbar--button-reload"
          variant="text"
          @click="listVm.$load()"
        >
          <v-icon start>$loading</v-icon>
          <span class="hidden-sm-and-down">Reload</span>
        </v-btn>

        <v-spacer></v-spacer>

        <span class="c-admin-table-toolbar--range hidden-sm-and-down">
          Showing <c-list-range-display :list="listVm" />
        </span>

        <v-spacer></v-spacer>

        <c-list-page class="c-admin-table-toolbar--page" :list="listVm" />

        <template #extension>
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
              <v-combobox
                v-model="filter.type"
                :items="
                  Object.values($coalesce.metadata.types)
                    .filter((t) => 'controllerRoute' in t)
                    .map((t) => t.name)
                "
                label="Entity Type"
                style="width: 150px"
                :clearable="!!filter.type"
                :list-props="{ density: 'compact' }"
                @click:clear="$nextTick(() => delete filter.type)"
              />

              <v-text-field
                v-model="filter.keyValue"
                label="Key Value"
                style="width: 150px"
                @click:clear="$nextTick(() => (filter.keyValue = ''))"
              />

              <c-input
                v-model="filter.state"
                :for="listVm.$metadata.props.state"
                style="min-width: 210px; max-width: 210px"
                @click:clear="$nextTick(() => (filter.state = ''))"
              />

              <c-select
                v-if="userPropMeta && 'foreignKey' in userPropMeta"
                v-model:key-value="filter[userPropMeta.foreignKey.name]"
                :for="userPropMeta"
                clearable
                style="width: 240px"
                @click:clear="
                  $nextTick(
                    () => (filter[(userPropMeta as any).foreignKey.name] = ''),
                  )
                "
              />
            </div>
          </v-defaults-provider>

          <v-spacer></v-spacer>
          <c-list-page-size :list="listVm" />
        </template>
      </v-toolbar>

      <v-card-text class="c-admin-audit-log-page--body">
        <c-loader-status
          :loaders="{
            'no-initial-content no-error-content': [listVm.$load],
          }"
          progress-absolute
          :fill="props.fillHeight"
        >
          <v-table
            class="c-audit-logs--table"
            :class="'c-audit-logs--header-' + props.headerStyle"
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
                    class="text-no-wrap text-caption d-block"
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
                  <pre
                    style="
                      white-space: break-spaces;
                      display: inline-block;
                      vertical-align: top;
                    "
                    title="Entity Key"
                    >{{ auditLog.keyValue }}</pre
                  >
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
                          {{ prop.oldValue }}

                          <span
                            v-if="prop.oldValueDescription"
                            class="c-audit-logs--property-value-desc text-grey"
                          >
                            ({{ prop.oldValueDescription }})
                          </span>
                        </td>
                        <td
                          class="c-audit-logs--property-value c-audit-logs--property-old"
                        >
                          {{ prop.newValue }}

                          <span
                            v-if="prop.newValueDescription"
                            class="c-audit-logs--property-value-desc text-grey"
                          >
                            ({{ prop.newValueDescription }})
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </v-table>

          <v-divider />
          <c-list-pagination :list="listVm" class="mt-4" />
        </c-loader-status>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { computed, reactive, toRaw } from "vue";
import {
  adminSurface,
  adminToolbarColor,
  useAdminDefaults,
  type AdminDensity,
  type AdminHeaderStyle,
  type AdminTitlePlacement,
  type AdminToolbarVariant,
  type AdminVariant,
} from "../../composables/useAdminDefaults";
import CAdminPageHeader from "./c-admin-page-header.vue";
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

    /** The card's surface. */
    variant?: AdminVariant;
    /** A solid toolbar in `color`, or a tint of it. */
    toolbarVariant?: AdminToolbarVariant;
    density?: AdminDensity;
    /** Where the title goes: the toolbar, a header above the card, or nowhere. */
    titlePlacement?: AdminTitlePlacement;
    /** The look of the column headings. */
    headerStyle?: AdminHeaderStyle;
    /** Fill the window below the app bar, scrolling the entries inside with the column headings pinned. */
    fillHeight?: boolean;
  }>(),
  {
    color: "primary",
    variant: "outlined",
    toolbarVariant: "flat",
    density: "default",
    titlePlacement: "toolbar",
    headerStyle: "tinted",
    fillHeight: false,
  },
);
const props = useAdminDefaults(rawProps, "CAdminAuditLogPage");
const surface = computed(() => adminSurface(props.variant));
const toolbar = computed(() =>
  adminToolbarColor(props.color, props.toolbarVariant),
);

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
      (p.role !== "foreignKey" || !p.navigationProp),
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
@mixin small {
  font-size: 0.75rem !important;
  font-weight: 400;
  letter-spacing: 0.0333333333em !important;
  line-height: 1rem;
}

.c-admin-audit-log-page {
  .c-admin-audit-log-page--body {
    padding: 0;
  }
  .c-audit-logs--header-tinted thead th,
  .c-audit-logs--header-caps thead th {
    font-weight: 600 !important;
  }
  .c-audit-logs--header-tinted thead th {
    background-color: rgba(var(--v-theme-on-surface), 0.045);
  }
  .c-audit-logs--header-caps thead th {
    font-size: 11px !important;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  &.c-admin-audit-log-page--fill {
    display: flex;
    flex-direction: column;
    height: calc(
      100dvh - var(--v-layout-top, 0px) - var(--v-layout-bottom, 0px)
    );

    > * {
      flex: none;
    }
    > .c-admin-audit-log-page--card,
    .c-admin-audit-log-page--body {
      display: flex;
      flex-direction: column;
      flex: 1 1 0;
      min-height: 0;
    }
    .c-audit-logs--table {
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .c-audit-logs--table > .v-table__wrapper {
      flex: 1 1 0;
      min-height: 0;
    }
    .c-loader-status--content > :not(.c-audit-logs--table) {
      flex: none;
    }
    .c-audit-logs--header-tinted thead th {
      background-color: rgb(var(--v-theme-surface));
      background-image: linear-gradient(
        rgba(var(--v-theme-on-surface), 0.045),
        rgba(var(--v-theme-on-surface), 0.045)
      );
    }
  }
}

.c-audit-logs--filters {
  display: flex;
  flex-wrap: nowrap;
  flex-grow: 1;
  column-gap: 16px;
  margin: 0 16px;
}

.c-audit-logs--table {
  --v-table-header-height: auto !important;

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
    overflow: auto;
    min-width: 100px;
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
    background: rgba(0, 0, 0, 0.1);
  }
}
</style>
