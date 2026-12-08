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
        class="mb-3"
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

    <div v-else-if="kind == 'enum-all'">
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

    <v-combobox
      v-else-if="kind == 'values'"
      v-model="listValues"
      :aria-label="filter.displayName"
      multiple
      chips
      closable-chips
      density="compact"
      variant="outlined"
      hide-details
    />

    <!-- Enums, numbers, dates and records: some value, or empty -->
    <template v-else>
      <v-btn-toggle
        v-model="valueOp"
        mandatory
        density="compact"
        variant="outlined"
        divided
        class="mb-3"
      >
        <v-btn value="is" size="small">{{
          kind == "date" ? "On" : "Is"
        }}</v-btn>
        <v-btn value="empty" size="small">Is empty</v-btn>
      </v-btn-toggle>
      <template v-if="valueOp == 'is'">
        <div v-if="kind == 'enum'">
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
          v-else-if="kind == 'number'"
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
import type { EnumType, ListViewModel, Property } from "coalesce-vue";
import type { FilterInfo } from "./use-list-filters";

defineOptions({
  name: "c-list-filter-editor",
});

const props = defineProps<{
  filter: FilterInfo;
  list: ListViewModel;
}>();

/** The filter value as it's sent to the server. */
const raw = computed({
  get: (): string | null => {
    const v = props.list.$params.filter?.[props.filter.key];
    // null is an active filter for empty values.
    return v === undefined ? null : v === null ? "null" : String(v);
  },
  set: (v: string | null) => {
    const filter = (props.list.$params.filter ??= {});
    if (v == null || v === "") delete filter[props.filter.key];
    else filter[props.filter.key] = v;
  },
});

/** The property's own metadata. use-list-filters widens some types for its inputs. */
const meta = computed(
  () => props.list.$metadata.props[props.filter.key] as Property | undefined,
);

const kind = computed(() => {
  if (props.filter.selectFor) return "select";
  const m = meta.value;
  if (!m) return "text";
  if (m.type == "collection") {
    // The server matches a collection only when it has every value.
    return m.itemType.type == "enum" ? "enum-all" : "values";
  }
  if (m.type == "boolean") return "boolean";
  if (m.type == "enum") return "enum";
  if (m.type == "number") return "number";
  if (m.type == "date") return m.dateKind == "time" ? "time" : "date";
  return "text";
});

// ---- text: the server reads a trailing * as "starts with"
// The server reads any * as "starts with" the rest.
// "null" matches null or blank text.
const textOp = ref<"is" | "starts" | "empty">(
  raw.value == "null" ? "empty" : raw.value?.includes("*") ? "starts" : "is",
);
const text = ref(
  raw.value == "null" ? "" : (raw.value ?? "").replaceAll("*", ""),
);
watch([textOp, text], ([op, t]) => {
  raw.value = op == "empty" ? "null" : !t ? null : op == "starts" ? t + "*" : t;
});

// ---- comma-separated values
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
      "input:not([type=hidden]):not([type=checkbox]), input[type=checkbox], button",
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
  // Many picked records scroll inside the field instead of growing the editor.
  .c-select .v-field__input {
    max-height: 120px;
    overflow-y: auto;
  }
}
</style>
