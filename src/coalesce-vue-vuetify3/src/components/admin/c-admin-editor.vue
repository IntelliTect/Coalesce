<template>
  <v-card
    class="c-admin-editor"
    :class="['type-' + metadata.name, surface.class]"
    :variant="surface.variant"
  >
    <v-toolbar
      v-if="props.titlePlacement != 'page'"
      class="c-admin-editor--toolbar"
      :class="toolbarColor.class"
      :density="props.density == 'compact' ? 'compact' : 'comfortable'"
      :color="toolbarColor.color"
    >
      <template v-if="props.titlePlacement == 'toolbar'">
        <v-toolbar-title class="c-admin-card-title">
          <template v-if="showContent">
            <span v-if="!canEdit">View</span>
            <span v-else-if="!hasPk">Create</span>
            <span v-else>Edit</span>
          </template>
          {{ metadata.displayName }}
        </v-toolbar-title>

        <v-divider class="c-admin-editor--title-divider" vertical></v-divider>

        <v-toolbar-title
          v-if="hasPk"
          class="c-admin-card-title c-admin-card-title--secondary c-admin-editor--record-name"
        >
          <c-display :model="model"></c-display>
        </v-toolbar-title>
      </template>

      <v-spacer></v-spacer>
      <c-admin-editor-actions
        :model="model"
        :deletable="props.deletable"
        :methods="props.methods"
        :density="props.density"
        @deleted="emit('deleted')"
      >
        <template v-if="$slots['toolbar-actions']" #default="slotProps">
          <slot name="toolbar-actions" v-bind="slotProps" />
        </template>
      </c-admin-editor-actions>
    </v-toolbar>

    <div
      v-if="metadata.description && props.titlePlacement == 'toolbar'"
      class="c-admin-page--description"
    >
      <slot name="description" :metadata="metadata">
        <i class="fa fa-info-circle"></i>
        {{ metadata.displayName }}: {{ metadata.description }}
      </slot>
    </div>

    <v-card-text class="c-admin-editor--form c-admin-form">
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
              class="c-admin-editor--row c-admin-form--row"
              :class="'prop-' + prop.name"
            >
              <div class="c-admin-editor--label-col c-admin-form--label">
                <i
                  v-if="prop.createOnly && !isPropReadOnly(prop, model)"
                  class="fa fa-asterisk c-admin-editor--create-only"
                  title="Field cannot be changed after save"
                ></i>
                {{ prop.displayName }}
              </div>
              <div class="c-admin-editor--value-col c-admin-form--value">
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
      <c-admin-editor-save-btn
        v-if="!model.$isAutoSaveEnabled"
        :model="model"
      />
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
            class="c-admin-editor--autosave-time"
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
import CAdminEditorSaveBtn from "./c-admin-editor-save-btn.vue";
import {
  adminSurface,
  adminToolbarColor,
  useAdminDefaults,
  type AdminDensity,
  type AdminMethods,
  type AdminTitlePlacement,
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

    /** How the card around the editor looks. */
    variant?: AdminVariant;
    density?: AdminDensity;
    /** `none` leaves the model and record names out of the toolbar, keeping its actions. `page` leaves out the toolbar, for a page header that shows them. */
    titlePlacement?: AdminTitlePlacement;
    /** `menu` puts an Actions menu for the model's instance methods in the toolbar. */
    methods?: AdminMethods;
  }>(),
  {
    deletable: true,
    color: "primary",
    variant: "outlined",
    density: "default",
    titlePlacement: "toolbar",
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

const { metadata, showContent, hasPk, canEdit } = useAdminEditor(
  () => props.model,
  () => props.deletable,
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
@use "../../variables" as *;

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
  min-height: $input-height;
  width: 100%;
}
.c-admin-editor--input-col {
  flex-grow: 1;
}
@container (min-width: #{$form-wide}) {
  .c-admin-editor--input-col {
    > a,
    > span {
      display: inline-block;
      padding-top: $label-offset;
    }
  }
}
.c-admin-editor--aux-col {
  align-self: flex-start;
  padding-top: 2px;
  padding-left: 12px;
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
    margin: 0;
  }
}
@media (max-width: #{$breakpoint-sm - 0.02px}) {
  .c-admin-editor--record-name {
    display: none;
  }
}
.c-admin-editor--title-divider {
  margin-inline-start: 16px;
}
.c-admin-editor > .c-admin-editor--form {
  padding-top: 8px;
}
.c-admin-editor--create-only {
  padding-right: 4px;
}
.c-admin-editor--autosave-time {
  margin-left: 4px;
}
</style>
