<template>
  <div class="c-method c-admin-form" :class="{ 'c-method--fill': fillHeight }">
    <div
      class="c-method--section c-method--form c-admin-form--rows"
      :class="{ 'c-method--params': filteredParams.length }"
    >
      <div
        v-for="param in filteredParams"
        :key="param.name"
        class="c-admin-form--row"
        :class="'param-' + param.name"
      >
        <div class="c-admin-form--label">{{ param.displayName }}</div>
        <div class="c-admin-form--value">
          <component
            :is="resolveAdminInputComponent(param)"
            :model="caller"
            :for="param"
            label=""
            :aria-label="param.displayName"
            hide-details="auto"
            density="compact"
            variant="outlined"
          >
            <v-text-field
              density="compact"
              variant="outlined"
              disabled
              readonly
              :aria-label="param.displayName"
              error-messages="Data type not supported for admin page input."
            ></v-text-field>
          </component>
        </div>
      </div>

      <div class="c-admin-form--row c-method--actions">
        <div v-if="filteredParams.length" class="c-admin-form--label"></div>
        <div class="c-admin-form--value c-method--buttons">
          <template
            v-if="methodMeta.return.type == 'file' && !filteredParams.length"
          >
            <v-btn
              color="primary"
              variant="flat"
              :loading="caller.isLoading"
              @click="invoke"
            >
              <v-icon start>fa fa-fw fa-search</v-icon>
              Preview
            </v-btn>
            <v-btn
              color="primary"
              variant="flat"
              :loading="caller.isLoading"
              @click="invokeAndDownload"
            >
              <v-icon start>fa fa-fw fa-download</v-icon>
              Download
            </v-btn>
          </template>
          <v-btn
            v-else
            color="primary"
            variant="flat"
            :loading="caller.isLoading"
            @click="invoke"
          >
            Execute
          </v-btn>
        </div>
      </div>

      <div class="c-admin-form--row c-method--status-row">
        <div v-if="filteredParams.length" class="c-admin-form--label"></div>
        <c-loader-status
          class="c-admin-form--value c-method--result-status"
          :loaders="{
            'no-initial-content no-error-content no-loading-content': [caller],
          }"
          :show-success="methodMeta.return.type == 'void' || !!caller.message"
        />
      </div>

      <div
        v-if="
          methodMeta.return.type != 'void' &&
          (inlineResult || caller.result == null) &&
          caller.wasSuccessful &&
          !caller.isLoading
        "
        class="c-admin-form--row c-method--result-row"
      >
        <div class="c-admin-form--label">Result</div>
        <div
          ref="resultInline"
          class="c-admin-form--value c-method--result-inline"
        >
          <component
            :is="returnDisplay"
            v-if="caller.result != null"
            v-model="caller.result"
            element="pre"
            class="c-method--result-value"
            :for="methodMeta.return"
            :options="resultDisplayOptions"
          />
          <pre
            v-else-if="
              methodMeta.return.type == 'file' && fileDownloadKind == 'download'
            "
            class="c-method--result-value"
          >
Download started.</pre
          >
          <pre v-else class="c-method--result-null">{{
            "" + caller.result
          }}</pre>
          <v-btn
            v-if="canCopy && caller.result != null"
            v-bind="copyButton"
            @click="copyResult(resultInline)"
          />
        </div>
      </div>
    </div>

    <div
      v-if="caller.wasSuccessful && !caller.isLoading"
      class="c-method--section c-method--results"
    >
      <div
        v-if="
          methodMeta.return.type !== 'void' &&
          !inlineResult &&
          caller.result != null
        "
        class="c-method--result"
      >
        <div class="c-method--result-bar">
          <span class="c-method--result-title">Result</span>
          <span v-if="resultCount != null" class="c-method--result-count">
            {{ resultCount }} {{ resultCount == 1 ? "item" : "items" }}
          </span>
          <v-spacer />
          <v-btn
            v-if="caller.result && methodMeta.return.type == 'file'"
            color="primary"
            :loading="caller.isLoading"
            size="small"
            variant="text"
            prepend-icon="fa fa-download"
            @click="downloadFileResult"
          >
            Save to Disk
          </v-btn>
          <v-btn
            v-else-if="canCopy && caller.result != null"
            v-bind="copyButton"
            @click="copyResult(resultBody)"
          />
        </div>

        <div ref="resultBody" class="c-method--result-body">
          <div v-if="caller.result && methodMeta.return.type == 'file'">
            <pre
              >{{ caller.result.name }} • {{ caller.result.type }} • {{
                caller.result.size.toLocaleString()
              }} bytes</pre
            >

            <template
              v-if="
                fileDownloadKind == 'preview' && 'getResultObjectUrl' in caller
              "
            >
              <img
                v-if="caller.result.type.indexOf('image') >= 0"
                :src="caller.getResultObjectUrl(instance.proxy)"
                :alt="caller.result.name"
                class="c-method--result-preview"
              />
              <video
                v-else-if="caller.result.type.indexOf('video') >= 0"
                :src="caller.getResultObjectUrl(instance.proxy)"
                :alt="caller.result.name"
                class="c-method--result-preview"
                controls
              />
              <pre v-else class="c-method--result-preview">
Unable to show preview.</pre
              >
            </template>
          </div>

          <v-table
            v-else-if="caller.result != null && resultShape == 'table'"
            density="compact"
            class="c-method--result-table"
          >
            <thead>
              <tr>
                <th v-for="p in resultProps" :key="p.name">
                  {{ p.displayName }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, i) in caller.result" :key="i">
                <td
                  v-for="(p, j) in resultProps"
                  :key="p.name"
                  :class="'prop-' + p.name"
                >
                  <router-link
                    v-if="j == 0 && itemRoute(item)"
                    :to="itemRoute(item)!"
                  >
                    <component
                      :is="resolveAdminDisplayComponent(p)"
                      :model="item"
                      :for="p"
                    />
                  </router-link>
                  <component
                    :is="resolveAdminDisplayComponent(p)"
                    v-else
                    :model="item"
                    :for="p"
                  />
                </td>
              </tr>
            </tbody>
          </v-table>

          <div
            v-else-if="caller.result != null && resultShape == 'record'"
            class="c-admin-form--rows c-method--result-record"
          >
            <div
              v-for="p in resultProps"
              :key="p.name"
              class="c-admin-form--row"
              :class="'prop-' + p.name"
            >
              <div class="c-admin-form--label">{{ p.displayName }}</div>
              <div class="c-admin-form--value">
                <component
                  :is="resolveAdminDisplayComponent(p)"
                  :model="caller.result"
                  :for="p"
                />
              </div>
            </div>
          </div>

          <component
            :is="returnDisplay"
            v-else-if="caller.result != null"
            v-model="caller.result"
            element="pre"
            class="c-method--result-value"
            :for="methodMeta.return"
            :options="resultDisplayOptions"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script
  lang="ts"
  setup
  generic="TModel extends ViewModel | ListViewModel | ServiceViewModel"
>
import { computed, ref, getCurrentInstance, inject, useTemplateRef } from "vue";
import {
  ViewModel,
  ListViewModel,
  ServiceViewModel,
  HiddenAreas,
} from "coalesce-vue";
import { routerKey } from "vue-router";
import type {
  Model,
  Property,
  Value,
  DisplayOptions,
  AnyArgCaller,
  ItemApiState,
  ItemApiStateWithArgs,
  Method,
} from "coalesce-vue";
import { MethodForSpec } from "../c-metadata-component";
import { useAdminOverrides } from "../../composables/useAdminOverrides";
import { coalesceVuetifyKey } from "../../install";
import CAdminDisplay from "./c-admin-display.vue";
import { getAdminItemRoute, isShownAsNavigation } from "./util";

defineOptions({
  name: "c-admin-method",
});

const resultDisplayOptions = {
  collection: {
    enumeratedItemsMax: Infinity,
    enumeratedItemsSeparator: "\n",
  },
} as DisplayOptions;

const props = defineProps<{
  /** An object owning the method that is specified by the `for` prop. */
  model: TModel;

  /** A metadata specifier for the method being bound. One of:
   * * A string with the name of the method belonging to `model`. E.g. `"myMethod"`.
   * * A direct reference to the metadata object. E.g. `model.$metadata.methods.myMethod`.
   */
  for: MethodForSpec<TModel>;

  autoReloadModel?: boolean;

  /** Fill the height given by the parent, scrolling the result under the inputs. */
  fillHeight?: boolean;
}>();

const fileDownloadKind = ref<"preview" | "download">("preview");
const instance = getCurrentInstance()!;
const { resolveAdminInputComponent, resolveAdminDisplayComponent } =
  useAdminOverrides();

const methodMeta = computed((): Method => {
  const modelMeta = props.model.$metadata;
  const meta =
    typeof props.for == "string" ? modelMeta.methods[props.for] : props.for;

  if (meta && "params" in meta) {
    return meta;
  }
  throw Error("`c-method` requires metadata for a method.");
});

const filteredParams = computed(() => {
  return Object.values(methodMeta.value.params).filter((p) => !p.source);
});

const caller = computed((): AnyArgCaller => {
  const caller = (viewModel.value as any)[methodMeta.value.name];
  if (!caller)
    throw Error(
      `Method '${methodMeta.value.name}' doesn't exist on provided model.`,
    );
  return caller;
});

const viewModel = computed((): TModel => {
  if (props.model instanceof ViewModel) return props.model;
  if (props.model instanceof ListViewModel) return props.model;
  if (props.model instanceof ServiceViewModel) return props.model;
  throw Error("c-method: prop `model` is required, and must be a ViewModel.");
});

// A void return has no display; this is only read when there's a result.
const returnDisplay = computed(() =>
  resolveAdminDisplayComponent(methodMeta.value.return as Value),
);

const resultType = computed(() => {
  const ret = methodMeta.value.return;
  return ret.type == "collection" ? ret.itemType : ret;
});

const resultShape = computed(() => {
  if (returnDisplay.value !== CAdminDisplay) return "text";
  const type = resultType.value.type;
  if (type != "model" && type != "object") return "text";
  return methodMeta.value.return.type == "collection" ? "table" : "record";
});

const resultProps = computed((): Property[] => {
  const type = resultType.value;
  if (type.type != "model" && type.type != "object") return [];
  const area =
    resultShape.value == "table" ? HiddenAreas.List : HiddenAreas.Edit;
  return Object.values(type.typeDef.props as Record<string, Property>).filter(
    (p) =>
      ((p.hidden ?? 0) & area) == 0 &&
      p.role != "collectionNavigation" &&
      !isShownAsNavigation(p),
  );
});

const router = inject(routerKey, null);
function itemRoute(item: Model) {
  return router ? getAdminItemRoute(router, item) : undefined;
}

const resultCount = computed(() =>
  Array.isArray(caller.value.result) ? caller.value.result.length : null,
);

const inlineResult = computed(
  () =>
    resultShape.value == "text" &&
    returnDisplay.value === CAdminDisplay &&
    !["collection", "file", "void"].includes(methodMeta.value.return.type),
);

const resultBody = useTemplateRef("resultBody");
const resultInline = useTemplateRef("resultInline");
const copied = ref(false);
const copyButton = computed(() => ({
  icon: copied.value ? "fa fa-check" : "fa fa-copy",
  size: "small",
  variant: "text" as const,
  "aria-label": copied.value ? "Copied" : "Copy result",
}));
// The clipboard API only exists on secure origins.
const canCopy = !!navigator.clipboard;
async function copyResult(el: HTMLElement | null) {
  const pre = el?.querySelector("pre");
  try {
    await navigator.clipboard.writeText(pre?.innerText ?? el?.innerText ?? "");
  } catch {
    return;
  }
  copied.value = true;
  setTimeout(() => (copied.value = false), 1500);
}

async function invoke() {
  fileDownloadKind.value = "preview";
  await caller.value.invokeWithArgs();
  if (props.autoReloadModel && "$load" in viewModel.value) {
    await viewModel.value.$load();
  }
  if (methodMeta.value.autoClear) {
    caller.value.resetArgs();
  }
}

const coalesceVuetify = inject(coalesceVuetifyKey, null);

const canDownloadNatively = computed(() => {
  const meta = methodMeta.value;
  return (
    !!coalesceVuetify?.adminNativeDownloads &&
    (meta.httpMethod == "GET" || meta.httpMethod == "POST") &&
    !Object.values(meta.params).some(
      (p) => (p.type == "collection" ? p.itemType : p).type == "file",
    )
  );
});

async function invokeAndDownload() {
  fileDownloadKind.value = "download";
  const fileCaller = caller.value as ItemApiStateWithArgs<any, any, File>;
  if (canDownloadNatively.value) {
    await fileCaller.downloadWithArgs();
  } else {
    await fileCaller.invokeWithArgs();
  }

  if (props.autoReloadModel && "$load" in viewModel.value) {
    // Don't await. Just do this in the background while we setup the file download.
    viewModel.value.$load();
  }
  if (methodMeta.value.autoClear) {
    caller.value.resetArgs();
  }

  if (!canDownloadNatively.value) {
    downloadFileResult();
  }
}

function downloadFileResult() {
  const fileCaller = caller.value as ItemApiState<any, File>;
  const file = fileCaller.result;
  if (!(file instanceof File)) return;

  const a = document.createElement("a");
  document.body.appendChild(a);
  a.href = fileCaller.getResultObjectUrl(instance!.proxy)!;
  a.download = file.name;
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
  }, 1);
}
</script>

<style lang="scss">
@use "../../variables" as *;

// Scroll shadows: the shadows stay at the box's edges while the surface-colored covers
// move with the content and hide them at either end.
@mixin scroll-shadows {
  $surface: rgb(var(--v-theme-surface));
  $clear: rgba(var(--v-theme-surface), 0);
  background:
    linear-gradient($surface 30%, $clear) top / 100% 32px no-repeat local,
    linear-gradient($clear, $surface 70%) bottom / 100% 32px no-repeat local,
    linear-gradient(rgba(0, 0, 0, 0.12), transparent) top / 100% 10px no-repeat
      scroll,
    linear-gradient(transparent, rgba(0, 0, 0, 0.12)) bottom / 100% 10px
      no-repeat scroll;
}
@mixin result-text {
  margin: 0;
  font-family: inherit;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

// --c-method-inset is the horizontal space inside the method's edges. A host that
// wants the divider and the result table to reach its own edges drops its padding
// and sets the inset instead.
.c-method--form {
  padding-inline: var(--c-method-inset, 0px);
}
.c-method--buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.c-method--status-row {
  padding: 0;
}
.c-method--result {
  margin-top: 8px;
  border-top: $border;
}
.c-method--result-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding-inline: var(--c-method-inset, 0px) 8px;
}
.c-method--result-title {
  font-weight: bold;
  font-size: 14px;
}
.c-method--result-count {
  font-size: 13px;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
.c-method--result-body {
  font-size: 14px;
  min-height: 0;
  overflow: auto;
  @include scroll-shadows;

  > :not(.c-method--result-table) {
    padding: 0 var(--c-method-inset, 0px) 12px;
  }
  pre {
    @include result-text;
    line-height: 1.6;
  }
}
.c-method:not(.c-method--fill) .c-method--result-body {
  max-height: 400px;
}
// v-table scrolls inside its own wrapper, so that wrapper scrolls the rows too,
// keeping the sticky headings inside the box that scrolls.
.c-method--result-body:has(> .c-method--result-table) {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.c-method--result-table {
  display: flex;
  flex-direction: column;
  flex: 0 1 auto;
  min-height: 0;
  background: transparent;
  border-top: $border;

  > .v-table__wrapper {
    flex: 0 1 auto;
    min-height: 0;
    @include scroll-shadows;
  }
  th,
  td {
    white-space: nowrap;
  }
  thead th {
    position: sticky;
    top: 0;
    z-index: 1;
    background: rgb(var(--v-theme-surface));
  }
  // As specific as Vuetify's own cell padding rule.
  > .v-table__wrapper > table > * > tr > :first-child {
    padding-left: var(--c-method-inset, 16px);
  }
  > .v-table__wrapper > table > * > tr > :last-child {
    padding-right: var(--c-method-inset, 16px);
  }
  a {
    text-decoration: none;
  }
}
.c-method--result-record {
  .c-admin-form--row {
    padding: 4px 0;
  }
  .c-admin-form--label {
    padding-top: 0;
  }
}

// Each link in the chain starts at its content's height and shrinks when the parent's
// max-height is reached, so the parent needs no fixed height.
.c-method--fill {
  &,
  > .c-method--results,
  .c-method--result {
    display: flex;
    flex-direction: column;
    flex: 0 1 auto;
    min-height: 0;
  }
  > .c-method--form,
  .c-method--result-bar {
    flex: none;
  }
  .c-method--result-body {
    flex: 0 1 auto;
  }
}

.c-method--result-inline {
  display: flex;
  align-items: flex-start;
  gap: 4px;

  pre {
    @include result-text;
    padding-top: $label-offset;
    font-size: 14px;
    line-height: 20px;
  }
  .v-btn {
    // Centered on the first line: the 40px button is 20px taller than the line.
    margin-top: $label-offset - 10px;
  }
}

.c-method--result-error {
  white-space: pre-wrap;
  word-break: break-word;
}
.c-method--result-null {
  color: rgba(var(--v-theme-on-surface), var(--v-disabled-opacity));
}
.c-method--result-preview {
  max-width: 100%;
  margin-top: 8px;
}
:is(img, video).c-method--result-preview {
  border: $border;
  border-radius: 4px;
}
</style>
