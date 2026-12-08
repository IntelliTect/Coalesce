<template>
  <div v-if="shown.length || addButton" class="c-list-filter-chips">
    <v-menu
      v-for="f in shown"
      :key="f.key"
      :model-value="bar.openKey == f.key"
      :close-on-content-click="false"
      location="bottom start"
      min-width="0"
      @update:model-value="(open: boolean) => setOpen(f.key, open)"
    >
      <template #activator="{ props: menuProps }">
        <v-chip
          v-bind="menuProps"
          class="c-list-filter-chips--chip"
          :class="[
            'c-list-filter-chips--chip-' + f.key,
            { 'c-list-filter-chips--chip-unset': !f.isActive },
          ]"
          size="small"
          variant="outlined"
          :closable="f.isActive"
          :close-label="'Remove ' + f.displayName + ' filter'"
          :title="
            f.isActive
              ? f.displayName +
                ':' +
                chipParts(f, Infinity)
                  .map((p) => p.text)
                  .join('')
              : undefined
          "
          @click:close="f.remove()"
        >
          <span class="c-list-filter-chips--label">{{
            f.isActive ? f.displayName + ":" : f.displayName
          }}</span>
          <template v-if="f.isActive">
            <span v-for="(p, i) in chipParts(f)" :key="i" :class="p.class">{{
              p.text
            }}</span>
          </template>
          <v-icon v-else end size="x-small">fa fa-caret-down</v-icon>
        </v-chip>
      </template>
      <v-card class="c-list-filter-chips--editor" width="400" max-width="90vw">
        <div class="c-list-filter-chips--editor-title">{{ f.displayName }}</div>
        <c-list-filter-editor :filter="f" :list="list" />
        <div class="c-list-filter-chips--editor-actions">
          <v-btn
            v-if="f.isActive"
            size="small"
            variant="text"
            @click="
              f.remove();
              setOpen(f.key, false);
            "
          >
            Remove
          </v-btn>
          <v-spacer />
          <v-btn
            size="small"
            variant="flat"
            color="primary"
            @click="setOpen(f.key, false)"
          >
            Done
          </v-btn>
        </div>
      </v-card>
    </v-menu>

    <c-list-filter-add
      v-if="addButton"
      :list="list"
      :exclude="pinned"
      size="small"
    />

    <v-spacer />
    <v-btn
      v-if="activeFilters.length > 1"
      class="c-list-filter-chips--clear"
      size="small"
      variant="text"
      @click="clear"
    >
      Clear filters
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, toRef, watchEffect } from "vue";
import {
  ListViewModel,
  modelDisplay,
  valueDisplay,
  type ModelType,
  type Property,
} from "coalesce-vue";
import { useListFilters, type FilterInfo } from "./use-list-filters";
import { useFilterBarState } from "./use-filter-bar";
import CListFilterEditor from "./c-list-filter-editor.vue";
import CListFilterAdd from "./c-list-filter-add.vue";

defineOptions({
  name: "c-list-filter-chips",
});

const props = withDefaults(
  defineProps<{
    list: ListViewModel;

    /** Names of filters to always show as chips, ready to set, even when they have no value. */
    pinned?: string[];

    /** Show a button to add a filter. Without it, nothing shows until a filter is set or pinned. */
    addButton?: boolean;
  }>(),
  { addButton: true },
);

const { filters, activeFilters } = useListFilters(toRef(props, "list"));

const bar = computed(() => useFilterBarState(props.list));

const shown = computed(() =>
  filters.value.filter(
    (f) =>
      f.isActive ||
      f.key == bar.value.pendingKey ||
      props.pinned?.includes(f.key),
  ),
);

function setOpen(key: string, open: boolean) {
  bar.value.openKey = open ? key : null;
  if (!open && bar.value.pendingKey == key) bar.value.pendingKey = null;
}

function clear() {
  for (const f of activeFilters.value) f.remove();
}

// ---- Chip text

type ChipPart = { text: string; class?: string };

/** The chip text after the filter's name, naming up to `limit` of its values and counting the rest. */
function chipParts(f: FilterInfo, limit = 2): ChipPart[] {
  const [op, values, sep] = chipText(f);
  const parts: ChipPart[] = [];
  if (op) parts.push({ text: " " + op, class: "c-list-filter-chips--op" });
  values.slice(0, limit).forEach((v, i) => {
    const space = i ? sep : " ";
    if (v == null) {
      parts.push({ text: space });
      parts.push({ text: "empty", class: "c-list-filter-chips--empty" });
    } else {
      parts.push({ text: space + v });
    }
  });
  if (values.length > limit) {
    parts.push({ text: ` +${values.length - limit} more` });
  }
  return parts;
}

/** A filter's operator (none for equals), its values (null for empty), and the word between values. */
function chipText(f: FilterInfo): [string, (string | null)[], string] {
  const value = props.list.$params.filter?.[f.key];
  const raw = value === null ? "null" : String(value ?? "");
  if (raw == "null") return ["", [null], ""];
  const meta = props.list.$metadata.props[f.key] as Property | undefined;
  try {
    if (f.selectFor) {
      return ["", raw.split(",").map((k) => recordName(f, k)), " or "];
    }
    switch (meta?.type) {
      case "string":
        // The server reads any * as "starts with" the rest.
        return raw.includes("*")
          ? ["starts with", [`“${raw.replaceAll("*", "")}”`], ""]
          : ["", [`“${raw}”`], ""];
      case "boolean":
        return ["", [raw == "true" ? "Yes" : "No"], ""];
      case "collection":
        return [
          "has",
          raw.split(",").map((v) => itemDisplay(v, meta.itemType)),
          " and ",
        ];
      case "date":
        // A day without a time matches the whole day.
        return [
          "on",
          [
            valueDisplay(raw, {
              ...meta,
              dateKind: meta.dateKind == "time" ? "time" : "date",
            }) ?? raw,
          ],
          "",
        ];
      case undefined:
        return ["", [raw], ""];
      default:
        return [
          "",
          raw
            .split(",")
            .map((v) => (v == "null" ? null : itemDisplay(v, meta))),
          " or ",
        ];
    }
  } catch {
    // An unparsable value, e.g. one typed into the URL by hand.
    return ["", [raw], ""];
  }
}

function itemDisplay(v: string, meta: any) {
  return valueDisplay(meta.type == "enum" ? +v : v, meta) ?? v;
}

// ---- Names for related records, loaded once per key

const names = reactive(new Map<string, string>());
const requested = new Set<string>();

function selectType(f: FilterInfo): ModelType {
  const s: any = f.selectFor;
  return s.type == "model" && "typeDef" in s ? s.typeDef : s;
}

function recordName(f: FilterInfo, key: string) {
  return names.get(selectType(f).name + ":" + key) ?? key;
}

watchEffect(() => {
  for (const f of activeFilters.value) {
    if (!f.selectFor || f.isNull) continue;
    const type = selectType(f);
    const keys = String(props.list.$params.filter?.[f.key] ?? "")
      .split(",")
      .filter((k) => k && !requested.has(type.name + ":" + k));
    if (!keys.length) continue;
    keys.forEach((k) => requested.add(type.name + ":" + k));

    const lookup = new ListViewModel.typeLookup![type.name]();
    lookup.$params.filter = { [type.keyProp.name]: keys.join(",") };
    lookup.$params.pageSize = keys.length;
    lookup
      .$load()
      .then(() => {
        for (const item of lookup.$items as any[]) {
          names.set(
            type.name + ":" + item[type.keyProp.name],
            modelDisplay(item) ?? "",
          );
        }
      })
      .catch(() => {
        // Try again on the next change.
        keys.forEach((k) => requested.delete(type.name + ":" + k));
      });
  }
});
</script>

<style lang="scss">
.c-list-filter-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.c-list-filter-chips--chip {
  max-width: 420px;

  .v-chip__content {
    display: block;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.c-list-filter-chips--label {
  font-weight: 600;
}
.c-list-filter-chips--op,
.c-list-filter-chips--empty {
  opacity: var(--v-medium-emphasis-opacity);
}
.c-list-filter-chips--empty {
  font-style: italic;
}
.c-list-filter-chips--chip-unset {
  border-style: dashed;
}
.c-list-filter-chips--editor {
  padding: 12px 16px;
}
.c-list-filter-chips--editor-title {
  font-weight: 600;
  margin-bottom: 8px;
}
.c-list-filter-chips--editor-actions {
  display: flex;
  align-items: center;
  margin-top: 12px;
}
</style>
