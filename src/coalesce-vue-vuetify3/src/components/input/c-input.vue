<script lang="ts">
const primitiveTypes = ["string", "number", "date", "enum", "boolean"];

const passwordWrapper = defineComponent({
  name: "CPasswordInput",
  data() {
    return {
      shown: false,
    };
  },
  render() {
    const data = {
      ...this.$attrs,
    } as Record<string, unknown>;
    data["append-inner-icon"] ??= !this.shown ? "fa fa-eye" : "fa fa-eye-slash";
    data.type = this.shown ? "text" : "password";
    addHandler(data, "click:appendInner", () => (this.shown = !this.shown));
    return h(VTextField, data, this.$slots);
  },
});

// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
function addHandler(data: any, eventName: string, handler: Function) {
  eventName = toHandlerKey(eventName);
  // consider using mergeProps (import from vue) here?
  const oldValue = data[eventName];
  if (oldValue == null) {
    data[eventName] = handler;
  } else if (typeof oldValue == "function") {
    // TODO: Does this work in vue3?
    data[eventName] = [oldValue, handler];
  } else {
    oldValue.push(handler);
  }
}

type _ValueType<
  TModel extends Model | DataSource | AnyArgCaller | undefined,
  TFor extends ForSpec<TModel>,
> =
  TModel extends AnyArgCaller<any, infer TArgsObj>
    ? TFor extends keyof TArgsObj
      ? TArgsObj[TFor]
      : any
    : TFor extends Value
      ? MetadataToModelType<TFor>
      : TFor extends string
        ? TFor extends keyof ModelTypeLookup
          ? ModelTypeLookup[TFor]
          : TModel extends Model
            ? TFor extends PropNames<TModel["$metadata"]>
              ? MetadataToModelType<TModel["$metadata"]["props"][TFor]>
              : any
            : any
        : any;

// _ValueType and _MetadataType both resolve TModel+TFor through the same branching:
//   - ApiState caller → method param args type / param metadata
//   - Direct metadata object ref → MetadataToModelType / TFor itself
//   - String enum type name → EnumTypeLookup / synthetic EnumValue
//   - String prop name on a model → MetadataToModelType of prop / prop metadata
//
// _ValueType resolves to the concrete TS value type (e.g. number, string, Statuses).
// _MetadataType resolves to the Coalesce metadata descriptor (e.g. EnumValue, Property).
//
// SelectSlotItemType uses _MetadataType to guard whether the field is enum-related,
// then _ValueType to narrow the EnumMember's `value`/`strValue` to the concrete enum type.

type _MetadataType<
  TModel extends Model | DataSource | AnyArgCaller | undefined,
  TFor extends ForSpec<TModel>,
> = TModel extends AnyArgCaller & {
  $metadata?: infer TMethod extends Method;
}
  ? TFor extends keyof TMethod["params"]
    ? TMethod["params"][TFor]
    : never
  : TFor extends Value
    ? TFor
    : TFor extends string
      ? TFor extends keyof EnumTypeLookup
        ? // Wrap in synthetic EnumValue so stage 2's guard is uniform.
          // MetadataToModelType resolves this via typeDef.name → EnumTypeLookup.
          EnumValue & { readonly typeDef: { readonly name: TFor } }
        : TModel extends Model
          ? TFor extends PropNames<TModel["$metadata"]>
            ? TModel["$metadata"]["props"][TFor]
            : never
          : never
      : never;

type SelectSlotItemType<
  TModel extends Model | DataSource | AnyArgCaller | undefined,
  TFor extends ForSpec<TModel>,
> =
  // `infer R` makes this distributive over union types like Property,
  // so that enum members of the union pass the guard even when the full union wouldn't.
  _MetadataType<TModel, TFor> extends infer R
    ? R extends EnumValue | (CollectionValue & { itemType: EnumValue })
      ? EnumMember & {
          readonly value: _ValueType<TModel, TFor> extends number
            ? _ValueType<TModel, TFor>
            : number;
          readonly strValue: _ValueType<TModel, TFor> extends string
            ? _ValueType<TModel, TFor>
            : string;
        }
      : never
    : never;

// Duplicated from Vuetify because Vuetify doesn't export this type
// https://github.com/vuetifyjs/vuetify/blob/a36dfb8c4764376ce2af0d994983238dbd96f5bf/packages/vuetify/src/composables/list-items.ts#L10
interface ListItem<T = any> {
  value: any;
  raw: T;
  title: string;
  props: {
    [key: string]: any;
    title: string;
    value: any;
  };
  children?: ListItem<T>[];
}

// Detect Vuetify 4 by checking if VSelect's item slot has `internalItem` in its props.
// In V4, `item` is the raw value and `internalItem` is the ListItem wrapper.
// In V3, `item` is the ListItem wrapper.
type _IsVuetify4 = VSelect["$slots"] extends {
  item?: (props: infer P) => any;
}
  ? P extends { internalItem: any }
    ? true
    : false
  : false;

type _SelectionSlotProps<T> = _IsVuetify4 extends true
  ? { item: T; internalItem: ListItem<T>; index: number }
  : { item: ListItem<T>; index: number };

type _InheritedSlots<
  TModel extends Model | DataSource | AnyArgCaller | undefined,
  TFor extends ForSpec<TModel>,
> =
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  SelectSlotItemType<TModel, TFor> extends {}
    ? // These slots for v-select/v-autocomplete are duplicated from Vuetify because Vuetify doesn't export their types correctly for generic components.
      // The slot shapes adapt based on the installed Vuetify version (3 vs 4).
      Omit<VInput["$slots"] & VField["$slots"], "default"> & {
        item?(
          props: _SelectionSlotProps<SelectSlotItemType<TModel, TFor>> & {
            props: Record<string, unknown>;
          },
        ): any;
        chip?(
          props: _SelectionSlotProps<SelectSlotItemType<TModel, TFor>> & {
            props: Record<string, unknown>;
          },
        ): any;
        selection?(
          props: _SelectionSlotProps<SelectSlotItemType<TModel, TFor>>,
        ): any;
      }
    : Omit<VInput["$slots"] & VField["$slots"], "default">;

// This extra mapped type prevents vue-tsc from getting confused
// and failing to emit any types at all. When it encountered the mapped type,
// it doesn't know how to handle it and so leaves it un-transformed.
type InheritedSlots<
  TModel extends Model | DataSource | AnyArgCaller | undefined,
  TFor extends ForSpec<TModel>,
> = {
  [Property in keyof _InheritedSlots<TModel, TFor>]?: _InheritedSlots<
    TModel,
    TFor
  >[Property];
};

// This isn't perfect because c-input delegates to so many different types,
// but its good enough to get most of them.
type InheritedProps = Omit<
  VInput["$props"] & VField["$props"],
  | InheritExcludePropNames
  | "direction"
  | "rules"
  | "focused"
  | "dirty"
  | "active"
>;
</script>

<script
  lang="ts"
  setup
  generic="
    TModel extends Model | DataSource | AnyArgCaller | undefined,
    TFor extends ForSpec<TModel> = any
  "
>
import { defineComponent, h, shallowRef, toHandlerKey, useAttrs } from "vue";
import {
  buildVuetifyAttrs,
  InheritExcludePropNames,
  useMetadataProps,
  type ForSpec,
} from "../c-metadata-component";
import { TypedValidationRule } from "../../util";
import {
  type Model,
  type DataSource,
  type AnyArgCaller,
  mapValueToModel,
  parseValue,
  ModelTypeLookup,
  PropNames,
  Value,
  MetadataToModelType,
  EnumValue,
  CollectionValue,
  EnumTypeLookup,
  EnumMember,
  Method,
  isDateOrTimeValue,
  isTemporalType,
  durationToJSON,
  toDuration,
} from "coalesce-vue";

import CSelect from "./c-select.vue";
import CSelectManyToMany from "./c-select-many-to-many.vue";
import CSelectValues from "./c-select-values.vue";
import CDisplay from "../display/c-display.vue";
import CDatetimePicker from "./c-datetime-picker.vue";
import {
  VAutocomplete,
  VCheckbox,
  VField,
  VFileInput,
  VInput,
  VSelect,
  VSwitch,
  VTextarea,
  VTextField,
} from "vuetify/components";

type ValueType = _ValueType<TModel, TFor>;

defineOptions({
  name: "c-input",
  inject: {
    "c-input-props": { default: {} },
  },
});

const props = withDefaults(
  defineProps<
    {
      /** An object owning the value to be edited that is specified by the `for` prop. */
      model?: TModel | null;

      /** A metadata specifier for the value being bound. One of:
       * * A string with the name of the value belonging to `model`. E.g. `"firstName"`.
       * * A direct reference to the metadata object. E.g. `model.$metadata.props.firstName`.
       * * A string in dot-notation that starts with a type name. E.g. `"Person.firstName"`.
       */
      for: TFor;

      rules?: Array<TypedValidationRule<ValueType>>;

      modelValue?: ValueType | null;

      /** For string inputs, renders a textarea instead of a single-line input if specified. */
      textarea?: boolean | null;

      /** For boolean inputs, renders a v-checkbox instead of a v-switch if specified. */
      checkbox?: boolean | null;

      /** For enum inputs, a function that can be used to filter the values available for selection. */
      filter?: SelectSlotItemType<TModel, TFor> extends never
        ? never
        : SelectSlotItemType<TModel, TFor> extends EnumMember
          ? (value: EnumMember) => boolean
          : never;
    } & /* @vue-ignore */ InheritedProps
  >(),
  // Have to detect if textarea has been explicitly specified - can't let it default false
  { textarea: undefined },
);

const { valueMeta: valueMetaRef, valueOwner: valueOwnerRef } =
  useMetadataProps(props);

const emit = defineEmits<{
  (e: "update:modelValue", v: ValueType | null): void;
}>();

const attrs = useAttrs();

const slots = defineSlots<InheritedSlots<TModel, TFor>>();

// durationText keeps the text typed into a duration field until the bound value changes.
const durationText = shallowRef<{ text: string; value: unknown } | null>(null);

function render() {
  const valueMeta = valueMetaRef.value;
  const valueOwner = valueOwnerRef.value;

  if (!valueMeta || !("role" in valueMeta)) {
    throw Error(
      "c-input requires value metadata. Specify it with the 'for' prop'",
    );
  }

  let data = {
    ...attrs, // Includes any non-props, as well as event handlers.
    rules: props.rules ?? attrs.rules,
    modelValue: valueOwner
      ? valueOwner[valueMeta.name]
      : primitiveTypes.includes(valueMeta.type) ||
          isTemporalType(valueMeta.type) ||
          valueMeta.type == "duration"
        ? mapValueToModel(props.modelValue, valueMeta)
        : props.modelValue,
  } as any;
  if (data.rules === undefined) delete data.rules;

  // Do not pass the default slot through to vuetify.
  // It will put it in a weird spot in most inputs.
  // @ts-expect-error `default` slot already forbidden by types - this is a runtime safety check.
  const { default: defaultSlot, ...vuetifySlots } = slots;

  // Handle components that delegate to other c-metadata-component based components.
  // These components don't need to have complex attributes computed
  // because they will perform the same computation of attributes themselves.
  // They do this because they're designed to be used as standalone components
  // (and not strictly as components that have been delegated to by c-input).
  if (isDateOrTimeValue(valueMeta)) {
    data.model = props.model;
    data.for = props.for;
    addHandler(data, "update:modelValue", (v: any) =>
      emit("update:modelValue", v),
    );
    return h(CDatetimePicker, data, vuetifySlots);
  }

  switch (valueMeta.type) {
    case "model":
      data.model = props.model;
      data.for = props.for;
      addHandler(data, "update:modelValue", (v: any) =>
        emit("update:modelValue", v),
      );
      return h(CSelect as any, data, vuetifySlots);

    case "collection":
      data.model = props.model;
      data.for = props.for;

      if ("manyToMany" in valueMeta) {
        addHandler(data, "update:modelValue", (v: any) =>
          emit("update:modelValue", v),
        );
        return h(CSelectManyToMany as any, data, vuetifySlots);
      } else if (
        valueMeta.itemType.type == "model" &&
        valueMeta.role == "value"
      ) {
        // Plain (non-relational) collections of models.
        // E.g. for method parameters.
        data.model = props.model;
        data.for = props.for;
        addHandler(data, "update:modelValue", (v: any) =>
          emit("update:modelValue", v),
        );
        return h(CSelect as any, data, vuetifySlots);
      } else if (
        valueMeta.itemType.type != "model" &&
        valueMeta.itemType.type != "object" &&
        valueMeta.itemType.type != "enum" &&
        valueMeta.itemType.type != "file"
      ) {
        addHandler(data, "update:modelValue", (v: any) =>
          emit("update:modelValue", v),
        );
        return h(CSelectValues as any, data, vuetifySlots);
      }
  }

  // We've now handled any components that will do their own computation of these
  // attributes via c-metadata-component's inputBindAttrs.
  // We now need to compute them in order to render components
  // that delegate directly to vuetify components.
  data = buildVuetifyAttrs(valueMeta, props.model, data);

  const onInput = (value: any) => {
    // For string inputs, convert empty strings to null since they are
    // visually indistinct to users and null is the baseline default value.
    // This is consistent with how number inputs handle empty values.
    // If we don't do this, then a field that starts null, then the user types,
    // and then they delete all characters would end back at emptystring instead of the initial null value.
    // This then breaks some validation like PhoneAttribute and others that don't allow emptystring.
    if (value === "" && valueMeta.type === "string") {
      value = null;
    } else {
      value = parseValue(value, valueMeta);
    }

    if (valueOwner && valueMeta) {
      valueOwner[valueMeta.name] = value;
    }
    emit("update:modelValue", value);
  };

  // Handle components that delegate immediately to Vuetify
  switch (valueMeta.type) {
    case "string":
    case "number":
      if ("createOnly" in valueMeta && valueMeta.createOnly) {
        // If this is a create-only property (e.g. an editable primary key),
        // emit the value on change(leaving the field)
        // instead of on every keystroke. If we were to emit on every keystroke,
        // the very first character the user types would end up as the field value
        // when autosaves are being used.
        addHandler(data, "change", (valueOrEvent: Event | string) => {
          if (valueOrEvent instanceof Event) {
            // Vuetify3: workaround https://github.com/vuetifyjs/vuetify/issues/16637
            if (
              valueOrEvent.target instanceof HTMLInputElement ||
              valueOrEvent.target instanceof HTMLTextAreaElement
            ) {
              onInput(valueOrEvent.target.value);
            }
          } else {
            onInput(valueOrEvent);
          }
        });
      } else {
        addHandler(data, "update:modelValue", onInput);
      }

      if (valueMeta.type == "number") {
        // For numeric values, use a numeric text field.
        data.type = "number";
        return h(VTextField, data, vuetifySlots);
      }

      if (
        (props.textarea || valueMeta.subtype == "multiline") &&
        props.textarea !== false
      ) {
        return h(VTextarea, data, vuetifySlots);
      }

      if (!data.type && valueMeta.subtype) {
        switch (valueMeta.subtype) {
          case "email":
          case "tel":
            data.type = valueMeta.subtype;
            break;

          case "color":
            // Make clicks on the entire vuetify text field element trigger the color picker.
            // Without this, only clicks on the html input element itself, inside the text field, will open the picker.
            addHandler(data, "mouseup", function (e: MouseEvent) {
              const t = e.currentTarget as HTMLElement | null;
              if (t?.matches(".v-input__slot"))
                t.querySelector("input")?.click();
            });
            data.type = valueMeta.subtype;
            // A native color input can't be empty; it shows black instead.
            if (data.modelValue == null) {
              data.class = [data.class, "c-input--color-empty"];
            }
            if (!valueMeta.rules?.required) {
              data.clearable ??= true;
              // Clearing fires no `change`, which is all a create-only field listens to.
              if ("createOnly" in valueMeta && valueMeta.createOnly) {
                addHandler(data, "click:clear", () => onInput(null));
              }
            }
            break;

          case "url":
          case "url-image":
            data.type = "url";
            break;

          case "password":
            return h(passwordWrapper, data, vuetifySlots);
        }
      }
      return h(VTextField, data, vuetifySlots);

    case "duration": {
      const value = data.modelValue;
      // Compare against the unmapped value, because mapValueToModel makes a new Duration from a string on every render.
      const source = valueOwner ? value : props.modelValue;
      const typedState = durationText.value;
      const typed =
        typedState && typedState.value === source ? typedState.text : null;
      data.modelValue = typed ?? (value == null ? null : durationToJSON(value));
      addHandler(data, "update:modelValue", (text: string | null) => {
        if (text == null) {
          // Vuetify's clear button and form reset set null, with no change event.
          durationText.value = null;
          onInput(null);
        } else {
          durationText.value = { text, value: source };
        }
      });

      // Rules get the parsed Duration, or the text if it isn't a valid duration.
      data.validationValue =
        typed == null
          ? value
          : typed.trim()
            ? (toDuration(typed) ?? typed)
            : null;
      data.rules = [
        (v: unknown) => typeof v != "string" || "Invalid duration.",
        ...(data.rules ?? []).map((rule: unknown) =>
          typeof rule == "function"
            ? (v: unknown) => typeof v == "string" || rule(v)
            : rule,
        ),
      ];
      data.placeholder ??= "hh:mm:ss";

      // The value is set on change so that partly typed text isn't parsed.
      addHandler(data, "change", (valueOrEvent: Event | string) => {
        const text =
          typeof valueOrEvent == "string"
            ? valueOrEvent
            : (valueOrEvent.target as HTMLInputElement).value;
        const parsed = text.trim() ? toDuration(text) : null;
        if (parsed !== undefined) {
          // Show the committed value in the standard format, even if it didn't change.
          durationText.value = null;
          onInput(parsed);
        }
      });
      return h(VTextField, data, vuetifySlots);
    }

    case "boolean":
      addHandler(data, "update:modelValue", onInput);
      if (props.checkbox) {
        return h(VCheckbox, data, vuetifySlots);
      }
      return h(VSwitch, data, vuetifySlots);

    case "enum":
      addHandler(data, "update:modelValue", onInput);
      let items = valueMeta.typeDef.values;
      if (props.filter) {
        items = items.filter(props.filter);
      }
      data.items = items;
      data["item-title"] = "displayName" satisfies keyof EnumMember;
      data["item-value"] = (
        valueMeta.typeDef.format === "string" ? "strValue" : "value"
      ) satisfies keyof EnumMember;
      // maps to the prop "subtitle" on v-list-item
      data["item-props"] = (item: EnumMember) => ({
        subtitle: item.description,
      });
      return h(VSelect, data, vuetifySlots);

    case "file":
      // Unwrap array on input. Vuetify used to not do this, and then they made a breaking change.
      // https://github.com/vuetifyjs/vuetify/commit/581bbbcab572074ab090b244d54a34c062404992
      // This wrapper maintains compatibility before and after this breaking change.
      const updateHandler: VFileInput["$props"]["onUpdate:modelValue"] = (
        value,
      ) => onInput(Array.isArray(value) ? value[0] : value);
      addHandler(data, "update:modelValue", updateHandler);

      data.accept ??= valueMeta.fileType;

      return h(VFileInput, data, vuetifySlots);

    case "collection":
      if (valueMeta.itemType.type == "file") {
        // This is how static bool flag props are passed in vue.
        // We don't use `props` because `multiple` as an explicit prop
        // for `v-file-input` was only added quite recently.
        // Doing it like this will work in older vuetify versions too.
        data.multiple = "";
        data.modelValue ??= [];
        data.accept ??= valueMeta.itemType.fileType;

        addHandler(data, "update:modelValue", onInput);
        return h(VFileInput, data, vuetifySlots);
      } else if (valueMeta.itemType.type == "enum") {
        let items = valueMeta.itemType.typeDef.values;
        if (props.filter) {
          items = items.filter(props.filter);
        }
        data.items = items;
        data.multiple = true;
        data["chips"] = true;
        data["closable-chips"] = true;
        data["item-title"] = "displayName";
        data["item-value"] = (
          valueMeta.itemType.typeDef.format === "string" ? "strValue" : "value"
        ) satisfies keyof EnumMember;
        // maps to the prop "subtitle" on v-list-item
        data["item-props"] = (item: any) => ({ subtitle: item.description });

        addHandler(data, "update:modelValue", onInput);
        return h(VAutocomplete, data, vuetifySlots);
      }
  }

  // Fall back to just displaying the value.
  if (defaultSlot) {
    return defaultSlot();
  }

  return h(
    "div",
    {
      class: "input-group input-group--dirty input-group--text-field",
    },
    [
      h("label", data.label),
      h("p", [
        h(CDisplay, {
          class: "subtitle-1",
          props: {
            value: data.value,
            model: props.model,
            for: props.for,
          },
        }),
      ]),
    ],
  );
}
</script>

<template>
  <render />
</template>

<style lang="scss">
.c-input--color-empty input[type="color"] {
  opacity: 0;
}
</style>
