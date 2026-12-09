<template>
  <div class="c-method">
    <v-row
      v-if="filteredParams.length"
      class="my-0 c-method--section c-method--params"
    >
      <v-col
        v-for="param in filteredParams"
        :key="param.name"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <component
          :is="resolveAdminInputComponent(param)"
          :model="caller"
          :for="param"
          hide-details="auto"
          density="compact"
          variant="outlined"
        >
          <v-text-field
            density="compact"
            variant="outlined"
            disabled
            readonly
            :label="param.displayName"
            error-messages="Data type not supported for admin page input."
          ></v-text-field>
        </component>
      </v-col>
    </v-row>

    <v-row class="my-0 c-method--section c-method--results">
      <v-col>
        <template
          v-if="methodMeta.return.type == 'file' && !filteredParams.length"
        >
          <v-btn color="primary" :loading="caller.isLoading" @click="invoke">
            <template v-if="filteredParams.length">Execute</template>
            <template v-else>
              <v-icon start>fa fa-fw fa-search</v-icon>
              Preview
            </template>
          </v-btn>
          <v-btn
            class="mt-1"
            color="primary"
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
          :loading="caller.isLoading"
          sm
          @click="invoke"
        >
          Execute
        </v-btn>
      </v-col>
      <v-col>
        <c-loader-status
          :loaders="{
            'no-initial-content no-error-content no-loading-content': [caller],
          }"
          :show-success="methodMeta.return.type == 'void' || !!caller.message"
          style="min-height: 55px"
        >
          <template v-if="methodMeta.return.type !== 'void'">
            <h3 class="my-0">
              Result:
              <v-btn
                v-if="caller.result && methodMeta.return.type == 'file'"
                color="primary"
                :loading="caller.isLoading"
                size="x-small"
                outlined
                @click="downloadFileResult"
              >
                <v-icon start small>fa fa-download</v-icon>
                Save to Disk
              </v-btn>
            </h3>

            <div v-if="caller.result && methodMeta.return.type == 'file'">
              <pre
                >{{ caller.result.name }} • {{ caller.result.type }} • {{
                  caller.result.size.toLocaleString()
                }} bytes</pre
              >

              <br />

              <template
                v-if="
                  fileDownloadKind == 'preview' &&
                  'getResultObjectUrl' in caller
                "
              >
                <img
                  v-if="caller.result.type.indexOf('image') >= 0"
                  :src="caller.getResultObjectUrl(instance.proxy)"
                  :alt="caller.result.name"
                  class="elevation-1"
                  style="max-width: 100%"
                />
                <video
                  v-else-if="caller.result.type.indexOf('video') >= 0"
                  :src="caller.getResultObjectUrl(instance.proxy)"
                  :alt="caller.result.name"
                  class="elevation-1"
                  controls
                  style="max-width: 100%"
                />
                <pre v-else>Unable to show preview.</pre>
              </template>
            </div>

            <component
              :is="resolveAdminDisplayComponent(methodMeta.return)"
              v-else-if="caller.result != null"
              v-model="caller.result"
              element="pre"
              class="c-method--result-value"
              :for="methodMeta.return"
              :options="resultDisplayOptions"
            />

            <pre
              v-else-if="
                methodMeta.return.type == 'file' &&
                fileDownloadKind == 'download' &&
                caller.wasSuccessful
              "
            >
Download started.</pre
            >

            <span
              v-else-if="caller.wasSuccessful != null && caller.result == null"
              class="c-method--result-null"
            >
              <pre>{{ "" + caller.result }}</pre>
            </span>
          </template>
        </c-loader-status>
      </v-col>
    </v-row>
  </div>
</template>

<script
  lang="ts"
  setup
  generic="TModel extends ViewModel | ListViewModel | ServiceViewModel"
>
import { computed, ref, getCurrentInstance, inject } from "vue";
import { ViewModel, ListViewModel, ServiceViewModel } from "coalesce-vue";
import type {
  DisplayOptions,
  AnyArgCaller,
  ItemApiState,
  ItemApiStateWithArgs,
  Method,
} from "coalesce-vue";
import { MethodForSpec } from "../c-metadata-component";
import { useAdminOverrides } from "../../composables/useAdminOverrides";
import { coalesceVuetifyKey } from "../../install";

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
// In Vuetify 4, v-row uses CSS gap instead of col padding,
// so there's no implicit spacing between adjacent rows.
// Use padding (not margin) so it collapses with v-col's
// existing padding in Vuetify 3.
.c-method--params + .c-method--results > .v-col {
  padding-top: 12px;
}
.c-method--section {
  > .v-col:first-child {
    font-size: 18px;
    flex-grow: 0;
    // min-width: 170px;
    //text-align: right;
  }
}
.c-method--result {
  margin-top: 10px;
}
.c-method--result-error {
  white-space: pre-wrap;
  word-break: break-word;
}
.c-method--result-null {
  color: #999;
}
</style>
