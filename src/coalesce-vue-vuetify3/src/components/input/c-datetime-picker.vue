<template>
  <v-text-field
    v-if="native"
    v-bind="inputBindAttrs"
    v-model:focused="focused"
    class="c-datetime-picker"
    :type="
      internalDateKind == 'time'
        ? 'time'
        : internalDateKind == 'date'
          ? 'date'
          : 'datetime-local'
    "
    :modelValue="nativeValue"
    :rules="effectiveRules"
    :validation-value="rawValue"
    :error-messages="error"
    :readonly="isReadonly"
    :disabled="isDisabled"
    autocomplete="off"
    @change="textInputChanged($event, true)"
  >
    <template v-for="(_, slot) of $slots as {}" #[slot]="scope">
      <slot :name="slot" v-bind="scope as any" />
    </template>
  </v-text-field>

  <v-text-field
    v-else
    ref="rootRef"
    v-bind="textFieldAttrs"
    v-model:focused="focused"
    class="c-datetime-picker"
    :role="canUserOpenMenu ? 'combobox' : undefined"
    :aria-expanded="canUserOpenMenu ? menu : undefined"
    :aria-controls="canUserOpenMenu ? popupId : undefined"
    :class="{ 'has-today-btn': showTodayButton }"
    :rules="effectiveRules"
    :modelValue="internalTextValue == null ? displayedValue : internalTextValue"
    :validation-value="rawValue"
    :error-messages="error"
    :inputmode="inputmode"
    :readonly="isTextReadonly"
    :disabled="isDisabled"
    autocomplete="off"
    @keydown.enter="acceptInput()"
    @keydown.escape="acceptInput()"
    @keydown.capture.down="onArrowKeydown"
    @keydown.capture.up="onArrowKeydown"
    @keydown.tab="
      acceptInput();
      closeMenu(false);
    "
    @update:model-value="textInputChanged($event, false)"
    @click:clear="acceptInput()"
    @click="onInputClick"
  >
    <template v-for="(_, slot) of $slots as {}" #[slot]="scope">
      <slot :name="slot" v-bind="scope as any" />
    </template>
    <template #default>
      <!-- TODO: Consider fullscreen modal on small devices -->
      <v-menu
        v-if="isInteractive"
        :modelValue="menu"
        activator="parent"
        content-class="c-datetime-picker__menu"
        :close-on-content-click="false"
        :open-on-click="false"
        stick-to-target
        :scroll-strategy="$vuetify.display.xs ? 'block' : undefined"
        min-width="1px"
        v-bind="menuProps"
        @update:model-value="!$event ? closeMenu() : openMenu()"
      >
        <v-card :id="popupId" class="d-flex" @keydown.enter="closeMenu()">
          <v-date-picker
            v-if="showDate"
            ref="datePickerRef"
            v-model:month="datePickerDisplayMonth"
            v-model:year="datePickerDisplayYear"
            :color="color!"
            :modelValue="toLocalDate(internalValueZoned)"
            tabindex="0"
            :rounded="false"
            :allowedDates="allowedDates as any"
            :min="minDate ? toLocalDate(startOfDay(minDate)) : undefined"
            :max="maxDate ? toLocalDate(endOfDay(maxDate)) : undefined"
            show-adjacent-months
            v-bind="datePickerProps"
            @update:model-value="dateChanged"
            @keydown="handleDateKeydown"
            @wheel.prevent="handleDatePickerScroll"
            @touchstart.passive="handleDatePickerTouchStart"
            @touchmove.prevent="handleDatePickerTouchMove"
          >
            <template v-if="showTodayButton" #actions>
              <v-btn :color @click="setToday"> Today </v-btn>
              <v-spacer />
            </template>
          </v-date-picker>

          <v-divider vertical></v-divider>

          <c-time-picker
            v-if="showTime"
            ref="timePickerRef"
            :model-value="internalValueZoned"
            :step="step ?? undefined"
            :min="minDate"
            :max="maxDate"
            :color
            @update:model-value="timeChanged"
            @navigate-out="handleTimePickerNavigateOut"
          >
            <template #header>
              {{ displayedTime || "&nbsp;" }}
            </template>
          </c-time-picker>
        </v-card>
        <v-btn
          :color
          size="x-small"
          icon="$complete"
          tabindex="-1"
          :title="$vuetify.locale.t('$vuetify.close')"
          :aria-label="$vuetify.locale.t('$vuetify.close')"
          class="c-datetime-picker__close-btn"
          @click="closeMenu()"
        >
        </v-btn>
      </v-menu>
    </template>
  </v-text-field>
</template>

<script lang="ts">
import { VTextField, VDatePicker, VMenu } from "vuetify/components";
import { TypedValidationRule } from "../../util";

type InheritedProps = Omit<
  VTextField["$props"],
  | InheritExcludePropNames
  | "readonly"
  | "disabled"
  | "rules"
  | "errorMessages"
  | "focused"
  | "onUpdate:focused"
  | "validationValue"
>;

type DatePickerProps = Omit<
  VDatePicker["$props"],
  InheritExcludePropNames | "position"
>;

type _InheritedSlots = Omit<VTextField["$slots"], "default">;
// This extra mapped type prevents vue-tsc from getting confused
// and failing to emit any types at all. When it encountered the mapped type,
// it doesn't know how to handle it and so leaves it un-transformed.
type InheritedSlots = {
  [Property in keyof _InheritedSlots]?: _InheritedSlots[Property];
};
</script>

<script
  lang="ts"
  setup
  generic="
    TModel extends Model | AnyArgCaller | undefined,
    TKind extends DateKind | TemporalTypeDiscriminator | null | undefined =
      undefined,
    TValue extends undefined extends TModel
      ? TKind extends TemporalTypeDiscriminator
        ? TemporalTypeMap[TKind]
        : Date | AnyTemporal
      : Date | AnyTemporal = undefined extends TModel
      ? TKind extends TemporalTypeDiscriminator
        ? TemporalTypeMap[TKind]
        : Date | AnyTemporal
      : Date | AnyTemporal
  "
>
/*
  This component is designed to work either with <... model="model" for="for" /> or with <... v-model="value" />
*/

import {
  format as formatWallClock,
  isValid,
  parse,
  setYear,
  setMonth,
  setDate,
  setHours,
  setMinutes,
  startOfDay,
  endOfDay,
  startOfHour,
  addDays,
  addMinutes,
} from "date-fns";
import { format, toZonedTime, fromZonedTime } from "date-fns-tz";
import {
  getDefaultTimeZone,
  parseDateUserInput,
  DateKind,
  AnyArgCaller,
  Model,
  DateValue,
  TemporalValue,
  TemporalTypeDiscriminator,
  AnyTemporal,
  TemporalPlainDate,
  TemporalPlainTime,
  TemporalPlainDateTime,
  TemporalInstant,
  TemporalTypeMap,
  isTemporal,
  isTemporalType,
  getTemporalType,
  getDateKind,
  temporalToDate,
  dateToTemporal,
  plainToWallClockDate,
  WallClockDate,
} from "coalesce-vue";
import { computed, mergeProps, ref, watch, useId, useTemplateRef } from "vue";
import { useDisplay } from "vuetify";
import {
  ForSpec,
  InheritExcludePropNames,
  useCustomInput,
  useMetadataProps,
} from "../c-metadata-component";
import CTimePicker from "./c-time-picker.vue";

defineOptions({
  name: "c-datetime-picker",

  // We manually pass attrs via inputBindAttrs, so disable the default Vue behavior.
  // If we don't do this, some HTML attrs (e.g. tabindex) will incorrectly be placed
  // on the root element rather than on the search field in the autocomplete.
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<
    {
      /** An object owning the value to be edited that is specified by the `for` prop. */
      model?: TModel | null;

      /** A metadata specifier for the value being bound. One of:
       * * A string with the name of the value belonging to `model`. E.g. `"startDate"`.
       * * A direct reference to the metadata object. E.g. `model.$metadata.props.startDate`.
       * * A string in dot-notation that starts with a type name. E.g. `"Person.startDate"`.
       */
      for?: ForSpec<TModel, DateValue | TemporalValue>;

      rules?: Array<
        | TypedValidationRule<Date>
        | TypedValidationRule<TemporalPlainDate>
        | TypedValidationRule<TemporalPlainTime>
        | TypedValidationRule<TemporalPlainDateTime>
        | TypedValidationRule<TemporalInstant>
      >;
      /** Specifies whether this input is picking date, time, or both.
       * A Temporal type also sets the type the picker emits when it is bound with `v-model`
       * and no `for`, and the bound value is null. */
      dateKind?: TKind;
      /** The format of the selected value displayed in the text field.*/
      dateFormat?: string | null;
      readonly?: boolean | null;
      disabled?: boolean | null;
      /** Use native HTML5 date picker rather than Vuetify. */
      native?: boolean | null;
      /** Defer publishing text typed into the field until the input is committed
       * with Enter, Tab, or Escape, or by moving focus out of the field.
       * Selections made in the date/time picker are always published immediately.
       * Also enabled by the `lazy` modifier on `v-model`. */
      lazy?: boolean | null;
      color?: string | null;
      closeOnDatePicked?: boolean | null;

      /** The IANA time zone name that the user will pick the date/time value in.
       * Falls back to the value configured with `coalesce-vue`'s `setDefaultTimeZone`
       * if the value bound to with `model`/`for` is a `DateTimeOffset`.
       * Ignored for the plain Temporal types, which have no time zone.
       */
      timeZone?: string | null;

      /** The allowed increments, in minutes, of the selectable value.
       * Value should divide 60 evenly, or be multiples of 60 */
      step?: number | null;

      /** The minimum date/time value allowed. */
      min?: Date | AnyTemporal | null;
      /** The maximum date/time value allowed. */
      max?: Date | AnyTemporal | null;
      /** An array of permitted dates (items should have a time of midnight),
       * or a function that returns true if a date is allowed for selection.
       * Does not impact time selection. */
      allowedDates?: null | Date[] | ((date: Date) => boolean);
      // Object containing extra props to pass through to `v-date-picker`.
      datePickerProps?: DatePickerProps;
      /** Props to pass to the underlying v-menu component */
      menuProps?: VMenu["$props"] & { [s: string]: any };
      /** How the date/time picker popup is opened:
       * * `field` (default) - clicking anywhere in the text field.
       * * `icon` - clicking the calendar/clock icon. The text field is left
       *   free for typing.
       * * `focus` - focusing the text field, including by clicking it.
       * * `picker-only` - clicking the text field, which cannot be typed into.
       * * `none` - by nothing in the component. `v-model:menu` still works.
       *
       * Arrow up/down also opens the popup, except when `none`.
       * Has no effect when `native`. */
      openOn?: "field" | "icon" | "focus" | "picker-only" | "none";
      /** Determines whether the 'Today' button is displayed in the date picker actions.
       * When enabled, the 'Today' button allows users to quickly select the current date. */
      showTodayButton?: boolean;
    } & /* @vue-ignore */ InheritedProps
  >(),
  { closeOnDatePicked: null, color: "primary", openOn: "field" },
);

defineSlots<InheritedSlots>();

const rootRef = useTemplateRef("rootRef");
const datePickerRef = useTemplateRef("datePickerRef");
const timePickerRef = useTemplateRef("timePickerRef");

const [modelValue, modelModifiers] = defineModel<TValue | null | undefined>();
const popupId = useId();

const { inputBindAttrs, valueMeta, valueOwner } = useMetadataProps(props);

const focused = ref(false);
const error = ref<string[]>([]);
/** The open state of the popup. */
const menu = defineModel<boolean>("menu", { default: false });
const internalTextValue = ref<string>();

const { mobile } = useDisplay();

// On mobile, suppress the virtual keyboard on initial tap (opening the picker menu instead).
// Only show the keyboard on a subsequent tap when the menu is already open.
const isEditingInput = ref(false);
const inputmode = computed(() =>
  mobile.value && !isEditingInput.value ? "none" : undefined,
);

// Set while closing the menu returns focus to the field, so that `openOn: focus`
// doesn't reopen it.
let ignoreNextFocus = false;

// Set while the popup is being opened by keyboard, which hands it focus.
let openedByKeyboard = false;

const { isDisabled, isReadonly, isInteractive } = useCustomInput(props);

// The popup itself exists whenever the field is interactive, even under
// `openOn: none`, so that `v-model:menu` can still open it. The field only
// carries combobox semantics when the user can expand it from the field.
const canUserOpenMenu = computed(
  () => isInteractive.value && props.openOn != "none",
);

// `picker-only` takes its value exclusively from the popup. This deliberately
// doesn't go through `props.readonly`, which would also disable the popup.
const isTextReadonly = computed(
  () => isReadonly.value || props.openOn == "picker-only",
);

const textFieldAttrs = computed(() => {
  const attrs: Record<string, any> = {
    // Defaults, listed first so that the caller's attrs win.
    placeholder: internalFormat.value,
    appendInnerIcon: appendInnerIcon.value,
    ...inputBindAttrs.value,
  };
  // A focusable icon is only wanted when it is the sole way to open the popup;
  // v-text-field makes the icon a tab stop as soon as it has a click handler.
  if (props.openOn == "icon") {
    // mergeProps keeps the caller's own listener alongside ours.
    return mergeProps(attrs, { "onClick:appendInner": onIconClick });
  }
  return attrs;
});

// A native input's change event is only raised once a whole date has been entered,
// so `lazy` has nothing to defer there.
const isLazy = computed(
  // An absent boolean prop is `false`, not undefined, so `??` wouldn't reach the modifier.
  () => !props.native && !!(props.lazy || modelModifiers.lazy),
);

const dateMeta = computed(() => {
  const meta = valueMeta.value;
  if (meta && (meta.type == "date" || isTemporalType(meta.type))) {
    return meta as DateValue | TemporalValue;
  }
  return null;
});

/** The bound value, which may be a `Date` or a Temporal value. */
const rawValue = computed((): Date | AnyTemporal | null | undefined => {
  if (valueOwner.value && dateMeta.value) {
    return (valueOwner.value as any)[dateMeta.value.name];
  }

  return modelValue.value;
});

/** The Temporal type of the bound value, or null if it is a `Date`. */
const temporalType = computed((): TemporalTypeDiscriminator | null => {
  const meta = dateMeta.value;
  if (meta) return isTemporalType(meta.type) ? meta.type : null;
  const kind = props.dateKind ?? undefined;
  return (
    getTemporalType(rawValue.value) ?? (isTemporalType(kind) ? kind : null)
  );
});

/** True if the picker works with a plain Temporal type, which it holds in a WallClockDate. */
const isWallClock = computed(
  () => !!temporalType.value && temporalType.value != "instant",
);

/**
 * Converts the value, or a bound, to the Date the pickers work with:
 * a WallClockDate for a plain Temporal type, or a local Date otherwise.
 */
function toDate(value: Date | AnyTemporal | null | undefined) {
  if (value == null) return value;
  const date = isTemporal(value)
    ? isWallClock.value && getTemporalType(value) != "instant"
      ? plainToWallClockDate(value)
      : temporalToDate(value)
    : value;
  if (!isWallClock.value) return date;

  const wallClock =
    date instanceof WallClockDate ? date : WallClockDate.fromFields(date);
  if (temporalType.value == "plainTime") {
    // A PlainTime is held on January 1st, so its bounds and default have to be too.
    wallClock.setFullYear(new Date().getFullYear(), 0, 1);
  }
  return wallClock;
}

/** A local Date with the fields of a WallClockDate, for Vuetify's date picker. */
function toLocalDate(date: Date | null | undefined) {
  if (!(date instanceof WallClockDate)) return date;
  const local = new Date(2000, 0, 1);
  local.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  local.setHours(date.getHours(), date.getMinutes());
  return local;
}

/** date-fns-tz copies dates into local Dates, so a WallClockDate is formatted with date-fns. */
function formatValue(date: Date, pattern: string) {
  return date instanceof WallClockDate
    ? formatWallClock(date, pattern)
    : format(date, pattern, { timeZone: internalTimeZone.value || undefined });
}

const minDate = computed(() => toDate(props.min));
const maxDate = computed(() => toDate(props.max));

/** The value to bind to the `value` of a native HTML5 date input */
const nativeValue = computed(() => {
  return internalValueZoned.value
    ? formatValue(internalValueZoned.value, nativeInternalFormat.value)
    : null;
});

const displayedValue = computed(() => {
  return internalValueZoned.value
    ? formatValue(internalValueZoned.value, internalFormat.value)
    : null;
});

const displayedTime = computed(() => {
  return internalValueZoned.value
    ? formatValue(
        internalValueZoned.value,
        "h:mm a" + (internalTimeZone.value ? " z" : ""),
      )
    : null;
});

const internalTimeZone = computed(() => {
  if (temporalType.value && temporalType.value != "instant") {
    return null;
  }
  if (props.timeZone) {
    return props.timeZone;
  }
  const meta = dateMeta.value;
  if (meta) {
    if (meta.type == "instant" || (meta.type == "date" && !meta.noOffset)) {
      // date is a DateTimeOffset, so TZ conversions are meaningful.
      return (
        getDefaultTimeZone() ?? Intl.DateTimeFormat().resolvedOptions().timeZone
      );
    } else {
      // date is a DateTime, where TZ conversions would actually be harmful. Don't use the default.
      return null;
    }
  }

  // This is a bare v-model usage of the component.
  // Don't use the default since we don't know the user's intent.
  return null;
});

/** The bound value as a `Date`, which the date and time pickers work with. */
const internalValue = computed(() => toDate(rawValue.value));

const internalValueZoned = computed(() => {
  const value = internalValue.value;
  if (!value || !internalTimeZone.value) return value;
  return toZonedTime(value, internalTimeZone.value);
});

const internalDateKind = computed((): DateKind => {
  if (props.dateKind) {
    return isTemporalType(props.dateKind)
      ? getDateKind({ type: props.dateKind })
      : props.dateKind;
  }
  if (dateMeta.value) return getDateKind(dateMeta.value);
  if (temporalType.value) return getDateKind({ type: temporalType.value });
  return "datetime";
});

const appendInnerIcon = computed(() => {
  const icon =
    internalDateKind.value == "time" ? "fa fa-clock" : "fa fa-calendar-alt";
  return canUserOpenMenu.value ? icon + " cursor-pointer" : icon;
});

const nativeInternalFormat = computed(() => {
  // These are the formats expected by HTMLInputElement.value
  // when its type is one of the native date/time types.
  switch (internalDateKind.value) {
    case "date":
      return "yyyy-MM-dd";
    case "time":
      return "HH:mm";
    case "datetime":
    default:
      return "yyyy-MM-dd'T'HH:mm";
  }
});

const internalFormat = computed(() => {
  if (props.native) {
    return nativeInternalFormat.value;
  }

  if (props.dateFormat) return props.dateFormat;
  switch (internalDateKind.value) {
    case "date":
      return "M/d/yyyy";
    case "time":
      return "h:mm a";
    case "datetime":
    default:
      return "M/d/yyyy h:mm a";
  }
});

/** The effective set of validation rules to pass to the text field. */
const effectiveRules = computed(() => {
  return props.rules ?? inputBindAttrs.value.rules;
});

const showDate = computed(() => {
  return (
    internalDateKind.value == "datetime" || internalDateKind.value == "date"
  );
});

const showTime = computed(() => {
  return (
    internalDateKind.value == "datetime" || internalDateKind.value == "time"
  );
});

/** The current time as a wall-clock time in internalTimeZone, like internalValueZoned. */
function createDefaultDate() {
  const zone = internalTimeZone.value;
  const date = zone ? toZonedTime(new Date(), zone) : toDate(new Date())!;
  if (internalDateKind.value == "date") {
    return startOfDay(date);
  } else {
    // Initialing with no minutes/seconds/milliseconds
    // is usually going to be more useful then picking the current time's minutes/seconds.
    return startOfHour(date);
  }
}

function parseUserInput(val: string) {
  let value: Date | null;
  const referenceDate = internalValueZoned.value || createDefaultDate();

  if (!val || !val.trim()) {
    return null;
  } else {
    value = parse(val, internalFormat.value, referenceDate);

    // If failed, try normalizing common separators to the same symbol in
    // both the format string and user input.
    if (!isValid(value)) {
      const separatorRegex = /[\-\\\/\.]/g;
      value = parse(
        val.replace(separatorRegex, "-"),
        internalFormat.value.replace(separatorRegex, "-"),
        referenceDate,
      );
    }

    if (
      !isValid(value) ||
      // A year less than 100(0?) is also invalid.
      // This means that the format for the year was "yyyy",
      // but the user only entered "yy" (or entered 3 digits by accident, hence checking 1000 instead of 100).
      value.getFullYear() <= 1000
    ) {
      if (props.native) {
        // HTML 5 native date input keyboard events are a disaster.
        // They'll emit events for any date that is /technically/ valid,
        // including dates like 0002-06-13.
        // To prevent this, we have to assume that users always mean to type in a year > 1000,
        // which is a pretty reasonable assumption to make for most applications unless
        // someone makes a Coalesce app to detail the events of the Viking Age.

        // We can't parse and emit intermediate dates as the user is typing,
        // since doing so will reset the internal state of the HTML5 date input
        // that keeps track of which character of the date segment that the user was typing in.
        // So, we have to just ignore the user's input in this case.

        // Ignore all events if the year isn't fully typed.
        return null;
      }

      // If the input didn't match our format exactly,
      // try parsing user input with general formatting interpretation (trying to be a good citizen).
      // DO NOT do this if the input doesn't have a date part.
      // Behavior of new Date() is generally always Invalid Date if you just give it a time,
      // except if you're on Chrome and give it an invalid time like "8:98 AM" - it'll give you "Thu Jan 01 1998 08:00:00".
      // Since the user wouldn't ever see the date part when only entering a time, there's no chance to detect this error.
      value =
        parseDateUserInput(val, referenceDate, internalDateKind.value) ?? null;
      if (value && referenceDate instanceof WallClockDate) {
        value = WallClockDate.fromFields(value);
      }
    }

    if (value && internalTimeZone.value) {
      // The date was parsed against the current browser timeZone.
      // This (poorly named) function will shift it into the desired timezone.
      value = fromZonedTime(value, internalTimeZone.value);
    }
  }

  return value;
}

function textInputChanged(val: string | Event, isNative: boolean) {
  if (val instanceof Event) {
    val = (val.target as HTMLInputElement)?.value;
  }

  error.value = [];

  if (val == "" || val == null) {
    // Emptystring is emitted when the user clicks "clear" in the date picker popup,
    // or if they delete all characters from the input.
    internalTextValue.value = "";
    if (!isLazy.value) emitInput(null);
    return;
  }

  let value: Date | null;
  const referenceDate = internalValueZoned.value || createDefaultDate();

  if (isNative) {
    value = parse(val, nativeInternalFormat.value, referenceDate);
    if (isValid(value) && internalTimeZone.value) {
      // The native input shows the value in internalTimeZone.
      value = fromZonedTime(value, internalTimeZone.value);
    }
  } else {
    // Capture the user's intermediate text input
    internalTextValue.value = val;
    value = parseUserInput(val);
  }

  // Only emit an event if the input isn't invalid.
  // If we don't emit an input event, it gives the user a chance to correct their text.
  if (isValid(value) && !isLazy.value) emitInput(value);
}

function timeChanged(input: Date) {
  error.value = [];

  let value = internalValueZoned.value || createDefaultDate();

  value = setHours(value, input.getHours());
  value = setMinutes(value, input.getMinutes());

  if (internalTimeZone.value) {
    value = fromZonedTime(value, internalTimeZone.value);
  }

  internalTextValue.value = undefined;
  emitInput(value);
}

function dateChanged(input: unknown, close = true) {
  // Typed as unknown because of bad types in vuetify
  if (!input || !(input instanceof Date)) return;

  error.value = [];

  let value = internalValueZoned.value || createDefaultDate();

  // Reset this first in case the year/month aren't valid for the current day.
  value = setDate(value, 1);

  value = setYear(value, input.getFullYear());
  value = setMonth(value, input.getMonth());
  value = setDate(value, input.getDate());

  if (internalTimeZone.value) {
    value = fromZonedTime(value, internalTimeZone.value);
  }

  internalTextValue.value = undefined;
  emitInput(value);

  // If closeOnDatePicked isn't specified, auto-close if only picking a date.
  // Otherwise, respect closeOnDatePicked.
  if (
    close &&
    (props.closeOnDatePicked == null
      ? internalDateKind.value == "date"
      : props.closeOnDatePicked)
  ) {
    closeMenu();
  }
}

function emitInput(value: Date | null) {
  if (value) {
    if (props.allowedDates) {
      // With validation of allowedDates, we have to just return early without emitting
      // since there's no logic we can apply to clamp the date to a valid date.

      // The same local Date that Vuetify's date picker checks.
      const local = internalTimeZone.value
        ? toZonedTime(value, internalTimeZone.value)
        : toLocalDate(value)!;
      if (
        Array.isArray(props.allowedDates) &&
        !props.allowedDates.some(
          (d) => startOfDay(d).valueOf() == startOfDay(local).valueOf(),
        )
      ) {
        error.value.push("The selected date is not allowed.");
        return;
      } else if (
        typeof props.allowedDates == "function" &&
        !props.allowedDates(local)
      ) {
        error.value.push("The selected date is not allowed.");
        return;
      }
    }

    const min = minDate.value;
    const max = maxDate.value;

    if (min && value.valueOf() < min.valueOf()) {
      value = min;
    }

    if (max && value.valueOf() > max.valueOf()) {
      value = max;
    }

    if (props.step) {
      // Round the wall-clock time the user sees, in internalTimeZone if there is one.
      const step = props.step;
      const zone = internalTimeZone.value;
      const wall = roundToStep(zone ? toZonedTime(value, zone) : value, step);
      const fromWall = (d: Date) => (zone ? fromZonedTime(d, zone) : d);

      let rounded = fromWall(wall);
      // Applying step rounding may have taken us outside min/max,
      // so shift by one step to bring us within bounds.
      if (max && rounded.valueOf() > max.valueOf()) {
        rounded = fromWall(addMinutes(wall, -step));
      } else if (min && rounded.valueOf() < min.valueOf()) {
        rounded = fromWall(addMinutes(wall, step));
      }
      // A step that doesn't line up with min or max can still land outside them.
      if (max && rounded.valueOf() > max.valueOf()) {
        rounded = max;
      } else if (min && rounded.valueOf() < min.valueOf()) {
        rounded = min;
      }
      value = rounded;
    }
  }

  let output =
    value && temporalType.value
      ? dateToTemporal(value, temporalType.value)
      : value;
  if (output && isTemporal(output)) output = clampToTemporalBounds(output);

  if (valueOwner.value && dateMeta.value) {
    (valueOwner.value as any)[dateMeta.value.name] = output;
  }

  if (modelValue.value != output) {
    modelValue.value = output as TValue | null;
  }
}

/** Rounds the local fields of a date to the nearest multiple of `step` minutes since midnight. */
function roundToStep(date: Date, step: number) {
  const minutes =
    date.getHours() * 60 +
    date.getMinutes() +
    date.getSeconds() / 60 +
    date.getMilliseconds() / 60000;
  // Shifting by the difference keeps the same occurrence of an hour that repeats when the clocks go back.
  // Copying with the constructor keeps a WallClockDate a WallClockDate.
  const shift = Math.round(minutes / step) * step - minutes;
  return new (date.constructor as DateConstructor)(
    date.valueOf() + shift * 60000,
  );
}

/**
 * Clamps to a `min` or `max` of the same Temporal type at full precision.
 * The Date comparison in emitInput drops digits below a millisecond.
 */
function clampToTemporalBounds(value: AnyTemporal) {
  const type = getTemporalType(value);
  const compare = (value as any).constructor.compare;
  const { min, max } = props;
  if (min && getTemporalType(min) === type && compare(value, min) < 0) {
    return min as AnyTemporal;
  }
  if (max && getTemporalType(max) === type && compare(value, max) > 0) {
    return max as AnyTemporal;
  }
  return value;
}

function setToday() {
  dateChanged(new Date());
}

function onInputClick(e: MouseEvent) {
  // Only trigger the menu when clicking the field itself, not the hint/error
  // text or other parts of the v-input (e.g. `.v-input__details`).
  if (!(e.target as HTMLElement)?.closest?.(".v-field")) {
    return;
  }
  // The icon is inside the field, so it is the icon's handler that acts here.
  if (props.openOn == "icon") {
    return;
  }
  if (!menu.value) {
    openMenu();
  } else if (props.openOn == "picker-only") {
    // There's nothing to type into, so the field toggles the menu instead.
    closeMenu();
  } else {
    // Menu already open - switch to text editing mode (shows keyboard on mobile)
    isEditingInput.value = true;
  }
}

function onIconClick() {
  if (menu.value) {
    closeMenu();
  } else {
    openMenu();
  }
}

/** Bound in the capture phase: v-menu's own activator handler swallows arrow keys
 * with `stopImmediatePropagation`, so a bubbling listener would never see them. */
function onArrowKeydown(e: KeyboardEvent) {
  if (!canUserOpenMenu.value) {
    // v-menu opens itself from the activator's arrow keys, which `none` must not.
    e.stopPropagation();
    return;
  }
  if (menu.value) return;
  // Arrow keys open the popup, per the ARIA combobox pattern.
  e.preventDefault();
  openedByKeyboard = true;
  openMenu();
}

/** Hands the popup focus, so that the pickers' own arrow key navigation can take
 * over. Only wanted for a keyboard open: a mouse user arrives by clicking. */
async function focusPopup() {
  // v-menu's transition holds the popup's contents at `visibility: hidden` for
  // its first couple of frames, and an invisible element can't take focus, so
  // keep trying until it does. Timers rather than frames, so that this also
  // works where frames aren't painted, e.g. jsdom.
  for (let attempt = 0; attempt < 20; attempt++) {
    if (!menu.value) return;

    const target = showDate.value
      ? (datePickerRef.value?.$el as HTMLElement | undefined)
      : (
          timePickerRef.value?.$el as HTMLElement | undefined
        )?.querySelector<HTMLElement>(".c-time-picker__column-hour");

    if (target?.contains(document.activeElement)) return;
    target?.focus();
    if (target && document.activeElement == target) return;

    await new Promise((resolve) => setTimeout(resolve, 16));
  }
}

watch(
  menu,
  (open) => {
    if (open && openedByKeyboard) focusPopup();
    openedByKeyboard = false;
  },
  { flush: "post" },
);

function openMenu() {
  if (!canUserOpenMenu.value) return;
  menu.value = true;
}

/** @param refocus Whether to return focus to the text field. Tabbing out of the
 * field must not, or focus lands back where it started - trapping the user when
 * the icon is a tab stop of its own. */
function closeMenu(refocus = true) {
  menu.value = false;
  isEditingInput.value = false;
  openedByKeyboard = false;
  if (refocus) {
    // Refocusing would immediately reopen the menu when `openOn: focus`.
    ignoreNextFocus = props.openOn == "focus";
    rootRef.value?.focus();
  }
}

function acceptInput() {
  const text = internalTextValue.value;
  const value = text ? parseUserInput(text) : null;

  if (text && !isValid(value)) {
    // TODO: i18n
    error.value = [
      'Invalid value. Try formatting like "' +
        format(new Date(), internalFormat.value) +
        '"',
    ];
    return;
  }

  // A null `text` means nothing has been typed since the last commit,
  // so there's nothing to publish.
  if (isLazy.value && text != null) {
    emitInput(value);
  }

  internalTextValue.value = undefined;
}

/** The displayed month/year in the date picker, controlled via v-model:month/year. */
const datePickerDisplayMonth = ref(
  (internalValueZoned.value || new Date()).getMonth(),
);
const datePickerDisplayYear = ref(
  (internalValueZoned.value || new Date()).getFullYear(),
);

// Sync displayed month/year when the selected value changes
watch(internalValueZoned, (val) => {
  if (val) {
    datePickerDisplayMonth.value = val.getMonth();
    datePickerDisplayYear.value = val.getFullYear();
  }
});

function changeDisplayMonth(direction: 1 | -1) {
  let month = datePickerDisplayMonth.value + direction;
  let year = datePickerDisplayYear.value;
  if (month > 11) {
    month = 0;
    year++;
  } else if (month < 0) {
    month = 11;
    year--;
  }
  datePickerDisplayMonth.value = month;
  datePickerDisplayYear.value = year;
}

let lastScrollTime = 0;
function handleDatePickerScroll(event: WheelEvent) {
  const now = Date.now();
  if (now - lastScrollTime < 250) return;
  lastScrollTime = now;
  changeDisplayMonth(event.deltaY > 0 ? 1 : -1);
}

let touchStartX: number | null = null;
let touchStartY: number | null = null;
function handleDatePickerTouchStart(event: TouchEvent) {
  touchStartX = event.touches[0].clientX;
  touchStartY = event.touches[0].clientY;
}
function handleDatePickerTouchMove(event: TouchEvent) {
  if (touchStartX === null || touchStartY === null) return;
  const deltaX = touchStartX - event.touches[0].clientX;
  const deltaY = touchStartY - event.touches[0].clientY;

  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  const threshold = 50;

  if (absX > threshold || absY > threshold) {
    if (absX >= absY) {
      // Horizontal swipe: left = next month, right = previous month
      changeDisplayMonth(deltaX > 0 ? 1 : -1);
    } else {
      // Vertical swipe: up = next month, down = previous month
      changeDisplayMonth(deltaY > 0 ? 1 : -1);
    }
    touchStartX = null;
    touchStartY = null;
  }
}

function handleTimePickerNavigateOut(direction: "left" | "right") {
  if (direction === "left" && showDate.value) {
    // Navigate back to date picker
    datePickerRef.value?.$el.focus();
  } else {
    // Navigate out of the menu entirely (Tab from rightmost column, or Shift+Tab when no date picker)
    closeMenu();
  }
}

function handleDateKeydown(event: KeyboardEvent) {
  if (event.key === "Tab") {
    if (event.shiftKey) {
      // Shift+Tab from date picker - close menu
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
    } else {
      // Tab from date picker
      event.preventDefault();
      event.stopPropagation();

      if (showTime.value && timePickerRef.value) {
        // Focus the first column of the time picker
        const hourColumn = (
          timePickerRef.value.$el as HTMLElement
        )?.querySelector(".c-time-picker__column-hour") as HTMLElement;
        hourColumn?.focus();
      } else {
        // No time picker, close the menu
        closeMenu();
      }
    }
  } else {
    // Handle arrow key navigation for date picker
    const currentValue = internalValueZoned.value || createDefaultDate();
    let newValue: Date | null = null;

    if (event.key === "ArrowRight") {
      newValue = addDays(currentValue, 1);
    } else if (event.key === "ArrowLeft") {
      newValue = addDays(currentValue, -1);
    } else if (event.key === "ArrowDown") {
      newValue = addDays(currentValue, 7);
    } else if (event.key === "ArrowUp") {
      newValue = addDays(currentValue, -7);
    }

    if (newValue) {
      event.preventDefault();
      event.stopPropagation();
      dateChanged(newValue, false);
    }
  }
}

watch(focused, (focused) => {
  if (!focused) {
    // When the user is no longer typing into the text field,
    // clear the temporary value that stores exactly what they typed
    // so that the text field can fall back to the nicely formatted date.
    ignoreNextFocus = false;
    acceptInput();
    return;
  }

  if (props.openOn == "focus" && !ignoreNextFocus) {
    openMenu();
  }
  ignoreNextFocus = false;
});
</script>

<style lang="scss">
$bottom-padding: 8px;
.c-datetime-picker__menu {
  --mobile-width: 300px;

  --date-picker-height: 396px;
  &:has(.v-picker__actions) {
    --date-picker-height: 448px;
  }

  > .v-card {
    position: relative;

    /* Vuetify xs */
    @media screen and (max-width: 600px) {
      width: var(--mobile-width);
      flex-wrap: wrap;
      > * {
        width: var(--mobile-width);
      }
      > .v-divider {
        display: none;
      }

      /* Size the time picker such that the whole picker isn't scrollable if we can avoid it. E.g. absorb scrolling into the time picker columns */
      &:has(.v-date-picker) .c-time-picker__column {
        max-height: clamp(
          130px,
          calc(100vh - 100px - var(--date-picker-height)),
          300px
        );
      }
    }
  }

  .c-datetime-picker__close-btn {
    position: absolute;
    right: $bottom-padding + 6px;
    bottom: $bottom-padding + 4px;
  }

  .v-date-picker-years__content {
    /* Fix vuetify default 32px padding which causes overflow */
    padding-inline: 16px;
  }

  .v-picker__actions {
    padding: $bottom-padding $bottom-padding $bottom-padding;
  }

  .has-today-btn {
    max-height: 365px;
  }
  .v-date-picker {
    width: 300px;
    overflow-y: auto;
  }
  .v-picker-title {
    display: none;
  }

  .v-date-picker-header {
    height: auto;
    padding: 6px 14px;
    font-size: 32px;
  }

  .v-date-picker-month__day {
    width: 36px;

    .v-btn {
      font-size: 14px !important;
      font-weight: 400;
    }
  }
  .v-date-picker-months {
    .v-date-picker-months__content {
      padding: 8px;
      grid-template-columns: repeat(3, 1fr);
      grid-gap: 4px 8px;
    }
  }
}
</style>
