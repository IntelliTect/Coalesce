<template>
  <v-container class="c-admin-editor-page" :class="'type-' + metadata.name">
    <c-admin-page-header
      v-if="props.titlePlacement == 'page'"
      :title="recordDisplayName"
      :description="metadata.description"
      :crumbs="
        listRoute ? [{ title: metadata.displayName, to: listRoute }] : undefined
      "
    >
      <template v-if="$slots.title" #title>
        <slot name="title" :model="viewModel" />
      </template>
      <template v-if="$slots.description" #description>
        <slot name="description" :metadata="metadata" />
      </template>
      <template #actions>
        <v-defaults-provider :defaults="{ VBtn: { variant: 'text' } }">
          <slot name="toolbar-actions" :model="viewModel" :editable="canEdit">
            <component
              :is="editorToolbarActionsExtension"
              v-if="editorToolbarActionsExtension"
              :model="viewModel"
              :editable="canEdit"
            />
          </slot>
          <c-admin-methods
            v-if="props.methods == 'menu'"
            :model="viewModel"
            :area="HiddenAreas.Edit"
            layout="menu"
            auto-reload-model
          />
          <c-admin-editor-actions :model="viewModel" @deleted="onDeleted" />
        </v-defaults-provider>
      </template>
    </c-admin-page-header>

    <slot name="page-header" :model="viewModel">
      <component
        :is="editorPageHeaderExtension"
        v-if="editorPageHeaderExtension"
        :model="viewModel"
      />
    </slot>

    <c-admin-editor
      class="c-admin-editor-page--editor"
      tag="section"
      :model="viewModel"
      :color="props.color"
      :variant="props.variant"
      :toolbar-variant="props.toolbarVariant"
      :density="props.density"
      :title-placement="props.titlePlacement == 'none' ? 'none' : 'toolbar'"
      :toolbar="props.titlePlacement != 'page'"
      :methods="props.methods"
      @deleted="onDeleted"
    >
      <template v-if="$slots['toolbar-actions']" #toolbar-actions="slotProps">
        <slot name="toolbar-actions" v-bind="slotProps" />
      </template>
      <template v-if="$slots.description" #description="slotProps">
        <slot name="description" v-bind="slotProps" />
      </template>
      <template v-if="$slots['editor-actions']" #editor-actions="slotProps">
        <slot name="editor-actions" v-bind="slotProps" />
      </template>
    </c-admin-editor>

    <c-admin-methods
      v-if="props.methods == 'below'"
      class="c-admin-editor-page--methods"
      tag="section"
      :model="viewModel"
      :area="HiddenAreas.Edit"
      auto-reload-model
      :color="props.color"
      :variant="props.variant"
      :toolbar-variant="props.toolbarVariant"
    />

    <slot name="append" :model="viewModel" />
  </v-container>
</template>

<script setup lang="ts">
import {
  ViewModel,
  ModelType,
  ListParameters,
  mapQueryToParams,
  bindKeyToRouteOnCreate,
  modelDisplay,
  HiddenAreas,
} from "coalesce-vue";

import { computed, watch, getCurrentInstance } from "vue";
import { useRoute, useRouter } from "vue-router";
import { isPropReadOnly } from "../../util";
import { copyParamsToNewViewModel, getAdminListRoute } from "./util";
import { useAdminExtensions } from "../../composables/useAdminExtensions";
import {
  useAdminDefaults,
  type AdminDensity,
  type AdminMethods,
  type AdminTitlePlacement,
  type AdminToolbarVariant,
  type AdminVariant,
} from "../../composables/useAdminDefaults";
import { useAdminEditor } from "./useAdminEditor";
import CAdminPageHeader from "./c-admin-page-header.vue";
import CAdminEditorActions from "./c-admin-editor-actions.vue";

defineOptions({
  name: "c-admin-editor-page",
});

const rawProps = withDefaults(
  defineProps<{
    type: string;
    id?: string | number;
    color?: string;
    autoSave?: "auto" | boolean;

    /** The card's surface. */
    variant?: AdminVariant;
    /** A solid toolbar in `color`, or a tint of it. */
    toolbarVariant?: AdminToolbarVariant;
    density?: AdminDensity;
    /** Where the title and actions go: the editor's toolbar, a header above the editor, or the toolbar without the title. */
    titlePlacement?: AdminTitlePlacement;
    /** The model's instance methods: in a card below the editor, or in an Actions menu. */
    methods?: AdminMethods;
  }>(),
  {
    color: "primary",
    autoSave: "auto",
    variant: "outlined",
    toolbarVariant: "flat",
    density: "default",
    titlePlacement: "toolbar",
    methods: "below",
  },
);
const props = useAdminDefaults(rawProps, "CAdminEditorPage");

const route = useRoute();
const router = useRouter();
const instance = getCurrentInstance();

if (!ViewModel.typeLookup![props.type]) {
  // TODO: Bake a `getOrThrow` into `typeLookup`.
  throw Error(
    `No model named ${props.type} is registered to ViewModel.typeLookup`,
  );
}

const viewModel = new ViewModel.typeLookup![props.type]();
viewModel.$includes = "admin-editor";

const effectiveAutoSave = computed(() => {
  const value = props.autoSave;
  if (value == null || value == "auto") {
    const meta = viewModel.$metadata;
    for (const propName in meta.props) {
      const prop = meta.props[propName];
      if (prop.createOnly && !isPropReadOnly(prop, viewModel)) {
        // This is an editable, create-only prop (which means the model isn't yet saved).
        // Explicit saves must be used so the user can have a chance to fill out all create-only props.
        return false;
      }
    }
    return true;
  }
  return value;
});

/** Support for common convention of exposing 'pageTitle' from router-view hosted components. */
const pageTitle = computed(() => {
  if (isCreate.value) {
    return "Create - " + metadata.value.displayName;
  }

  const display = viewModel ? modelDisplay(viewModel) : null;
  if (!display) {
    return metadata.value.displayName;
  }

  const maxLen = 30;
  if (display.length <= maxLen) {
    return display + " - " + metadata.value.displayName;
  }
  return display.slice(0, maxLen) + "... - " + metadata.value.displayName;
});

const metadata = computed((): ModelType => {
  if (viewModel) {
    return viewModel.$metadata;
  }
  throw `No metadata available.`;
});

const { resolve } = useAdminExtensions();
const editorPageHeaderExtension = computed(() =>
  resolve(metadata.value, "editorPageHeader"),
);
const editorToolbarActionsExtension = computed(() =>
  resolve(metadata.value, "editorToolbarActions"),
);

const { canEdit } = useAdminEditor(viewModel);
/** The admin list route for this type, or `undefined` if the app hasn't registered one. */
const listRoute = computed(() => getAdminListRoute(router, metadata.value));

/** The record's display name, or "New <type>" when creating. */
const recordDisplayName = computed(() =>
  isCreate.value
    ? "New " + metadata.value.displayName
    : modelDisplay(viewModel) || metadata.value.displayName,
);

const isCreate = computed(() => {
  return !viewModel!.$primaryKey;
});

const hasInstanceMethods = computed(() => {
  return (
    !isCreate.value &&
    metadata.value &&
    Object.values(metadata.value.methods).some((m) => !m.isStatic)
  );
});

function onDeleted() {
  router.back();
}

const params = mapQueryToParams(route.query, ListParameters, metadata.value);
viewModel.$dataSource = params.dataSource;

if (props.id) {
  // Clear the dirty flag before initial load,
  // which may be set if the type has any props with a defaultValue.
  // If we don't clear it, autosave will get confused and try to immediately save.
  viewModel.$isDirty = false;
  viewModel.$load(props.id);
} else {
  copyParamsToNewViewModel(viewModel, params);

  bindKeyToRouteOnCreate(
    instance!,
    viewModel,
    "id",
    /* keep the querystring in case it has data source parameters */ true,
  );
}

watch(
  () => effectiveAutoSave.value,
  (autoSave) => {
    if (autoSave) {
      viewModel.$startAutoSave(instance!);
    } else {
      viewModel.$stopAutoSave();
    }
  },
  { immediate: true },
);

// Expose computed values for external access
defineExpose({
  pageTitle,
  listRoute,
  recordDisplayName,
  metadata,
  isCreate,
  hasInstanceMethods,
  viewModel,
});
</script>

<style lang="scss">
.c-admin-editor-page {
  max-width: 1300px;

  .c-admin-editor-page--methods {
    margin-top: 24px;
  }
}
</style>
