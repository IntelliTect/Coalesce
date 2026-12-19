# Working with Dates

Coalesce provides comprehensive support for working with different date and time types in both C# and TypeScript. This guide covers the various date types, their differences, and how to effectively display and format dates on the client side.

## Date Types Overview

Coalesce supports all the major .NET date and time types, each with specific behaviors and use cases:

### DateTimeOffset  
- **C# Type**: `System.DateTimeOffset`
- **Timezone Behavior**: Includes timezone offset information
- **Client Behavior**: Automatically converted to and from the user's current timezone for input and display, unless overridden
- **Use Case**: Absolute points in time that need timezone awareness (e.g., log timestamps, scheduled events across timezones), dates that would ever need to be compared relative to "now". When in doubt, prefer using DateTimeOffset.

### DateTime
- **C# Type**: `System.DateTime`
- **Timezone Behavior**: No timezone information
- **Client Behavior**: No automatic timezone conversion applied
- **Use Case**: Local dates/times where timezone doesn't matter (e.g. appointment times in a single timezone). Avoid if these dates need to be compared to "now", because "now" is timezone-dependent.

### DateOnly
- **C# Type**: `System.DateOnly`
- **Timezone Behavior**: No timezone information
- **Client Behavior**: Displays as date only, no timezone conversion
- **Use Case**: Dates without time significance (e.g., birth dates, due dates)

### TimeOnly
- **C# Type**: `System.TimeOnly`
- **Timezone Behavior**: No timezone information
- **Client Behavior**: Displays as time only
- **Use Case**: Times without date significance (e.g., daily recurring events, business hours)

### NodaTime

Coalesce treats these [NodaTime](https://nodatime.org/) types like their .NET counterparts, both in `Date` mode and with [Temporal](#temporal):

| NodaTime Type | Treated Like | Temporal Type |
|---|---|---|
| `Instant` | `DateTimeOffset` | `Temporal.Instant` |
| `LocalDateTime` | `DateTime` | `Temporal.PlainDateTime` |
| `LocalDate` | `DateOnly` | `Temporal.PlainDate` |
| `LocalTime` | `TimeOnly` | `Temporal.PlainTime` |

Other NodaTime types, such as `OffsetDateTime`, `ZonedDateTime`, `Duration` and `Period`, are not supported. They are typed `unknown` and passed through as strings. To keep a time zone, store an `Instant` or a `LocalDateTime` with a separate time zone ID.

Configure ASP.NET Core with NodaTime's JSON converters from the [NodaTime.Serialization.SystemTextJson](https://www.nuget.org/packages/NodaTime.Serialization.SystemTextJson) package:

```c#
builder.Services
    .AddMvc()
    .AddJsonOptions(o => o.JsonSerializerOptions.ConfigureForNodaTime(DateTimeZoneProviders.Tzdb));
```

## Displaying Dates

### c-display Component

The [c-display](/stacks/vue/coalesce-vue-vuetify/components/c-display) component automatically formats dates based on their type and metadata:

```vue
<template>
  <!-- Basic date display -->
  <c-display :model="event" for="eventDate" />
  
  <!-- Custom format -->
  <c-display :model="event" for="createdAt" format="yyyy-MM-dd HH:mm:ss" />
  
  <!-- Relative time display -->
  <c-display :model="event" for="createdAt" :format="{ distance: true }" />
  
  <!-- Timezone-specific display -->
  <c-display 
    :model="event" 
    for="createdAt" 
    :format="{ format: 'yyyy-MM-dd HH:mm:ss zzz', timeZone: 'America/New_York' }" 
  />
</template>

<script lang="ts" setup>
  import { EventViewModel } from '@/viewmodels.g'
  const event = new EventViewModel();
</script>
```

You can also use directly with a JavaScript `Date` object:

```vue
<template>
  <!-- Basic format -->
  <c-display :value="dateValue" format="yyyy-MM-dd HH:mm:ss" />
  
  <!-- Relative time display -->
  <c-display :value="dateValue" :format="{ distance: true }" />
  
  <!-- Timezone-specific display -->
  <c-display 
    :value="dateValue"
    :format="{ format: 'yyyy-MM-dd HH:mm:ss zzz', timeZone: 'America/New_York' }" 
  />
</template>

<script lang="ts" setup>
  const dateValue = new Date();
</script>
```

### Display Functions

The [modelDisplay](/stacks/vue/layers/models.md#modeldisplay), [propDisplay](/stacks/vue/layers/models.md#propdisplay), and [valueDisplay](/stacks/vue/layers/models.md#valuedisplay) functions from the model layer also support the same date handling options as the `c-display` component if you need to format a date on a model programmatically.

You can also use [date-fns `format` function](https://date-fns.org/docs/format) directly.

### Format Options

The `format` prop accepts several types of values:

#### String Format

String formats use [date-fns `format` function](https://date-fns.org/docs/format).

```typescript
"yyyy-MM-dd"           // 2023-12-25
"M/d/yyyy h:mm a"      // 12/25/2023 3:30 PM
"EEEE, MMMM do, yyyy" // Monday, December 25th, 2023
```

#### Object Format with Options
```typescript
// With timezone conversion
{ 
  format: 'yyyy-MM-dd HH:mm:ss zzz', 
  timeZone: 'America/New_York' 
}

// Relative time display
{ distance: true }                   // "about 2 hours ago"
{ distance: true, addSuffix: false } // "about 2 hours"
{ distance: true, strict: true }     // "2 hours ago"
```

#### Intl Options

An object without `format` or `distance` is passed to [`Intl.DateTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#options), which formats the date for the user's locale. `locale` sets a different locale. A `DateTimeOffset` is shown in the time zone set by `setDefaultTimeZone` unless `timeZone` is given.

```typescript
{ dateStyle: "medium" }                                // "Dec 25, 2023"
{ dateStyle: "short", timeStyle: "short" }             // "12/25/23, 3:30 PM"
{ weekday: "long", month: "long", day: "numeric" }     // "Monday, December 25"
{ dateStyle: "long", locale: "en-GB" }                 // "25 December 2023"
```

`c-datetime-picker` doesn't take these options, because it has to parse what the user types with the same format.

## Inputting Dates

The [c-datetime-picker](/stacks/vue/coalesce-vue-vuetify/components/c-datetime-picker) component automatically adapts based on the date type when bound to a `model`. It can also be used standalone without a model instance.

``` vue-html
<c-datetime-picker :model="person" for="birthDate" />

<c-datetime-picker 
  v-model="standaloneDateTime" 
  format="yyyy-MM-dd HH:mm:ss" />

<c-datetime-picker 
  v-model="standaloneTime" 
  date-kind="time"
/>
```

## Manipulating Dates

Coalesce includes [date-fns](https://date-fns.org/) and [date-fns-tz](https://github.com/marnusw/date-fns-tz) for powerful date formatting and manipulation. 

Avoid using built-in JavaScript Date formatting and manipulation functions, which are fraught with peril.

For example, here some common Date operations with date-fns:

```typescript
import { format, parseISO, addDays, subMonths, isAfter } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';

// Format dates
const formatted = format(new Date(), 'yyyy-MM-dd HH:mm:ss');

// Parse ISO strings safely
const date = parseISO('2023-12-25T15:30:00Z');

// Date arithmetic
const nextWeek = addDays(new Date(), 7);
const lastMonth = subMonths(new Date(), 1);

// Comparisons
const isLater = isAfter(date1, date2);

// Timezone operations
const nyTime = formatInTimeZone(date, 'America/New_York', 'yyyy-MM-dd HH:mm:ss zzz');
```

## Temporal

To use [Temporal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal) instead of `Date` for dates and times on the client, set `useTemporal` in [coalesce.json](/topics/coalesce-json.md):

```json
{
  "useTemporal": true
}
```

The generated code then uses these TypeScript types and metadata `type` values for each C# date and time type:

| C# Type | TypeScript Type | Metadata `type` |
|---|---|---|
| `DateTimeOffset` | `Temporal.Instant` | `"instant"` |
| `DateTime` | `Temporal.PlainDateTime` | `"plainDateTime"` |
| `DateOnly` | `Temporal.PlainDate` | `"plainDate"` |
| `TimeOnly` | `Temporal.PlainTime` | `"plainTime"` |
| `TimeSpan` | `Temporal.Duration` | `"duration"` |

[[DateType]](/modeling/model-components/attributes/date-type.md) on a `DateTime` or `DateTimeOffset` still makes inputs and displays show only the date or only the time, but the generated type stays `Temporal.PlainDateTime` or `Temporal.Instant`.

### Requirements

- Browsers that don't have Temporal need a polyfill, such as [temporal-polyfill](https://github.com/fullcalendar/temporal-polyfill) or [@js-temporal/polyfill](https://github.com/js-temporal/temporal-polyfill). The polyfill has to set the global `Temporal` before any Coalesce code runs. With temporal-polyfill, `import "temporal-polyfill/global"` at the top of your entry file does this.
- The generated code uses the global `Temporal` types. With TypeScript 6, add `"ESNext.Temporal"` (or `"ESNext"`) to `lib` in `tsconfig.json`. With older versions, use the global types that come with your polyfill.

### Behavior

- On the client, a `DateTimeOffset` value is a `Temporal.Instant`, which has no time zone. Inputs and displays show it in the time zone set by [`setDefaultTimeZone`](/stacks/vue/layers/models.md#setdefaulttimezone), or the browser's time zone if none is set, the same as for a `Date`. It is sent to the server with that time zone's offset. To read its date or time in code, convert it to a `ZonedDateTime` first: `value.toZonedDateTimeISO(getDefaultTimeZone() ?? Temporal.Now.timeZoneId())`.
- Times are cut to 7 decimal places of a second when they are sent to the server.
- `c-display`, `c-input`, `c-datetime-picker`, `c-table`, the list filter components, and the `modelDisplay`, `propDisplay`, and `valueDisplay` functions all accept Temporal values. The `format` options above work the same way, except that the `timeZone` option only affects `Instant` values.
- `c-datetime-picker` emits values of the Temporal type it is bound to. Its `min` and `max` props accept Temporal values.
- coalesce-vue exports helpers for working with these values, including `isTemporal`, `temporalEquals`, `getDateKind`, `temporalToDate`, and `dateToTemporal`.

### Durations

Without `useTemporal`, a `TimeSpan` has the metadata `type` `"unknown"`, and its value is the string the server sends, such as `"1.02:03:04"`. With `useTemporal`, it is a `Temporal.Duration`:

- Its days become hours, so `1.02:03:04` becomes `PT26H3M4S`. Adding it to a `Temporal.Instant` or a `Temporal.ZonedDateTime` adds exact hours, the same as adding a `TimeSpan` in .NET, even across daylight saving time.
- It is sent to the server in the format of `TimeSpan.ToString("c")`, such as `1.02:03:04.5000000`. A duration with years, months or weeks is rejected as invalid.
- `c-input` shows a text field in the same format, `[d.]hh:mm[:ss]`, such as `01:30:00` or `2.04:30:00`. It sets the value when the user leaves the field.
- `c-select-values`, which `c-input` uses for a collection of `TimeSpan`, shows and accepts each value in the same format.
- `[Required]`, `[Range(typeof(TimeSpan), "00:00:00", "1.00:00:00")]` and `[DefaultValue(typeof(TimeSpan), "01:30:00")]` work on the client. The range becomes the `minDuration` and `maxDuration` rules.
- `c-display` and `valueDisplay` format it with [Intl.DurationFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DurationFormat) in its `short` style, such as `1 hr, 30 min`.
- `isDuration` checks whether a value is a `Temporal.Duration`. `temporalEquals` compares durations by length, so `PT90M` equals `PT1H30M`.

## Default Timezone Configuration

Coalesce supports timezone configuration at both the server and client levels for different purposes.

### Server-Side Configuration

You can configure a server-side timezone for handling date operations where a timezone must be assumed. Specifically, this includes search and filter operations against DateTimeOffset properties where the zoneless user input must be parsed into a DateTimeOffset. This is configured in your `Program.cs`:

```csharp
// In your Program.cs
services.AddCoalesce(builder => builder
    .AddContext<AppDbContext>()
    .UseTimeZone(TimeZoneInfo.FindSystemTimeZoneById("America/New_York"))
);

// Or use a dynamic timezone resolver
services.AddCoalesce(builder => builder
    .AddContext<AppDbContext>()
    .UseTimeZone<ITimeZoneResolver>()
);
```

### Client-Side Configuration

You can configure a default timezone for your client application to control how `DateTimeOffset` values are displayed in the UI. By default, this uses the client computer's timezone and does not need to be configured unless you want to override this. See [Time Zones](/stacks/vue/layers/models.md#time-zones) for more details.

You can override this on a per-component or per-operation basis using the `timeZone` format option described above.

```typescript
// In your main.ts file
import { setDefaultTimeZone } from 'coalesce-vue';

// Set default timezone for client-side date display
setDefaultTimeZone('America/New_York');

// Or clear the default to use browser's local timezone
setDefaultTimeZone(null);
```

When a client-side default timezone is set:
- `DateTimeOffset` values automatically convert to this timezone for display in `c-display` components
- `DateTimeOffset` values in `c-datetime-picker` components use this timezone by default
- `DateTime` properties (no offset) are **not** converted - they remain timezone-agnostic
