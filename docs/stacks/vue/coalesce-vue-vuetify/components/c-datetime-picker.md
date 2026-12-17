# c-datetime-picker

<!-- MARKER:summary -->
    
A general, all-purpose date/time input component that can be used either with [models](/stacks/vue/layers/models.md) and [metadata](/stacks/vue/layers/metadata.md) or as a standalone component using only ``v-model``.

<!-- MARKER:summary-end -->

For comprehensive information about working with dates in Coalesce, see [Working with Dates](/topics/working-with-dates.md).


## Examples

``` vue-html
<c-datetime-picker :model="person" for="birthDate" />

<c-datetime-picker v-model="standaloneDate" />

<c-datetime-picker 
    v-model="standaloneTime" 
    date-kind="time"
    date-format="h:mm a"
/>
```

## Props

<Prop def="for?: string | DateProperty | DateValue | TemporalProperty | TemporalValue" lang="ts" />

A metadata specifier for the value being bound. One of:
    
- A string with the name of the value belonging to `model`. 
- A direct reference to a metadata object.
- A string in dot-notation that starts with a type name.

<Prop def="model?: Model | DataSource" lang="ts" />

An object owning the value that was specified by the `for` prop. If provided, the input will be bound to the corresponding property on the `model` object.

<Prop def="modelValue?: Date | Temporal.PlainDate | Temporal.PlainTime | Temporal.PlainDateTime | Temporal.Instant" lang="ts" />

If binding the component with ``v-model``, accepts the ``modelValue`` part of ``v-model``. The component emits values of the same type that it is bound to. See [Temporal](/topics/working-with-dates.md#temporal).

<Prop def="dateKind?: 'date' | 'time' | 'datetime' | 'plainDate' | 'plainTime' | 'plainDateTime' | 'instant' = 'datetime'" lang="ts" />

Whether the date is only a date, only a time, or contains significant date `and` time information.

A Temporal type picks the same as its counterpart: `plainDate` picks a date, `plainTime` a time, and `plainDateTime` and `instant` both. It also sets the type the picker emits when it is bound with `v-model` and no `for` and the bound value is null, and the type of the `update:modelValue` event. Once the bound value isn't null, the picker emits values of the same type as the value.

If the component was bound with metadata using the `for` prop, this will default to the kind specified by [[DateType]](/modeling/model-components/attributes/date-type.md).

<Prop def="dateFormat?: string" lang="ts" />

The format of the date that will be rendered in the component's text field, and the format that will be attempted first when parsing user input in the text field.

Defaults to:

- ``M/d/yyyy h:mm a`` if `dateKind == 'datetime'`, 
- ``M/d/yyyy`` if `dateKind == 'date'`, or 
- ``h:mm a`` if `dateKind == 'time'`.

::: warning
When parsing a user's text input into the text field, c-datetime-picker will first attempt to parse it with the format specified by `dateFormat`, or the default as described above if not explicitly specified.

If this fails, Coalesce then tries a [large number of common formats](https://github.com/IntelliTect/Coalesce/blob/1fb00c7de5e363aaf3c1a78f45af3b949b11dff4/src/coalesce-vue/test/utils.spec.ts#L5).

If that failed, then finally the date will be parsed with the [Date constructor](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/Date), but only if the `dateKind` is ``datetime`` or ``date``. This works fairly well on all modern browsers, but can still occasionally have issues. c-datetime-picker tries its best to filter out bad parses from the Date constructor, like dates with a year earlier than 1000.
:::

<Prop def="placeholder?: string" lang="ts" />

Text shown in the empty text field. Defaults to the date format.

<Prop def="appendInnerIcon?: string" lang="ts" />

The icon at the end of the text field. Defaults to a calendar icon, or a clock icon if `dateKind == 'time'`. An empty string removes the icon.

<Prop def="step?: number" lang="ts" />

The increments, in minutes, of the selectable value. Values should divide 60 evenly, or be multiples of 60. For example, a step of 15 allows selection of :00, :15, :30, and :45 minute time values.

<Prop def="min?: Date | Temporal.PlainDate | Temporal.PlainTime | Temporal.PlainDateTime | Temporal.Instant" lang="ts" />

The smallest allowable date/time selection.

<Prop def="max?: Date | Temporal.PlainDate | Temporal.PlainTime | Temporal.PlainDateTime | Temporal.Instant" lang="ts" />

The largest allowable date/time selection.

<Prop def="allowedDates?: Date[] | ((date: Date) => boolean)" lang="ts" />

An array of permitted dates (items should have a time of midnight),
or a function that returns true if a date is allowed for selection.
Does not impact time selection.

<Prop def="timeZone?: string" lang="ts" />

The [IANA Time Zone Database](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones) name that the user will pick the date/time value in.
Defaults to the time zone set with [`setDefaultTimeZone`](/stacks/vue/layers/models.md#setdefaulttimezone) when `model`/`for` binds a `DateTimeOffset`, whether its value is a `Date` or a `Temporal.Instant`.
It has no effect on a `Temporal.PlainDate`, `Temporal.PlainTime` or `Temporal.PlainDateTime`, which have no time zone.

<Prop def="color?: string = 'primary'" lang="ts" />

The Vuetify theme color used by the date and time pickers in the popup menu.

<Prop def="openOn?: 'field' | 'icon' | 'focus' | 'picker-only' | 'none' = 'field'" lang="ts" />

Determines how the popup containing the date and time pickers is opened:

| | |
|---|---|
| `field` | Clicking anywhere in the text field. |
| `icon` | Clicking the calendar/clock icon. The text field is left free for typing. |
| `focus` | Focusing the text field, including by clicking it. |
| `picker-only` | Clicking the text field, which cannot be typed into. The value can only be set with the pickers. |
| `none` | Not by any interaction with the component, leaving a text field that parses typed dates. The popup can still be opened with `v-model:menu`. |

Pressing `ArrowUp` or `ArrowDown` in the text field also opens the popup in every mode except `none`. `native` inputs use the browser's own picker, so this prop has no effect on them.

<Prop def="v-model:menu?: boolean" lang="ts" />

The open state of the popup, for opening or closing it from outside the component.

``` vue-html
<c-datetime-picker :model="person" for="birthDate" open-on="none" v-model:menu="menu" />
<v-btn @click="menu = !menu"> Pick a date </v-btn>
```

<Prop def="menuProps?: VMenu['$props']" lang="ts" />

Props to pass to the [v-menu](https://vuetifyjs.com/en/api/v-menu/) that contains the date and time pickers. For example, `:menu-props="{ location: 'end center' }"` opens the popup to the right of the input instead of below it.

<Prop def="datePickerProps?: VDatePicker['$props']" lang="ts" />

Props to pass to the [v-date-picker](https://vuetifyjs.com/en/api/v-date-picker/) inside the popup menu.

<Prop def="native?: boolean" lang="ts" />

True if a native HTML5 input should be used instead of a popup menu with date/time pickers inside of it.

<Prop def="lazy?: boolean" lang="ts" />

True if text typed into the field should not be published to the bound value until the input is committed. Committing happens when the user presses ``Enter``, ``Tab``, or ``Escape``, moves focus out of the field, or clicks the `clearable` clear icon. Selections made in the date/time picker popup are always published immediately.

By default, every keystroke that parses into a valid date is published, so retyping the year of ``6/6/2026`` also publishes ``6/6/2`` and ``6/6/202`` along the way. Use `lazy` when a partially-typed date reaching the bound value is undesirable, e.g. when it drives an expensive computation.

The `lazy` modifier on `v-model` has the same effect:

``` vue-html
<c-datetime-picker :model="person" for="birthDate" lazy />

<c-datetime-picker v-model.lazy="standaloneDate" />
```

`native` inputs are unaffected by this prop, since a native HTML5 date input only raises a change event once a whole date has been entered.

<Prop def="readonly?: boolean" lang="ts" />

True if the component should be read-only. This state is also inherited from any wrapping `v-form`.

<Prop def="disabled?: boolean" lang="ts" />

True if the component should be disabled. This state is also inherited from any wrapping `v-form`.


