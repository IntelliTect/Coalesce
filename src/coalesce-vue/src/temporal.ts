import type { DateKind, TemporalTypeDiscriminator } from "./metadata.js";

// Without TypeScript's `esnext.temporal` lib or a polyfill's global types, these types fall back
// to a minimal shape, so apps that don't use Temporal still compile.
interface TemporalFallback<TTag extends string> {
  readonly [Symbol.toStringTag]: TTag;
  equals(other: any): boolean;
  toString(options?: object): string;
  toLocaleString(
    locales?: string | string[],
    options?: Intl.DateTimeFormatOptions,
  ): string;
  toJSON(): string;
}

type GlobalTemporal = typeof globalThis extends { Temporal: infer T }
  ? T
  : undefined;

type TemporalMember<
  TName extends string,
  TTag extends string,
> = GlobalTemporal extends { [K in TName]: { prototype: infer P } }
  ? P
  : TemporalFallback<TTag>;

/** `Temporal.PlainDate` */
export type TemporalPlainDate = TemporalMember<
  "PlainDate",
  "Temporal.PlainDate"
>;
/** `Temporal.PlainTime` */
export type TemporalPlainTime = TemporalMember<
  "PlainTime",
  "Temporal.PlainTime"
>;
/** `Temporal.PlainDateTime` */
export type TemporalPlainDateTime = TemporalMember<
  "PlainDateTime",
  "Temporal.PlainDateTime"
>;
/** `Temporal.Instant` */
export type TemporalInstant = TemporalMember<"Instant", "Temporal.Instant">;

/** Any of the Temporal types that Coalesce maps C# date and time types to. */
export type AnyTemporal =
  | TemporalPlainDate
  | TemporalPlainTime
  | TemporalPlainDateTime
  | TemporalInstant;

/** The Temporal type for each Temporal type discriminator. */
export interface TemporalTypeMap {
  plainDate: TemporalPlainDate;
  plainTime: TemporalPlainTime;
  plainDateTime: TemporalPlainDateTime;
  instant: TemporalInstant;
}

const temporalTypeByTag: Record<string, TemporalTypeDiscriminator> = {
  "Temporal.PlainDate": "plainDate",
  "Temporal.PlainTime": "plainTime",
  "Temporal.PlainDateTime": "plainDateTime",
  "Temporal.Instant": "instant",
};

const temporalTypes: Record<TemporalTypeDiscriminator, string> = {
  plainDate: "PlainDate",
  plainTime: "PlainTime",
  plainDateTime: "PlainDateTime",
  instant: "Instant",
};

/** True if the type discriminator is one of the Temporal types.
 * @internal
 */
export function isTemporalType(
  type: string | undefined,
): type is TemporalTypeDiscriminator {
  return (
    type !== undefined &&
    Object.prototype.hasOwnProperty.call(temporalTypes, type)
  );
}

/** True if the metadata describes a `date` or a Temporal value.
 * @internal
 */
export function isDateOrTimeValue<T extends { type: string }>(
  meta: T,
): meta is Extract<T, { type: "date" | TemporalTypeDiscriminator }> {
  return meta.type == "date" || isTemporalType(meta.type);
}

/** Returns the global `Temporal` object, or throws if the runtime has none.
 * @internal
 */
export function getTemporal(): any {
  const temporal = (globalThis as any).Temporal;
  if (!temporal) {
    throw new Error(
      "Temporal is not available in this environment. Load a Temporal polyfill before using Temporal-typed values.",
    );
  }
  return temporal;
}

/** Returns the Coalesce type discriminator of a Temporal value, or `undefined` if the value isn't one.
 * @internal
 */
export function getTemporalType(
  value: unknown,
): TemporalTypeDiscriminator | undefined {
  if (value == null || typeof value !== "object") return undefined;
  const tag = (value as any)[Symbol.toStringTag];
  return typeof tag === "string" ? temporalTypeByTag[tag] : undefined;
}

/** True if the value is a `PlainDate`, `PlainTime`, `PlainDateTime`, or `Instant`. */
export function isTemporal(value: unknown): value is AnyTemporal {
  return getTemporalType(value) !== undefined;
}

/** True if both values are Temporal values of the same type that represent the same value. */
export function temporalEquals(a: unknown, b: unknown) {
  const type = getTemporalType(a);
  return (
    type !== undefined && type === getTemporalType(b) && (a as any).equals(b)
  );
}

/** Says whether a `date` or Temporal value has a date, a time, or both. */
export function getDateKind(meta: {
  type: "date" | TemporalTypeDiscriminator;
  dateKind?: DateKind;
}): DateKind {
  switch (meta.type) {
    case "plainDate":
      return "date";
    case "plainTime":
      return "time";
    default:
      return meta.dateKind ?? "datetime";
  }
}

/**
 * Converts the input into a value of the given Temporal type.
 * Returns `undefined` if the input can't be converted.
 * @param timeZone The time zone of an `instant` string that has no offset.
 * @internal
 */
export function toTemporal(
  value: unknown,
  type: TemporalTypeDiscriminator,
  timeZone?: string | null,
): AnyTemporal | undefined {
  const Temporal = getTemporal();
  const ctor = Temporal[temporalTypes[type]];
  if (value instanceof ctor) return value as AnyTemporal;

  try {
    if (value instanceof Date) {
      if (isNaN(value.valueOf())) return undefined;
      return dateToTemporal(value, type);
    }

    if (type == "instant") {
      if (value instanceof Temporal.ZonedDateTime) {
        return (value as any).toInstant();
      }
      if (typeof value !== "string") return undefined;
      try {
        return Temporal.Instant.from(value);
      } catch {
        // No offset in the string, so it is a wall-clock time in `timeZone`.
        return Temporal.PlainDateTime.from(value)
          .toZonedDateTime(timeZone || Temporal.Now.timeZoneId())
          .toInstant();
      }
    }

    if (typeof value === "string") {
      // System.Text.Json writes Z for a DateTime of Kind Utc, which the plain types reject.
      return ctor.from(value.replace(/z$/i, ""));
    }
    if (getTemporalType(value) === undefined) return undefined;
    return ctor.from(value);
  } catch {
    return undefined;
  }
}

/**
 * Formats a Temporal value as the ISO 8601 string that System.Text.Json expects for its C# counterpart.
 * @param timeZone The time zone whose offset an `instant` is sent with. Defaults to the runtime's time zone.
 * @internal
 */
export function temporalToJSON(
  value: AnyTemporal,
  timeZone?: string | null,
): string {
  const v = value as any;
  if (getTemporalType(v) === "plainDate") return v.toString();

  // .NET stores 100ns ticks and can't parse more than 7 fractional digits.
  const rounded = v.round({
    smallestUnit: "nanosecond",
    roundingIncrement: 100,
    roundingMode: "trunc",
  });

  if (getTemporalType(v) !== "instant") return rounded.toString();

  const zoned = rounded.toZonedDateTimeISO(
    timeZone || getTemporal().Now.timeZoneId(),
  );

  // DateTimeOffset needs a year from 1 to 9999 and an offset in whole minutes.
  // Its MinValue and MaxValue break both rules in many time zones, e.g. 0000-12-31T17:00:04 at
  // America/Denver's -06:59:56 local mean time offset, so those values are sent in UTC instead.
  if (
    zoned.year < 1 ||
    zoned.year > 9999 ||
    zoned.offsetNanoseconds % 60e9 !== 0
  ) {
    return rounded.toString();
  }
  return zoned.toString({ timeZoneName: "never" });
}

/**
 * A `Date` whose local fields are its UTC fields, so it can hold any wall-clock time,
 * including one in the runtime's DST gap. date-fns copies dates with their constructor,
 * so its functions return a `WallClockDate` when given one.
 * @internal
 */
export class WallClockDate extends Date {
  /** A `WallClockDate` with the local fields of `date`. */
  static fromFields(date: Date) {
    const result = new WallClockDate(0);
    result.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
    result.setHours(
      date.getHours(),
      date.getMinutes(),
      date.getSeconds(),
      date.getMilliseconds(),
    );
    return result;
  }

  override getFullYear() {
    return this.getUTCFullYear();
  }
  override getMonth() {
    return this.getUTCMonth();
  }
  override getDate() {
    return this.getUTCDate();
  }
  override getDay() {
    return this.getUTCDay();
  }
  override getHours() {
    return this.getUTCHours();
  }
  override getMinutes() {
    return this.getUTCMinutes();
  }
  override getSeconds() {
    return this.getUTCSeconds();
  }
  override getMilliseconds() {
    return this.getUTCMilliseconds();
  }
  override getTimezoneOffset() {
    return 0;
  }
  override setFullYear(...args: Parameters<Date["setUTCFullYear"]>) {
    return this.setUTCFullYear(...args);
  }
  override setMonth(...args: Parameters<Date["setUTCMonth"]>) {
    return this.setUTCMonth(...args);
  }
  override setDate(...args: Parameters<Date["setUTCDate"]>) {
    return this.setUTCDate(...args);
  }
  override setHours(...args: Parameters<Date["setUTCHours"]>) {
    return this.setUTCHours(...args);
  }
  override setMinutes(...args: Parameters<Date["setUTCMinutes"]>) {
    return this.setUTCMinutes(...args);
  }
  override setSeconds(...args: Parameters<Date["setUTCSeconds"]>) {
    return this.setUTCSeconds(...args);
  }
  override setMilliseconds(...args: Parameters<Date["setUTCMilliseconds"]>) {
    return this.setUTCMilliseconds(...args);
  }
}

/**
 * Converts a `PlainDate`, `PlainTime` or `PlainDateTime` to a `WallClockDate` with the same fields.
 * `PlainTime` is placed on January 1st of the current year.
 * @internal
 */
export function plainToWallClockDate(value: AnyTemporal): WallClockDate {
  const v = value as any;
  const date = new WallClockDate(0);
  date.setFullYear(
    v.year ?? new Date().getFullYear(),
    (v.month ?? 1) - 1,
    v.day ?? 1,
  );
  date.setHours(v.hour ?? 0, v.minute ?? 0, v.second ?? 0, v.millisecond ?? 0);
  return date;
}

/**
 * Converts a Temporal value to a `Date`. An `Instant` keeps its exact moment.
 * Plain values become a `Date` with the same wall-clock fields in the runtime's time zone,
 * with `PlainTime` placed on January 1st of the current year.
 */
export function temporalToDate(value: AnyTemporal): Date {
  const v = value as any;
  switch (getTemporalType(v)) {
    case "instant":
      return new Date(v.epochMilliseconds);
    case "plainTime": {
      const d = new Date(new Date().getFullYear(), 0, 1);
      d.setHours(v.hour, v.minute, v.second, v.millisecond);
      return d;
    }
    default: {
      const d = new Date(2000, 0, 1);
      // setFullYear, because the Date constructor maps years 0-99 to 1900-1999.
      d.setFullYear(v.year, v.month - 1, v.day);
      d.setHours(v.hour ?? 0, v.minute ?? 0, v.second ?? 0, v.millisecond ?? 0);
      return d;
    }
  }
}

/** Converts a `Date` to a Temporal value: the reverse of `temporalToDate`. */
export function dateToTemporal(
  date: Date,
  type: TemporalTypeDiscriminator,
): AnyTemporal {
  const Temporal = getTemporal();
  const fields = {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour: date.getHours(),
    minute: date.getMinutes(),
    second: date.getSeconds(),
    millisecond: date.getMilliseconds(),
  };
  switch (type) {
    case "instant":
      return Temporal.Instant.fromEpochMilliseconds(date.valueOf());
    case "plainDate":
      return Temporal.PlainDate.from(fields);
    case "plainTime":
      return Temporal.PlainTime.from(fields);
    case "plainDateTime":
      return Temporal.PlainDateTime.from(fields);
  }
}
