<template>
  <div
    ref="root"
    class="c-list-filter-editor"
    :class="'c-list-filter-editor--' + kind"
  >
    <template v-if="kind == 'text'">
      <v-btn-toggle
        v-model="textOp"
        mandatory
        density="compact"
        variant="outlined"
        divided
        class="c-list-filter-editor--ops"
      >
        <v-btn value="is" size="small">Is</v-btn>
        <v-btn value="starts" size="small">Starts with</v-btn>
        <v-btn value="empty" size="small">Is empty</v-btn>
      </v-btn-toggle>
      <v-text-field
        v-if="textOp != 'empty'"
        v-model="text"
        :aria-label="filter.displayName"
        density="compact"
        variant="outlined"
        hide-details
      />
    </template>

    <v-btn-toggle
      v-else-if="kind == 'boolean'"
      v-model="raw"
      density="compact"
      variant="outlined"
      divided
    >
      <v-btn value="true" size="small">Yes</v-btn>
      <v-btn value="false" size="small">No</v-btn>
      <v-btn value="null" size="small">Empty</v-btn>
    </v-btn-toggle>

    <template v-else>
      <!-- A collection can't be filtered for empty. -->
      <v-btn-toggle
        v-if="kind != 'enum-all' && kind != 'values'"
        v-model="valueOp"
        mandatory
        density="compact"
        variant="outlined"
        divided
        class="c-list-filter-editor--ops"
      >
        <v-btn value="is" size="small">{{
          kind == "date" ? "On" : "Is"
        }}</v-btn>
        <v-btn value="empty" size="small">Is empty</v-btn>
      </v-btn-toggle>
      <template v-if="valueOp == 'is'">
        <div v-if="kind == 'enum' || kind == 'enum-all'">
          <v-checkbox
            v-for="o in enumOptions"
            :key="o.value"
            v-model="listValues"
            :value="String(o.value)"
            :label="o.title"
            density="compact"
            hide-details
          />
        </div>
        <c-select
          v-else-if="kind == 'select'"
          ref="select"
          v-model:key-value="selectValue"
          :for="filter.selectFor!"
          :multiple="filter.selectForMultiple"
          label=""
          :aria-label="filter.displayName"
          density="compact"
          variant="outlined"
          hide-details
          clearable
        />
        <v-combobox
          v-else-if="kind == 'number' || kind == 'values'"
          v-model="listValues"
          :aria-label="filter.displayName"
          multiple
          chips
          closable-chips
          density="compact"
          variant="outlined"
          hide-details
        />
        <v-text-field
          v-else-if="kind == 'time'"
          v-model="timeValue"
          type="time"
          :aria-label="filter.displayName"
          density="compact"
          variant="outlined"
          hide-details
        />
        <c-datetime-picker
          v-else-if="kind == 'date'"
          v-model="dateValue"
          date-kind="date"
          label=""
          :aria-label="filter.displayName"
          density="compact"
          variant="outlined"
          hide-details
        />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from "vue";
import type { EnumType, ListViewModel } from "coalesce-vue";
import type { FilterInfo } from "./use-list-filters";
import {
  filterKind,
  filterProp,
  getFilterValue,
  setFilterValue,
} from "./filter-value";

defineOptions({
  name: "c-list-filter-editor",
});

const props = defineProps<{
  filter: FilterInfo;
  list: ListViewModel;
}>();

const raw = computed({
  get: () => getFilterValue(props.list, props.filter.key),
  set: (v: string | null) => setFilterValue(props.list, props.filter.key, v),
});

const meta = computed(() => filterProp(props.list, props.filter.key));
const kind = computed(() => filterKind(props.list, props.filter));

// The server reads any * as "starts with" the rest, and "null" as null or blank text.
const textOp = ref<"is" | "starts" | "empty">(
  raw.value == "null" ? "empty" : raw.value?.includes("*") ? "starts" : "is",
);
const text = ref(
  raw.value == "null" ? "" : (raw.value ?? "").replaceAll("*", ""),
);
watch([textOp, text], ([op, t]) => {
  raw.value = op == "empty" ? "null" : !t ? null : op == "starts" ? t + "*" : t;
});

const listValues = computed({
  get: () => (raw.value ? raw.value.split(",") : []),
  set: (v: string[]) => (raw.value = v.length ? v.join(",") : null),
});
const enumOptions = computed(() => {
  const m: any = meta.value;
  const typeDef: EnumType | undefined =
    m?.type == "collection" ? m.itemType.typeDef : m?.typeDef;
  return (typeDef?.values ?? []).map((v) => ({
    value: v.value,
    title: v.displayName,
  }));
});

const timeValue = computed({
  get: () => (raw.value && raw.value != "null" ? raw.value : ""),
  set: (v: string) => (raw.value = v || null),
});

const valueOp = computed({
  get: () => (raw.value == "null" ? "empty" : "is"),
  set: (v: "is" | "empty") => (raw.value = v == "empty" ? "null" : null),
});

// The record picker opens as soon as it appears, ready to search.
const select = useTemplateRef<{ openMenu(): void }>("select");
watch(select, (el) => el?.openMenu());

// Other editors focus their first control when they open, and when "Is empty" is turned off.
const root = useTemplateRef<HTMLElement>("root");
function focusFirst() {
  if (kind.value == "select") return;
  // After the menu around the editor has moved focus into itself.
  setTimeout(() => {
    const controls = root.value?.querySelectorAll<HTMLElement>(
      "input:not([type=hidden]), button",
    );
    const fields = [...(controls ?? [])].filter((el) => el.tagName == "INPUT");
    (fields[0] ?? controls?.[0])?.focus();
  }, 50);
}
onMounted(focusFirst);
watch([textOp, valueOp], ([t, v]) => {
  if (t != "empty" && v != "empty") nextTick(focusFirst);
});

const selectValue = computed({
  get: () => props.filter.value,
  set: (v: any) => (props.filter.value = v),
});

const dateValue = computed({
  // A value from the URL can include a time; the editor picks a day.
  get: () =>
    raw.value && raw.value != "null"
      ? new Date(raw.value.slice(0, 10) + "T00:00")
      : null,
  set: (v: Date | null) => {
    if (!v) return (raw.value = null);
    const pad = (n: number) => String(n).padStart(2, "0");
    raw.value = `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`;
  },
});
</script>

<style lang="scss">
.c-list-filter-editor {
  .c-list-filter-editor--ops {
    margin-bottom: 12px;
  }
  // Many picked records scroll inside the field instead of growing the editor.
  .c-select .v-field__input {
    max-height: 120px;
    overflow-y: auto;
  }
}
</style>
