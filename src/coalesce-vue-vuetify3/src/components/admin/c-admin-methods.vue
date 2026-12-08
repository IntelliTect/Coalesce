<template>
  <!-- Panels: each method in an expansion panel inside a card. -->
  <v-card
    v-if="methods.length && props.layout != 'menu'"
    class="c-admin-methods"
    :class="surface.class"
    :variant="surface.variant"
  >
    <v-toolbar
      class="c-admin-methods--toolbar"
      :class="toolbar.class"
      :style="toolbar.style"
      density="compact"
      :color="toolbar.color"
    >
      <v-toolbar-title class="c-admin-card-title" style="flex: 0 1 auto">
        Actions
      </v-toolbar-title>
    </v-toolbar>
    <v-expansion-panels class="c-methods" variant="accordion">
      <v-expansion-panel
        v-for="method in methods"
        :key="method.name"
        :class="'method-' + method.name"
      >
        <v-expansion-panel-title static>
          <div>
            <div>{{ method.displayName }}</div>

            <div v-if="method.description" class="c-admin-method--description">
              {{ method.description }}
            </div>
          </div>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <c-admin-method
            :model="model"
            :for="method"
            :autoReloadModel="autoReloadModel"
          >
          </c-admin-method>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-card>
  <!-- Menu: an Actions button listing the methods, each opening in a dialog. -->
  <div
    v-else-if="methods.length"
    class="c-admin-methods c-admin-methods--menu-root"
  >
    <v-menu>
      <template #activator="{ props: menuProps }">
        <v-btn
          v-bind="menuProps"
          class="c-admin-methods c-admin-methods--menu-button"
          variant="text"
          aria-label="Actions"
          append-icon="fa fa-caret-down"
        >
          <v-icon :start="$vuetify.display.mdAndUp">fa fa-bolt</v-icon>
          <span class="hidden-sm-and-down">Actions</span>
        </v-btn>
      </template>
      <v-list density="compact" max-width="380" class="c-admin-methods--menu">
        <v-list-item
          v-for="method in methods"
          :key="method.name"
          :class="'method-' + method.name"
          :title="method.displayName"
          :subtitle="method.description"
          @click="active = method"
        />
      </v-list>
    </v-menu>

    <v-dialog
      :model-value="!!active"
      width="640"
      @update:model-value="(v: boolean) => !v && (active = null)"
    >
      <v-card v-if="active" class="c-admin-methods--dialog">
        <v-card-title class="c-admin-methods--dialog-title c-admin-card-title">
          {{ active.displayName }}
          <v-spacer />
          <v-btn
            icon="fa fa-xmark"
            variant="text"
            size="small"
            aria-label="Close"
            @click="active = null"
          />
        </v-card-title>
        <v-card-subtitle v-if="active.description" class="pb-2">
          {{ active.description }}
        </v-card-subtitle>
        <v-divider />
        <c-admin-method
          :model="model"
          :for="active"
          :autoReloadModel="autoReloadModel"
          fill-height
        />
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import {
  ViewModel,
  ModelType,
  ListViewModel,
  HiddenAreas,
  ServiceViewModel,
  Method,
} from "coalesce-vue";
import {
  adminSurface,
  adminToolbarColor,
  useAdminDefaults,
  type AdminVariant,
} from "../../composables/useAdminDefaults";

type AnyViewModel = ViewModel | ListViewModel | ServiceViewModel;

defineOptions({
  name: "c-admin-methods",
});

const rawProps = withDefaults(
  defineProps<{
    model: AnyViewModel;
    area?: HiddenAreas;
    color?: string;
    autoReloadModel?: boolean;

    /** Panels in a card, or an Actions button whose menu opens each method in a dialog. */
    layout?: "panels" | "menu";

    /** The card's surface. */
    variant?: AdminVariant;
  }>(),
  {
    color: "primary",
    layout: "panels",
    variant: "outlined",
  },
);
const props = useAdminDefaults(rawProps, "CAdminMethods");

const surface = computed(() => adminSurface(props.variant));
const toolbar = computed(() => adminToolbarColor(props.color));

const viewModel = computed((): AnyViewModel => {
  const model = props.model;
  if (model instanceof ViewModel) return model;
  if (model instanceof ListViewModel) return model;
  if (model instanceof ServiceViewModel) return model;
  throw Error("c-method: prop `model` is required, and must be a ViewModel.");
});

const metadata = computed(() => {
  return viewModel.value.$metadata as ModelType;
});

const isStatic = computed(() => {
  return viewModel.value instanceof ListViewModel;
});

const methods = computed(() => {
  if (viewModel.value instanceof ViewModel && !viewModel.value.$primaryKey) {
    return [];
  }

  return Object.values(metadata.value.methods).filter(
    (m) =>
      !!m.isStatic == isStatic.value &&
      (!props.area || ((m.hidden || 0) & props.area) == 0),
  );
});

const active = ref<Method | null>(null);
</script>

<style lang="scss">
.c-admin-method--description {
  font-size: 12px;
  opacity: 0.7;
  padding-top: 4px;
}
.c-admin-methods--menu-root {
  display: contents;
}
// The method pads itself, so its divider and result table reach the dialog's or panel's edges.
.c-admin-methods--dialog {
  display: flex;
  flex-direction: column;
  max-height: 80vh;

  > * {
    flex: none;
  }
  > .c-method {
    flex: 0 1 auto;
  }

  .c-method {
    --c-method-inset: 24px;
  }
  .c-method--form {
    padding-block: 12px;
  }
}
.c-methods {
  .v-expansion-panel-text__wrapper {
    padding-inline: 0;
  }
  .c-method {
    --c-method-inset: 24px;
  }
  // A full-width line here would read as the line between two methods.
  .c-method--result {
    border-top: none;
  }
}
.c-admin-methods--dialog-title {
  display: flex;
  align-items: center;
  padding-right: 8px;
}
.c-admin-methods--menu .v-list-item-subtitle {
  white-space: normal;
  -webkit-line-clamp: 2;
}
</style>
