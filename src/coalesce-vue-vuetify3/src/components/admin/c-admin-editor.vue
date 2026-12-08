<template>
  <v-card
    class="c-admin-editor"
    :class="['type-' + metadata.name, surface.class]"
    :variant="surface.variant"
  >
    <v-toolbar
      v-if="props.toolbar"
      class="c-admin-editor--toolbar"
      :class="toolbarColor.class"
      :style="toolbarColor.style"
      :density="props.density == 'compact' ? 'compact' : 'comfortable'"
      :color="toolbarColor.color"
      elevation="4"
    >
      <template v-if="props.titlePlacement != 'none'">
        <v-toolbar-title class="c-admin-card-title" style="flex: 0 1 auto">
          <template v-if="showContent">
            <span v-if="!canEdit">View</span>
            <span v-else-if="!hasPk">Create</span>
            <span v-else>Edit</span>
          </template>
          {{ metadata.displayName }}
        </v-toolbar-title>

        <v-divider class="ml-4 my-0" vertical></v-divider>

        <v-toolbar-title
          v-if="hasPk"
          class="c-admin-card-title c-admin-card-title--secondary hidden-xs"
        >
          <c-display :model="model"></c-display>
        </v-toolbar-title>
      </template>

      <v-spacer></v-spacer>
      <slot name="toolbar-actions" :model="model" :editable="canEdit">
        <component
          :is="editorToolbarActionsExtension"
          v-if="editorToolbarActionsExtension"
          :model="model"
          :editable="canEdit"
        />
      </slot>
      <c-admin-methods
        v-if="props.methods == 'menu'"
        :model="model"
        :area="HiddenAreas.Edit"
        layout="menu"
        auto-reload-model
      />
      <c-admin-editor-actions
        :model="model"
        :deletable="props.deletable"
        @deleted="emit('deleted')"
      />
    </v-toolbar>

    <div
      v-if="metadata.description && props.toolbar"
      class="c-admin-page--description"
    >
      <slot name="description" :metadata="metadata">
        <i class="fa fa-info-circle"></i>
        {{ metadata.displayName }}: {{ metadata.description }}
      </slot>
    </div>

    <v-card-text class="pt-2 c-admin-form">
      <c-loader-status
        :loaders="{
          [!showContent ? 'no-initial-content' : 'no-error-content']: [
            model.$load,
          ],
          '': [model.$save, model.$bulkSave, model.$delete],
        }"
      >
        <v-defaults-provider
          :defaults="{ global: { density: 'compact' } }"
          :disabled="props.density != 'compact'"
        >
          <v-form ref="form" class="c-admin-form--rows">
            <div
              v-for="prop in showProps"
              :key="prop.name"
              class="c-admin-editor--row"
              :class="'prop-' + prop.name"
            >
              <div class="c-admin-editor--label-col">
                <i
                  v-if="prop.createOnly && !isPropReadOnly(prop, model)"
                  class="fa fa-asterisk pr-1"
                  title="Field cannot be changed after save"
                ></i>
                {{ prop.displayName }}
              </div>
              <div class="c-admin-editor--value-col">
                <div class="c-admin-editor--input-row">
                  <div class="c-admin-editor--input-col">
                    <component
                      :is="resolveAdminInputComponent(prop)"
                      :model="model"
                      :for="prop"
                      v-bind="propInputBinds(prop)"
                      label=""
                      :aria-label="prop.displayName"
                      :aria-description="prop.description"
                      hide-details="auto"
                      density="compact"
                      variant="outlined"
                      @deleted="
                        // Reload when a c-select-many-to-many item is deleted,
                        // since delete responses have no payloads and the delete
                        // might have affected a computed property on the model
                        model.$load();
                        lastSavedAt = new Date();
                      "
                      @added="lastSavedAt = new Date()"
                    >
                      <component
                        :is="resolveAdminDisplayComponent(prop)"
                        :model="model"
                        :for="prop"
                        :model-value="(model as any)[prop.name]"
                      />
                    </component>
                  </div>
                  <div
                    v-if="prop.type == 'model'"
                    class="c-admin-editor--aux-col"
                  >
                    <v-btn
                      class="c-admin-editor--ref-nav-link"
                      variant="outlined"
                      tabindex="-1"
                      title="View selected item"
                      :disabled="!getRefNavRoute($router, model, prop)"
                      :to="getRefNavRoute($router, model, prop)"
                    >
                      <v-icon>fa fa-ellipsis-h</v-icon>
                    </v-btn>
                  </div>
                  <div
                    v-if="
                      prop.type == 'string' &&
                      (prop.subtype == 'url' ||
                        prop.subtype == 'email' ||
                        prop.subtype == 'tel')
                    "
                    class="c-admin-editor--aux-col"
                  >
                    <v-btn
                      class="c-admin-editor--href-link"
                      variant="outlined"
                      tabindex="-1"
                      :disabled="!(model as any)[prop.name]"
                      :href="
                        (prop.subtype == 'email'
                          ? 'mailto:'
                          : prop.subtype == 'tel'
                            ? 'tel:'
                            : '') + (model as any)[prop.name]
                      "
                    >
                      <v-icon class="black--text"
                        >fa fa-external-link-alt
                      </v-icon>
                    </v-btn>
                  </div>
                  <div
                    v-if="prop.type == 'string' && prop.subtype == 'url-image'"
                    class="c-admin-editor--aux-col"
                  >
                    <v-card
                      outlined
                      rounded
                      class="c-admin-editor--img-preview"
                    >
                      <c-display :model="model" :for="prop"></c-display>
                    </v-card>
                  </div>
                </div>
              </div>
            </div>
          </v-form>
        </v-defaults-provider>
      </c-loader-status>
    </v-card-text>

    <v-card-actions v-if="canEdit && showContent">
      <v-spacer></v-spacer>
      <slot name="editor-actions" :model="model" :editable="canEdit">
        <component
          :is="editorActionsExtension"
          v-if="editorActionsExtension"
          :model="model"
          :editable="canEdit"
        />
      </slot>
      <v-btn
        v-if="!model.$isAutoSaveEnabled"
        title="Save"
        :color="isBulkSaveDirty ? 'success' : undefined"
        :variant="isBulkSaveDirty ? 'elevated' : 'text'"
        :loading="model.$bulkSave.isLoading"
        prepend-icon="fa fa-save"
        @click="model.$bulkSave()"
      >
        <span class="hidden-sm-and-down">Save</span>
      </v-btn>
      <v-chip
        v-else
        class="c-admin-editor--autosave-chip"
        color="success"
        variant="tonal"
      >
        <template #prepend>
          <div class="c-admin-editor--autosave-chip--indicator">
            <v-progress-circular
              v-if="model.$save.isLoading"
              indeterminate
              size="14"
              width="2"
            />
            <v-icon v-else icon="fa fa-save" start />
          </div>
        </template>
        <template v-if="lastSavedAt">
          Auto-saved
          <c-display
            :value="lastSavedAt"
            :format="{ distance: true, addSuffix: true, includeSeconds: true }"
            class="ml-1"
          />
        </template>
        <template v-else> Auto-save enabled </template>
      </v-chip>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import { ViewModel, Property, HiddenAreas } from "coalesce-vue";

import { getRefNavRoute } from "./util";
import { isPropReadOnly } from "../../util";
import { useAdminOverrides } from "../../composables/useAdminOverrides";
import { useAdminExtensions } from "../../composables/useAdminExtensions";
import { watch, computed, useTemplateRef, ref } from "vue";
import { useAdminEditor } from "./useAdminEditor";
import CAdminEditorActions from "./c-admin-editor-actions.vue";
import {
  adminSurface,
  adminToolbarColor,
  useAdminDefaults,
  type AdminDensity,
  type AdminMethods,
  type AdminVariant,
} from "../../composables/useAdminDefaults";

defineOptions({
  name: "c-admin-editor",
});

const rawProps = withDefaults(
  defineProps<{
    model: ViewModel;
    color?: string;
    /** Whether or not a delete button is shown. Default true if the provided model allows deletes. */
    deletable?: boolean;
    /** An array of property names to display. If provided, only these properties will be shown. If omitted, all non-hidden properties will be shown. */
    props?: string[];

    /** The card's surface. */
    variant?: AdminVariant;
    density?: AdminDensity;
    /** `none` leaves the model and record names out of the toolbar, keeping its actions. */
    titlePlacement?: "toolbar" | "none";
    /** Show the toolbar. A page that shows its own header and actions turns it off. */
    toolbar?: boolean;
    /** `menu` puts an Actions menu for the model's instance methods in the toolbar. */
    methods?: AdminMethods;
  }>(),
  {
    deletable: true,
    color: "primary",
    variant: "outlined",
    density: "default",
    titlePlacement: "toolbar",
    toolbar: true,
    methods: "panels",
  },
);
const props = useAdminDefaults(rawProps, "CAdminEditor");

const surface = computed(() => adminSurface(props.variant));
const toolbarColor = computed(() => adminToolbarColor(props.color));

const emit = defineEmits<{
  deleted: [];
}>();

const form = useTemplateRef("form");
const { resolveAdminInputComponent, resolveAdminDisplayComponent } =
  useAdminOverrides();
const { resolve } = useAdminExtensions();

// Validate the form when it is rendered to trigger all validation messages.
// This will either be immediate for a create scenario, or delayed until load for an edit.
watch(form, (form) => {
  form?.validate?.();
});

const lastSavedAt = ref<Date>();
watch(
  () => props.model.$save.isLoading,
  (isLoading, wasLoading) => {
    // Detect when loading transitions from true to false and the save was successful
    if (wasLoading && !isLoading && props.model.$save.wasSuccessful) {
      lastSavedAt.value = new Date();
    }
  },
);

function propInputBinds(p: Property) {
  const readonly = isPropReadOnly(p, props.model);

  return {
    readonly,
  };
}

const { metadata, showContent, hasPk, canEdit, isBulkSaveDirty } =
  useAdminEditor(
    () => props.model,
    () => props.deletable,
  );

const editorToolbarActionsExtension = computed(() =>
  resolve(metadata.value, "editorToolbarActions"),
);
const editorActionsExtension = computed(() =>
  resolve(metadata.value, "editorActions"),
);

const showProps = computed(() => {
  if (!props.model) return [];

  let filtered = Object.values(metadata.value.props).filter(
    (p: Property) =>
      p.hidden === undefined || (p.hidden & HiddenAreas.Edit) == 0,
    // && (!p.dontSerialize || p.role == "referenceNavigation" || p.role == "collectionNavigation")
  );

  if (props.props) {
    filtered = filtered.filter((p) => props.props!.includes(p.name));
  }

  return filtered;
});
</script>

<style lang="scss">
// Row layout comes from the shared `.c-admin-form` rules in shared.scss.
.c-admin-editor--row {
  // Remove extra padding on the top of v-switch components
  // so they align nicely with other components.
  .v-input--switch,
  .v-input--checkbox {
    margin-top: 0;
    padding-top: 0px;
    td & {
      padding-top: 0;
    }
  }
}

.c-admin-editor--input-row {
  display: flex;
  min-height: 40px;
  width: 100%;
}
.c-admin-editor--input-col {
  flex-grow: 1;
}
@container (min-width: 400px) {
  // Plain values (links, text) line up with the label beside them.
  .c-admin-editor--input-col {
    > a,
    > span {
      display: inline-block;
      padding-top: 10px !important;
    }
  }
}
.c-admin-editor--aux-col {
  align-self: flex-start;
  padding-top: 2px;
  padding-left: 12px !important;
}
.c-admin-editor--img-preview img {
  max-width: 100px;
  display: block;
}
.c-admin-editor--autosave-chip--indicator {
  min-width: 20px;
  display: flex;
  justify-content: center;
  margin-right: 4px;
  .v-icon {
    margin: 0 !important;
  }
}
</style>
