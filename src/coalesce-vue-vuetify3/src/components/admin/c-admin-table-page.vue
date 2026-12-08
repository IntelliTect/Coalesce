<template>
  <v-container
    fluid
    class="c-admin-table-page"
    :class="[
      'type-' + metadata.name,
      { 'c-admin-table-page--fill': props.fillHeight },
    ]"
  >
    <c-admin-page-header
      v-if="props.titlePlacement == 'page'"
      :title="metadata.displayName"
      :description="metadata.description"
      :count="listVM.$load.totalCount ?? undefined"
    >
      <template v-if="$slots.title" #title>
        <slot name="title" :list="listVM" />
      </template>
      <template v-if="$slots.description" #description>
        <slot name="description" :metadata="metadata" />
      </template>
      <template #actions>
        <slot name="toolbar-actions" :list="listVM" :editable="editable">
          <component
            :is="toolbarActionsExtension"
            v-if="toolbarActionsExtension"
            :list="listVM"
            :editable="editable"
          />
        </slot>
        <c-admin-methods
          v-if="effectiveMethods == 'menu'"
          :model="listVM"
          :area="HiddenAreas.List"
          layout="menu"
          auto-reload-model
        />
        <c-admin-create-btn
          v-if="!editable"
          :list="listVM"
          label="Create"
          color="primary"
          variant="flat"
          @add="(_meta: any, route: string) => router.push(route)"
        />
      </template>
    </c-admin-page-header>

    <slot name="page-header" :list="listVM">
      <component
        :is="tablePageHeaderExtension"
        v-if="tablePageHeaderExtension"
        :list="listVM"
      />
    </slot>

    <c-admin-table
      v-model:editable="editable"
      class="c-admin-table-page--table"
      tag="section"
      :list="listVM"
      :color="props.color"
      :autoSave
      :page-sizes="[10, 25, 100, 500]"
      :variant="props.variant"
      :density="props.density"
      :title-placement="props.titlePlacement"
      :toolbar-layout="props.toolbarLayout"
      :quick-filters="props.quickFilters"
      :pagination="props.pagination"
      :fill-height="props.fillHeight"
      :methods="effectiveMethods"
      query-bind
    >
      <template v-if="$slots.title" #part-title>
        <div class="c-admin-table-toolbar--model-name c-admin-card-title">
          <slot name="title" :list="listVM" />
        </div>
      </template>
      <template v-for="name in forwardedSlots" :key="name" #[name]="slotProps">
        <slot :name="name" v-bind="slotProps" />
      </template>
    </c-admin-table>

    <c-admin-methods
      v-if="effectiveMethods == 'below'"
      class="c-admin-table-page--methods"
      tag="section"
      :model="listVM"
      :area="HiddenAreas.List"
      :color="props.color"
      :variant="props.variant"
      auto-reload-model
    ></c-admin-methods>

    <slot name="append" :list="listVM" />
  </v-container>
</template>

<script lang="ts" setup>
import { computed, PropType, Ref, ref, useSlots, watch } from "vue";
import { useRouter } from "vue-router";
import { HiddenAreas, ListViewModel, ModelType } from "coalesce-vue";
import { useAdminExtensions } from "../../composables/useAdminExtensions";
import {
  useAdminDefaults,
  type AdminDensity,
  type AdminMethods,
  type AdminPagination,
  type AdminTableToolbarLayout,
  type AdminTitlePlacement,
  type AdminVariant,
} from "../../composables/useAdminDefaults";
import { useAdminTable } from "./useAdminTable";
import CAdminPageHeader from "./c-admin-page-header.vue";
import CAdminCreateBtn from "./c-admin-create-btn.vue";

defineOptions({
  name: "c-admin-table-page",
});

const rawProps = defineProps({
  type: { required: false, type: String, default: null },
  color: { required: false, type: String, default: "primary" },
  list: {
    required: false,
    type: Object as PropType<ListViewModel>,
    default: null,
  },
  autoSave: {
    required: false,
    type: [String, Boolean] as PropType<"auto" | boolean>,
    default: "auto",
  },
  /** The card's surface. */
  variant: { type: String as PropType<AdminVariant>, default: "outlined" },
  density: { type: String as PropType<AdminDensity>, default: "default" },
  /** Where the model name goes: the table's toolbar, a header above the table, or nowhere. */
  titlePlacement: {
    type: String as PropType<AdminTitlePlacement>,
    default: "toolbar",
  },
  /** Which controls the toolbar shows, in which order: a named layout, or rows of part names. */
  toolbarLayout: {
    type: [String, Array] as PropType<AdminTableToolbarLayout>,
    default: "one-row",
  },
  /** Always show chips for enum and boolean properties, ready to set. */
  quickFilters: { type: Boolean, default: false },
  /** Where page controls appear. */
  pagination: {
    type: String as PropType<AdminPagination>,
    default: "footer",
  },
  /** Fill the window below the app bar, scrolling the rows inside with the column headings pinned. */
  fillHeight: { type: Boolean, default: false },
  /** The list's static methods: in a card below the table, or in an Actions menu. */
  methods: { type: String as PropType<AdminMethods>, default: "below" },
});
const props = useAdminDefaults(rawProps, "CAdminTablePage");

const router = useRouter();

// Casted to any because this will never hold `undefined` after the following watcher runs:
const listVM: Ref<ListViewModel> = ref<ListViewModel>() as any;
watch(
  () => rawProps.list,
  (list) => {
    if (list) {
      listVM.value = list;
      return;
    }

    if (!rawProps.type) {
      throw Error(
        "c-admin-table-page: If prop `list` is not provided, `type` is required.",
      );
    } else if (!ListViewModel.typeLookup![rawProps.type]) {
      // TODO: Bake a `getOrThrow` into `typeLookup`.
      throw Error(
        `No model named ${rawProps.type} is registered to ListViewModel.typeLookup`,
      );
    }

    listVM.value = new ListViewModel.typeLookup![rawProps.type]();
    listVM.value.$includes = "admin-list";
  },
  { immediate: true },
);

const metadata = computed((): ModelType => {
  if (listVM.value) {
    return listVM.value.$metadata;
  }

  throw `No metadata available - no list provided, and couldn't create one.`;
});

const editable = ref(false);

const { getListRoute } = useAdminTable(listVM);
const { resolve } = useAdminExtensions();
const tablePageHeaderExtension = computed(() =>
  resolve(metadata.value, "tablePageHeader"),
);
const toolbarActionsExtension = computed(() =>
  resolve(metadata.value, "tableToolbarActions"),
);

// A filled-height page has no room for methods below the table.
const effectiveMethods = computed(() =>
  props.fillHeight ? "menu" : props.methods,
);

const slots = useSlots();
const forwardedSlots = computed(
  () =>
    Object.keys(slots).filter(
      (name) =>
        name == "toolbar-actions" ||
        name == "row-actions" ||
        name == "description" ||
        name.startsWith("part-"),
    ) as any[],
);

/** Support for common convention of exposing 'pageTitle' from router-view hosted components. */
const pageTitle = computed(() => {
  return metadata.value.displayName + " List";
});

/** The admin list route for this type, or `undefined` if the app hasn't registered one. */
const listRoute = computed(() => getListRoute(metadata.value));

defineExpose({ pageTitle, metadata, listRoute });
</script>

<style lang="scss">
.c-admin-table-page {
  // Overscroll at the bottom, so opening or closing method panels and adding
  // or deleting rows doesn't make the page jump.
  margin-bottom: 50vh;

  .c-admin-table-page--methods {
    margin-top: 24px;
  }

  &.c-admin-table-page--fill {
    margin-bottom: 0;
    display: flex;
    flex-direction: column;
    height: calc(
      100dvh - var(--v-layout-top, 0px) - var(--v-layout-bottom, 0px)
    );

    > * {
      flex: none;
    }
    > .c-admin-table {
      flex: 1 1 0;
      min-height: 0;
    }
  }
}
</style>
