import * as $metadata from "@test-targets-temporal/metadata.g";
import {
  ComplexModelApiClient,
  DateOnlyPkApiClient,
} from "@test-targets-temporal/api-clients.g";
import {
  ComplexModelViewModel,
  DateOnlyPkListViewModel,
  DateOnlyPkViewModel,
} from "@test-targets-temporal/viewmodels.g";
import { ComplexModel } from "@test-targets-temporal/models.g";
import {
  convertToModel,
  mapToDto,
  mapToModel,
  parseValue,
  setDefaultTimeZone,
  valueDisplay,
} from "../src/model";
import {
  dateToTemporal,
  getDateKind,
  isTemporal,
  temporalEquals,
  temporalToDate,
  temporalToJSON,
  WallClockDate,
} from "../src/temporal";
import { parseDateUserInput } from "../src/util";
import { AxiosClient } from "../src/api-client";

// Metadata generated with `"useTemporal": true`.
const props = $metadata.ComplexModel.props;
const plainDate = props.systemDateOnly;
const plainTime = props.systemTimeOnly;
const plainDateTime = props.dateTime;
const instant = props.dateTimeOffset;
const dateOnlyViaAttribute = props.dateOnlyViaAttribute;

afterEach(() => setDefaultTimeZone(null));

describe("generated metadata", () => {
  test("uses a Temporal type discriminator for each C# date and time type", () => {
    expect(plainDate.type).toBe("plainDate");
    expect(plainTime.type).toBe("plainTime");
    expect(plainDateTime.type).toBe("plainDateTime");
    expect(instant.type).toBe("instant");
    expect(dateOnlyViaAttribute).toMatchObject({
      type: "plainDateTime",
      dateKind: "date",
    });
  });
});

describe("parseValue", () => {
  test.each([
    [plainDate, "2024-01-03", Temporal.PlainDate.from("2024-01-03")],
    [
      plainTime,
      "08:20:30.1234567",
      Temporal.PlainTime.from("08:20:30.1234567"),
    ],
    [
      plainDateTime,
      "2024-01-03T08:20:00",
      Temporal.PlainDateTime.from("2024-01-03T08:20:00"),
    ],
  ])("parses %s.type from the server's string", (meta, input, expected) => {
    const parsed = parseValue(input, meta);
    expect(parsed).toBeInstanceOf(expected.constructor);
    expect(temporalEquals(parsed, expected)).toBe(true);
  });

  test("reads a DateTime of Kind Utc, which ends in Z, as its UTC wall-clock time", () => {
    expect(
      parseValue("2024-01-03T08:20:00.123Z", plainDateTime)?.toString(),
    ).toBe("2024-01-03T08:20:00.123");
  });

  test("parses instant from a DateTimeOffset string", () => {
    const parsed = parseValue("2024-01-03T08:20:00-07:00", instant)!;

    expect(parsed).toBeInstanceOf(Temporal.Instant);
    expect(parsed.toString()).toBe("2024-01-03T15:20:00Z");
  });

  test("reads an instant string without an offset as wall-clock time in the default time zone", () => {
    setDefaultTimeZone("America/Denver");
    const parsed = parseValue("2024-01-03T08:20", instant)!;

    expect(parsed.toString()).toBe("2024-01-03T15:20:00Z");
  });

  test("converts a ZonedDateTime to an instant", () => {
    const parsed = parseValue(
      Temporal.ZonedDateTime.from("2024-01-03T08:20:00+09:00[Asia/Tokyo]"),
      instant,
    )!;
    expect(parsed.toString()).toBe("2024-01-02T23:20:00Z");
  });

  test("returns the same instance for a value of the right type", () => {
    const value = Temporal.PlainDate.from("2024-01-03");
    expect(parseValue(value, plainDate)).toBe(value);
  });

  test("converts from other Temporal types", () => {
    const parsed = parseValue(
      Temporal.PlainDateTime.from("2024-01-03T08:20"),
      plainDate,
    );
    expect(parsed?.toString()).toBe("2024-01-03");
  });

  test("converts from Date", () => {
    const date = new Date(2024, 0, 3, 8, 20);
    expect(parseValue(date, plainDateTime)?.toString()).toBe(
      "2024-01-03T08:20:00",
    );
    expect(parseValue(date, instant)!.epochMilliseconds).toBe(date.valueOf());
  });

  test("parses blank strings as null", () => {
    expect(parseValue("", plainDate)).toBeNull();
    expect(parseValue("  ", instant)).toBeNull();
  });

  test.each([
    [plainDate, "not a date"],
    [plainDate, "2024-13-45"],
    [plainTime, 123],
    [instant, {}],
    [plainDate, new Date("invalid")],
  ])("rejects %s.type value %s", (meta, input) => {
    expect(() => parseValue(input, meta)).toThrow(
      `unparsable ${typeof input} \`${input}\` for ${meta.type}`,
    );
  });
});

describe("mapToDto", () => {
  test.each([
    [plainDate, Temporal.PlainDate.from("2024-01-03"), "2024-01-03"],
    [plainTime, Temporal.PlainTime.from("08:20"), "08:20:00"],
    [
      plainDateTime,
      Temporal.PlainDateTime.from("2024-01-03T08:20:00.5"),
      "2024-01-03T08:20:00.5",
    ],
    [plainDate, null, null],
  ])("serializes %s.type", (meta, value, expected) => {
    expect(mapToDto(value, meta)).toBe(expected);
  });

  test("sends an instant with the default time zone's offset, the same as a Date", () => {
    const value = Temporal.Instant.from("2024-01-03T15:20:00Z");

    setDefaultTimeZone("America/Denver");
    expect(mapToDto(value, instant)).toBe("2024-01-03T08:20:00-07:00");

    // Daylight saving time in the default time zone.
    expect(
      mapToDto(Temporal.Instant.from("2024-07-03T14:20:00Z"), instant),
    ).toBe("2024-07-03T08:20:00-06:00");

    setDefaultTimeZone("Asia/Tokyo");
    expect(mapToDto(value, instant)).toBe("2024-01-04T00:20:00+09:00");
  });

  test("sends an instant with utc in UTC", () => {
    setDefaultTimeZone("America/Denver");
    expect(
      mapToDto(Temporal.Instant.from("2024-01-03T15:20:00.5Z"), {
        ...instant,
        utc: true,
      }),
    ).toBe("2024-01-03T15:20:00.5Z");
  });

  test("truncates to the 100ns precision of .NET", () => {
    expect(temporalToJSON(Temporal.PlainTime.from("08:20:00.123456789"))).toBe(
      "08:20:00.1234567",
    );
  });

  test.each([
    ["0001-01-01T00:00:00+00:00", "America/Denver", "0001-01-01T00:00:00Z"],
    [
      "9999-12-31T23:59:59.9999999+00:00",
      "Asia/Tokyo",
      "9999-12-31T23:59:59.9999999Z",
    ],
    ["1850-06-01T12:00:00Z", "America/Denver", "1850-06-01T12:00:00Z"],
  ])(
    "sends instant %s in UTC when %s can't express it as a DateTimeOffset",
    (input, zone, expected) => {
      setDefaultTimeZone(zone);
      expect(mapToDto(parseValue(input, instant), instant)).toBe(expected);
    },
  );

  // The strings that IntelliTect.Coalesce.CodeGeneration.Tests/TemporalWireFormatTests reads back.
  test("round-trips server values", () => {
    for (const [meta, json] of [
      [plainDate, "2024-01-03"],
      [plainDate, "0001-01-01"],
      [plainTime, "08:20:00"],
      [plainTime, "08:20:30.1234567"],
      [plainTime, "23:59:59.9999999"],
      [plainDateTime, "2024-01-03T08:20:30.1234567"],
      [plainDateTime, "9999-12-31T23:59:59.9999999"],
    ] as const) {
      expect(mapToDto(parseValue(json, meta as any), meta)).toBe(json);
    }

    setDefaultTimeZone("Asia/Tokyo");
    expect(
      mapToDto(
        parseValue("2024-01-03T08:20:30.1234567+09:00", instant),
        instant,
      ),
    ).toBe("2024-01-03T08:20:30.1234567+09:00");
  });
});

describe("convertToModel / mapToModel", () => {
  test("convertToModel parses in place", () => {
    const model = convertToModel(
      {
        systemDateOnly: "2024-01-03",
        dateTimeOffset: "2024-01-03T08:20:00Z",
      },
      $metadata.ComplexModel,
    ) as ComplexModel;
    expect(isTemporal(model.systemDateOnly)).toBe(true);
    expect(model.dateTimeOffset!.epochMilliseconds).toBe(
      Date.UTC(2024, 0, 3, 8, 20),
    );
  });

  test("mapToModel keeps immutable Temporal instances", () => {
    const value = Temporal.PlainDate.from("2024-01-03");
    const model = mapToModel(
      { systemDateOnly: value },
      $metadata.ComplexModel,
    ) as ComplexModel;
    expect(model.systemDateOnly).toBe(value);
  });
});

describe("valueDisplay", () => {
  test.each([
    [plainDate, "2024-01-03", "1/3/2024"],
    [plainTime, "14:05:09", "2:05:09 PM"],
    [plainDateTime, "2024-01-03T14:05:09", "1/3/2024 2:05:09 PM"],
    [dateOnlyViaAttribute, "2024-01-03T14:05:09", "1/3/2024"],
  ])("formats %s.name", (meta, value, expected) => {
    expect(valueDisplay(value, meta)).toBe(expected);
  });

  test("formats an instant in the default time zone", () => {
    const value = Temporal.Instant.from("2024-01-03T14:05:09Z");
    setDefaultTimeZone("America/New_York");
    expect(valueDisplay(value, instant)).toBe("1/3/2024 9:05:09 AM");

    setDefaultTimeZone("Asia/Tokyo");
    expect(valueDisplay(value, instant)).toBe("1/3/2024 11:05:09 PM");
  });

  test("formats an instant in the time zone from options", () => {
    const value = Temporal.Instant.from("2024-01-03T05:05:09Z");
    setDefaultTimeZone("Asia/Tokyo");
    expect(
      valueDisplay(value, instant, {
        format: { format: "M/d/yyyy h:mm a z", timeZone: "UTC" },
      }),
    ).toBe("1/3/2024 5:05 AM UTC");
  });

  test("ignores a time zone option for plain values", () => {
    expect(
      valueDisplay("2024-01-03T14:05:09", plainDateTime, {
        format: { format: "M/d/yyyy h:mm a", timeZone: "Asia/Tokyo" },
      }),
    ).toBe("1/3/2024 2:05 PM");
  });

  test("formats a wall-clock time in the runtime's DST gap", () => {
    const originalTZ = process.env.TZ;
    process.env.TZ = "America/Denver";
    try {
      expect(valueDisplay("2024-03-10T02:30:00", plainDateTime)).toBe(
        "3/10/2024 2:30:00 AM",
      );
      expect(
        valueDisplay("2024-03-10T02:30:00", plainDateTime, {
          format: "yyyy-MM-dd HH:mm",
        }),
      ).toBe("2024-03-10 02:30");
    } finally {
      if (originalTZ === undefined) delete process.env.TZ;
      else process.env.TZ = originalTZ;
    }
  });

  test("keeps a typed wall-clock time in the runtime's DST gap", () => {
    const originalTZ = process.env.TZ;
    process.env.TZ = "America/Denver";
    try {
      const parsed = parseDateUserInput(
        "3/10/2024 02:30",
        WallClockDate.fromFields(new Date(2024, 0, 1)),
        "datetime",
      );
      expect(parsed).toBeInstanceOf(WallClockDate);
      expect(parsed!.getHours()).toBe(2);
    } finally {
      if (originalTZ === undefined) delete process.env.TZ;
      else process.env.TZ = originalTZ;
    }
  });

  test("formats distance", () => {
    const value = Temporal.Now.instant().subtract({ hours: 3 });
    expect(valueDisplay(value, instant, { format: { distance: true } })).toBe(
      "about 3 hours ago",
    );
  });
});

describe("valueDisplay with Intl options", () => {
  test.each([
    [plainDate, "2024-01-03", { dateStyle: "medium" }, "Jan 3, 2024"],
    [plainTime, "14:05:09", { timeStyle: "short" }, "2:05 PM"],
    [
      plainDateTime,
      "2024-01-03T14:05:09",
      { dateStyle: "short", timeStyle: "short" },
      "1/3/24, 2:05 PM",
    ],
  ] as const)("formats %s.type", (meta, value, options, expected) => {
    expect(
      valueDisplay(value, meta, { format: { ...options, locale: "en-US" } }),
    ).toBe(expected);
  });

  test("ignores the default time zone for plain values", () => {
    setDefaultTimeZone("Asia/Tokyo");
    expect(
      valueDisplay("2024-01-03T14:05:09", plainDateTime, {
        format: { timeStyle: "short", locale: "en-US" },
      }),
    ).toBe("2:05 PM");
  });

  test("formats an instant in the default time zone", () => {
    setDefaultTimeZone("Asia/Tokyo");
    expect(
      valueDisplay(Temporal.Instant.from("2024-01-03T05:05:09Z"), instant, {
        format: { dateStyle: "medium", timeStyle: "short", locale: "en-US" },
      }),
    ).toBe("Jan 3, 2024, 2:05 PM");
  });

  test("formats with the value's own toLocaleString", () => {
    // Like a polyfill's Instant, which the native Intl.DateTimeFormat can't format.
    const value = Object.create(Temporal.Instant.prototype);
    value.toLocaleString = vi.fn(() => "formatted");
    setDefaultTimeZone("Asia/Tokyo");

    expect(
      valueDisplay(value, instant, {
        format: { dateStyle: "medium", locale: "en-US" },
      }),
    ).toBe("formatted");
    expect(value.toLocaleString).toHaveBeenCalledWith("en-US", {
      dateStyle: "medium",
      timeZone: "Asia/Tokyo",
    });
  });

  test("throws for options that don't fit the type", () => {
    expect(() =>
      valueDisplay(Temporal.PlainDate.from("2024-01-03"), plainDate, {
        format: { timeStyle: "short" },
      }),
    ).toThrow();
  });
});

describe("helpers", () => {
  test("temporalEquals", () => {
    expect(
      temporalEquals(
        Temporal.PlainDate.from("2024-01-03"),
        Temporal.PlainDate.from("2024-01-03"),
      ),
    ).toBe(true);
    expect(
      temporalEquals(
        Temporal.PlainDate.from("2024-01-03"),
        Temporal.PlainDateTime.from("2024-01-03"),
      ),
    ).toBe(false);
    expect(temporalEquals(Temporal.PlainDate.from("2024-01-03"), null)).toBe(
      false,
    );
  });

  test("getDateKind", () => {
    expect(getDateKind(plainDate)).toBe("date");
    expect(getDateKind(plainTime)).toBe("time");
    expect(getDateKind(plainDateTime)).toBe("datetime");
    expect(getDateKind(dateOnlyViaAttribute)).toBe("date");
  });

  test("temporalToDate and dateToTemporal round-trip", () => {
    for (const [type, value] of [
      ["plainDate", Temporal.PlainDate.from("0042-06-15")],
      ["plainTime", Temporal.PlainTime.from("08:20:30.5")],
      ["plainDateTime", Temporal.PlainDateTime.from("2024-01-03T08:20")],
    ] as const) {
      const back = dateToTemporal(temporalToDate(value), type);
      expect(temporalEquals(back, value)).toBe(true);
    }

    const moment = Temporal.Instant.from("2024-01-03T08:20:00.123Z");
    expect(
      temporalEquals(dateToTemporal(temporalToDate(moment), "instant"), moment),
    ).toBe(true);
  });
});

describe("ViewModel", () => {
  test("setting an equal Temporal value doesn't mark the prop dirty", () => {
    const when = "2024-01-03T08:20:00Z";
    const vm = new ComplexModelViewModel({
      dateTimeOffset: Temporal.Instant.from(when),
    });
    vm.$isDirty = false;

    vm.dateTimeOffset = Temporal.Instant.from(when);
    expect(vm.$getPropDirty("dateTimeOffset")).toBe(false);

    vm.dateTimeOffset = vm.dateTimeOffset!.add({ minutes: 1 });
    expect(vm.$getPropDirty("dateTimeOffset")).toBe(true);
  });

  test("replacing a Date with a Temporal value marks the prop dirty", () => {
    const vm = new ComplexModelViewModel();
    (vm as any).$data.dateTimeOffset = new Date();
    vm.$isDirty = false;

    vm.dateTimeOffset = Temporal.Now.instant();
    expect(vm.$getPropDirty("dateTimeOffset")).toBe(true);
  });

  test("uses a Temporal primary key", () => {
    const vm = new DateOnlyPkViewModel({
      dateOnlyPkId: Temporal.PlainDate.from("2024-01-03"),
    });
    expect(vm.$primaryKey?.toString()).toBe("2024-01-03");
  });

  test("keeps list items with a Temporal key when the list reloads", async () => {
    AxiosClient.defaults.adapter = vitest.fn().mockImplementation(async () => ({
      status: 200,
      data: {
        wasSuccessful: true,
        list: [{ dateOnlyPkId: "2024-01-03", name: "a" }],
      },
    }));
    const list = new DateOnlyPkListViewModel();
    await list.$load();
    const item = list.$items[0];

    await list.$load();
    expect(list.$items[0]).toBe(item);
  });

  test("loads Temporal values from a server response", async () => {
    AxiosClient.defaults.adapter = vitest.fn().mockResolvedValue({
      status: 200,
      data: {
        wasSuccessful: true,
        object: {
          complexModelId: 1,
          systemDateOnly: "2024-01-03",
          systemTimeOnly: "08:20:00",
          dateTime: "2024-01-03T08:20:00",
          dateTimeOffset: "2024-01-03T08:20:00Z",
        },
      },
    });
    const vm = new ComplexModelViewModel();
    await vm.$load(1);

    expect(vm.systemDateOnly).toBeInstanceOf(Temporal.PlainDate);
    expect(vm.systemTimeOnly).toBeInstanceOf(Temporal.PlainTime);
    expect(vm.dateTime).toBeInstanceOf(Temporal.PlainDateTime);
    expect(vm.dateTimeOffset).toBeInstanceOf(Temporal.Instant);
    expect(vm.$isDirty).toBe(false);
  });
});

describe("api-client", () => {
  function mockAdapter() {
    return (AxiosClient.defaults.adapter = vitest.fn().mockResolvedValue({
      data: { wasSuccessful: true, object: null },
      status: 200,
    }));
  }

  test("puts a Temporal key in the URL", async () => {
    const mock = mockAdapter();
    await new DateOnlyPkApiClient().get(Temporal.PlainDate.from("2024-01-03"));
    expect(mock.mock.calls[0][0].url).toBe("/DateOnlyPk/get/2024-01-03");
  });

  test("sends Temporal query parameters as ISO strings", async () => {
    setDefaultTimeZone("Asia/Tokyo");
    const mock = mockAdapter();
    await new ComplexModelApiClient().downloadAttachment_VaryDate(
      1,
      Temporal.Instant.from("2024-01-02T23:20:00Z"),
    );
    expect(mock.mock.calls[0][0].params).toEqual({
      id: 1,
      etag: "2024-01-03T08:20:00+09:00",
    });
  });

  test("sends Temporal values in a saved model's JSON body", async () => {
    setDefaultTimeZone("America/Denver");
    const mock = mockAdapter();
    await new ComplexModelApiClient().save(
      new ComplexModel({
        complexModelId: 1,
        systemDateOnly: Temporal.PlainDate.from("2024-01-03"),
        systemTimeOnly: Temporal.PlainTime.from("08:20"),
        dateTime: Temporal.PlainDateTime.from("2024-01-03T08:20"),
        dateTimeOffset: Temporal.Instant.from("2024-01-03T15:20:00Z"),
      }),
      {
        fields: [
          "systemDateOnly",
          "systemTimeOnly",
          "dateTime",
          "dateTimeOffset",
        ],
      },
    );
    expect(JSON.parse(mock.mock.calls[0][0].data)).toMatchObject({
      systemDateOnly: "2024-01-03",
      systemTimeOnly: "08:20:00",
      dateTime: "2024-01-03T08:20:00",
      dateTimeOffset: "2024-01-03T08:20:00-07:00",
    });
  });

  test("sends Temporal values in a method's JSON body, and skips nulls", async () => {
    const mock = mockAdapter();
    await new ComplexModelApiClient().methodWithManyParams(
      1,
      null,
      null,
      null,
      null,
      null,
      Temporal.PlainDateTime.from("2024-01-03T08:20"),
    );
    expect(JSON.parse(mock.mock.calls[0][0].data)).toEqual({
      id: 1,
      dateTime: "2024-01-03T08:20:00",
    });

    await new ComplexModelApiClient().methodWithManyParams(1);
    expect(JSON.parse(mock.mock.calls[1][0].data)).toEqual({ id: 1 });
  });

  test("sends Temporal values in form data, and skips nulls", async () => {
    // The client sends form data only when every parameter is a file or a simple value.
    // No generated method has just a file and a Temporal parameter, so the test builds one.
    const { file, dateTime } =
      $metadata.ComplexModel.methods.methodWithManyParams.params;
    const method = {
      ...$metadata.ComplexModel.methods.methodWithManyParams,
      params: { file, dateTime },
    };
    const fileValue = new File([new ArrayBuffer(1)], "fileName");

    const mock = mockAdapter();
    await new ComplexModelApiClient().$invoke(method as any, {
      file: fileValue,
      dateTime: Temporal.PlainDateTime.from("2024-01-03T08:20"),
    });
    let formData = mock.mock.calls[0][0].data as FormData;
    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get("dateTime")).toBe("2024-01-03T08:20:00");

    await new ComplexModelApiClient().$invoke(method as any, {
      file: fileValue,
      dateTime: null,
    });
    formData = mock.mock.calls[1][0].data as FormData;
    expect(formData.has("dateTime")).toBe(false);
  });
});

describe("Duration", () => {
  const duration = props.duration;
  const d = (value: string) => Temporal.Duration.from(value);

  test("TimeSpan uses the duration type discriminator", () => {
    expect(duration.type).toBe("duration");
  });

  test.each([
    ["01:30:00", d("PT1H30M")],
    ["1.02:03:04.5000000", d("P1DT2H3M4.5S")],
    ["-00:00:01.0000001", d("-PT1.0000001S")],
    ["10675199.02:48:05.4775807", d("P10675199DT2H48M5.4775807S")],
    ["-10675199.02:48:05.4775808", d("-P10675199DT2H48M5.4775808S")],
    ["PT90M", d("PT90M")],
  ])("parses %s", (input, expected) => {
    const parsed = parseValue(input, duration)!;
    expect(temporalEquals(parsed, expected)).toBe(true);
  });

  test.each(["", "  "])("parses %j as null", (input) => {
    expect(parseValue(input, duration)).toBeNull();
  });

  test.each([
    "abc",
    "1h 30m",
    "24:00:00",
    "1:60",
    "1:2:3:4",
    "P1M",
    "P1Y",
    "P1W",
    "10675199.02:48:05.4775808",
    "-10675199.02:48:05.4775809",
    "10675200.00:00:00",
  ])("throws for %j", (input) => {
    expect(() => parseValue(input, duration)).toThrow();
  });

  test.each([
    [d("PT1H30M"), "01:30:00"],
    [d("PT90M"), "01:30:00"],
    [d("P1DT2H3M4.5S"), "1.02:03:04.5000000"],
    [d("-PT1H"), "-01:00:00"],
    [d("PT0S"), "00:00:00"],
    [d("PT0.000000123S"), "00:00:00.0000001"],
    [d("P10675199DT2H48M5.4775807S"), "10675199.02:48:05.4775807"],
  ])("mapToDto sends %s as %s", (value, expected) => {
    expect(mapToDto(value, duration)).toBe(expected);
  });

  test.each([
    ["1.02:03:04.5", "PT26H3M4.5S"],
    ["-1.00:00:00", "-PT24H"],
    ["P1DT2H", "PT26H"],
    ["PT90M", "PT90M"],
  ])("parses %s with hours as its largest unit", (input, expected) => {
    expect(parseValue(input, duration)!.toString()).toBe(expected);
  });

  test("a parsed duration of over a day adds to an Instant and a ZonedDateTime as exact hours", () => {
    const parsed = parseValue("1.02:00:00", duration)!;
    expect(
      Temporal.Instant.from("2024-03-09T12:00:00Z").add(parsed).toString(),
    ).toBe("2024-03-10T14:00:00Z");
    // Across the start of daylight saving time, like DateTimeOffset + TimeSpan in .NET.
    expect(
      Temporal.ZonedDateTime.from("2024-03-09T12:00:00-07:00[America/Denver]")
        .add(parsed)
        .toString(),
    ).toBe("2024-03-10T15:00:00-06:00[America/Denver]");
  });

  test("mapToDto throws for months", () => {
    expect(() => mapToDto(d("P1M"), duration)).toThrow(/unparsable/);
  });

  test.each([
    [d("PT1H30M"), "1 hr, 30 min"],
    [d("PT90M"), "1 hr, 30 min"],
    [d("P1DT2H"), "1 day, 2 hr"],
    [d("PT0S"), "0 sec"],
  ])("valueDisplay formats %s", (value, expected) => {
    expect(valueDisplay(value, duration)).toBe(expected);
  });

  test("ViewModel starts with the [DefaultValue] of a TimeSpan", () => {
    const vm = new ComplexModelViewModel();
    expect(vm.duration?.toString()).toBe("PT1H30M");
    expect(new ComplexModelViewModel({ duration: null }).duration).toBeNull();
  });

  test.each([
    ["PT1H", []],
    ["P1D", []],
    ["PT0S", ["Duration must be more than 00:00:00."]],
    ["P1DT1S", ["Duration may not be more than 1.00:00:00."]],
  ])("ViewModel checks [Range] on %s", (value, errors) => {
    const vm = new ComplexModelViewModel({ duration: d(value) });
    expect(vm.$getErrors("duration")).toEqual(errors);
  });

  test("method parameters have TimeSpan defaults and rules", () => {
    const vm = new ComplexModelViewModel();
    const caller = vm.methodWithDuration;
    expect(caller.args.durationWithDefault?.toString()).toBe("PT15M");
    expect(caller.args.duration).toBeNull();

    const params = $metadata.ComplexModel.methods.methodWithDuration.params;
    expect(params.duration.rules!.required!(null)).toBe(
      "Duration is required.",
    );
    expect(params.duration.rules!.required!(d("PT0S"))).toBe(true);
  });

  test("ViewModel compares durations by length", () => {
    const vm = new ComplexModelViewModel();
    vm.duration = d("PT1H30M");
    vm.$isDirty = false;

    vm.duration = d("PT90M");
    expect(vm.$isDirty).toBe(false);

    vm.duration = d("PT2H");
    expect(vm.$isDirty).toBe(true);
  });

  test("ViewModel loads a TimeSpan from a server response", async () => {
    AxiosClient.defaults.adapter = vitest.fn().mockResolvedValue({
      status: 200,
      data: {
        wasSuccessful: true,
        object: { complexModelId: 1, duration: "1.02:03:04" },
      },
    });
    const vm = new ComplexModelViewModel();
    await vm.$load(1);

    expect(vm.duration).toBeInstanceOf(Temporal.Duration);
    expect(temporalEquals(vm.duration, d("P1DT2H3M4S"))).toBe(true);
    expect(vm.$isDirty).toBe(false);
  });
});

describe("NodaTime", () => {
  const noda = $metadata.NodaTimeValues.props;

  test("sends an Instant in UTC", () => {
    setDefaultTimeZone("America/Denver");
    expect(noda.instant).toMatchObject({ type: "instant", utc: true });
    expect(
      mapToDto(Temporal.Instant.from("2024-01-03T15:20:00Z"), noda.instant),
    ).toBe("2024-01-03T15:20:00Z");
  });

  test("sends an Instant query parameter in UTC", async () => {
    const mock = (AxiosClient.defaults.adapter = vitest.fn().mockResolvedValue({
      data: { wasSuccessful: true, object: null },
      status: 200,
    }));
    await new ComplexModelApiClient().methodWithNodaTime(
      1,
      null,
      Temporal.Instant.from("2024-01-03T15:20:00.5Z"),
    );
    expect(mock.mock.calls[0][0].params).toMatchObject({
      instant: "2024-01-03T15:20:00.5Z",
    });
  });
});
