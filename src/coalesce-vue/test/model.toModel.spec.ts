import * as model from "../src/model";
import * as $metadata from "@test-targets/metadata.g";
import * as $models from "@test-targets/models.g";
import type {
  ObjectValue,
  Value,
  ObjectType,
  CollectionValue,
} from "../src/metadata";
import { shortStringify, expectDeepMatch } from "./test-utils";
import { type Indexable } from "../src/util";
import {
  twoWayConversions,
  type MappingData,
  displaysModelValue,
  DisplaysModel,
} from "./model.shared";
import { convertToModel } from "../src/model";

const cmProps = $metadata.ComplexModel.props;

function unparsable(meta: Value, ...values: any[]) {
  return values.map((value) => {
    return {
      meta,
      dto: value,
      error: `unparsable .* for ${meta.type} '${
        meta.type == "model" || meta.type == "object"
          ? meta.typeDef.name
          : meta.name
      }'`,
    };
  });
}

/** Build a Date with a year between 0-99 without the JS Date ctor's
 * legacy behavior of adding 1900 to two-digit years. */
function dateWithYear(year: number, ...rest: any[]) {
  const d = new Date(year, ...(rest as [any]));
  d.setFullYear(year);
  return d;
}

/** Build a UTC Date with a year between 0-99 without the legacy 1900 offset. */
function utcDateWithYear(year: number, ...rest: any[]) {
  const d = new Date(Date.UTC(year, ...(rest as [any])));
  d.setUTCFullYear(year);
  return d;
}

/** Set of data to run simple mapping tests on.
 * Will be ran against both mapToModel and convertToModel variants.
 */

const dtoToModelMappings = <MappingData[]>[
  ...twoWayConversions,

  // String
  { meta: cmProps.name, dto: 123, model: "123" },
  { meta: cmProps.name, dto: true, model: "true" },
  { meta: cmProps.name, dto: undefined, model: null },
  ...unparsable(cmProps.name, {}, []),

  // Number
  { meta: cmProps.complexModelId, dto: "1", model: 1 },
  { meta: cmProps.complexModelId, dto: "", model: null },
  { meta: cmProps.complexModelId, dto: " ", model: null },
  ...unparsable(cmProps.complexModelId, true, "abc", {}, []),

  // Boolean
  { meta: cmProps.isActive, dto: "true", model: true },
  { meta: cmProps.isActive, dto: "false", model: false },
  ...unparsable(cmProps.isActive, 123, "abc", {}, []),

  // Enum
  { meta: cmProps.enumWithDefault, dto: "10", model: 10 },
  // Enums should parse any number - not just valid enum values. This allows for flags enums.
  { meta: cmProps.enumWithDefault, dto: 123, model: 123 },
  // String enum member names should resolve to their numeric value
  { meta: cmProps.enumWithDefault, dto: "Value10", model: 10 },
  ...unparsable(cmProps.enumWithDefault, "abc", {}, [], true),

  // String-serialized enum
  { meta: cmProps.stringEnum, dto: "FirstValue", model: "FirstValue" },
  // Numeric value should be converted to string enum member name
  { meta: cmProps.stringEnum, dto: 1, model: "FirstValue" },
  // Numeric string should also resolve to string enum member name
  { meta: cmProps.stringEnum, dto: "1", model: "FirstValue" },
  // Unknown string values pass through (server may have newer enum members)
  { meta: cmProps.stringEnum, dto: "UnknownValue", model: "UnknownValue" },
  ...unparsable(cmProps.stringEnum, {}, [], true),

  // Date
  {
    meta: cmProps.dateTimeOffset,
    dto: new Date("1990-01-02T03:04:05.000-08:00"),
    model: new Date("1990-01-02T03:04:05.000-08:00"),
  },
  {
    meta: cmProps.dateTimeOffset,
    dto: "2020-06-10T21:00:00+00:00",
    model: new Date(1591822800000),
  },
  {
    meta: cmProps.dateTimeOffset,
    dto: "2020-06-10T21:00:00-00:30",
    model: new Date(1591824600000),
  },
  {
    // NodaTime sends up to 9 fractional digits.
    meta: cmProps.dateTimeOffset,
    dto: "2020-06-10T21:00:00.123456789Z",
    model: new Date(1591822800123),
  },
  {
    meta: { ...cmProps.dateTimeOffset, dateKind: "time" },
    dto: "12:34:56.123456789",
    model: new Date(new Date().getFullYear(), 0, 1, 12, 34, 56, 123),
  },
  {
    // Dates without timezone should be assumed to be local time.
    meta: cmProps.dateTimeOffset,
    dto: "2020-06-10T14:00:00",
    model: new Date(2020, 5, 10, 14, 0, 0, 0),
  },
  {
    meta: { ...cmProps.dateTimeOffset, dateKind: "date" },
    dto: "2020-06-10",
    model: new Date(2020, 5, 10, 0, 0, 0, 0),
  },
  {
    meta: { ...cmProps.dateTimeOffset, dateKind: "date" },
    dto: "2020-06-10T14:00:00Z",
    model: new Date(1591797600000),
  },
  {
    // Years 0-99 must not have 1900 added to them (JS Date ctor legacy behavior).
    meta: { ...cmProps.dateTimeOffset, dateKind: "date" },
    dto: "0001-01-01",
    model: dateWithYear(1, 0, 1),
  },
  {
    meta: { ...cmProps.dateTimeOffset, dateKind: "date" },
    dto: "0099-06-15",
    model: dateWithYear(99, 5, 15),
  },
  {
    // Datetime without offset, year < 100.
    meta: cmProps.dateTimeOffset,
    dto: "0001-01-01T14:00:00",
    model: dateWithYear(1, 0, 1, 14, 0, 0, 0),
  },
  {
    // Year < 100 with an explicit offset.
    meta: cmProps.dateTimeOffset,
    dto: "0001-06-15T12:00:00Z",
    model: utcDateWithYear(1, 5, 15, 12, 0, 0, 0),
  },
  {
    // Leap day in a year < 100 (year 4 is a leap year) must be preserved.
    meta: { ...cmProps.dateTimeOffset, dateKind: "date" },
    dto: "0004-02-29",
    model: dateWithYear(4, 1, 29),
  },
  {
    // A positive offset that pushes the UTC instant back into the previous year
    // must NOT have its year clobbered by the small-year fixup.
    meta: cmProps.dateTimeOffset,
    dto: "2020-01-01T00:30:00+01:00",
    model: new Date(Date.UTC(2019, 11, 31, 23, 30, 0, 0)),
  },
  {
    // Small year (< 100) where the offset pushes the UTC instant into the prior
    // year. The fixup must be a relative -1900 shift (yielding year 0 here), not
    // an absolute set of the parsed year.
    meta: cmProps.dateTimeOffset,
    dto: "0001-01-01T00:30:00+01:00",
    model: utcDateWithYear(0, 11, 31, 23, 30, 0, 0),
  },
  {
    // Boundary: year 100 is the first year the JS ctor does NOT offset, so it
    // must be left untouched by the fixup.
    meta: { ...cmProps.dateTimeOffset, dateKind: "date" },
    dto: "0100-01-01",
    model: dateWithYear(100, 0, 1),
  },
  {
    meta: { ...cmProps.dateTimeOffset, dateKind: "time" },
    dto: "12:34:56",
    // Time-only parses as Jan 1 of current year to avoid un-representable times on DST changeover days.
    model: new Date(new Date().getFullYear(), 0, 1, 12, 34, 56, 0),
  },
  {
    // Time-only, represented in a datetime format.
    meta: { ...cmProps.dateTimeOffset, dateKind: "time" },
    dto: "2020-06-10T12:34:56",
    model: new Date(2020, 5, 10, 12, 34, 56, 0),
  },
  ...unparsable(
    cmProps.dateTimeOffset,
    "abc",
    123,
    {},
    [],
    true,
    new Date("!!Invalid"),
  ),

  // Collection
  {
    // Collection with holes in it, likely caused by https://github.com/dotnet/runtime/issues/66187
    meta: cmProps.tests,
    dto: [null],
    model: [],
  },
  {
    // Collection with holes in it, likely caused by https://github.com/dotnet/runtime/issues/66187
    meta: cmProps.tests,
    dto: [{}, null, {}],
    model: [
      convertToModel({}, $metadata.Test),
      convertToModel({}, $metadata.Test),
    ],
  },
  {
    meta: $metadata.ComplexModel.props.intCollection,
    dto: "1,2,3",
    model: [1, 2, 3],
  },
  {
    meta: $metadata.ComplexModel.props.intCollection,
    dto: "0",
    model: [0],
  },
  ...unparsable(cmProps.tests, "abc", 123, {}, true),

  // Model
  ...unparsable(cmProps.singleTest, "abc", 123, [], true),
  {
    meta: cmProps.singleTest,
    dto: { testId: 1, extraneousProp: true },
    model: { testId: 1, $metadata: $metadata.Test },
  },

  // Object
  {
    meta: displaysModelValue,
    dto: { name: "bob", extraneousProp: true },
    model: { name: "bob", $metadata: DisplaysModel },
  },
  ...unparsable(displaysModelValue, "abc", 123, [], true),
];

// Test for both `map` and `convert` using the cases above.
dtoToModelMappings.forEach(
  ({ meta, model: modelValue, dto: dtoValue, error }) => {
    const expectedOutcomeDesc = error
      ? `throws /${error}/`
      : `returns ${shortStringify(modelValue)}`;

    const testTitle = `for ${shortStringify(dtoValue)}, ${expectedOutcomeDesc}`;

    describe("mapValueToModel", () => {
      describe(meta.type, () => {
        test(testTitle, () => {
          const doMap = () => model.mapValueToModel(dtoValue, meta);
          if (error) {
            expect(doMap).toThrow(new RegExp(error));
            return;
          }
          const mapped = doMap();

          if (typeof modelValue == "object" && modelValue != null) {
            // Expected model is an object, and not a value type.
            // Deep-compare the object.
            expectDeepMatch(mapped, modelValue);
          } else {
            expect(mapped).toBe(modelValue);
          }
        });
      });
    });

    describe("convertValueToModel", () => {
      describe(meta.type, () => {
        test(testTitle, () => {
          const doMap = () => model.convertValueToModel(dtoValue, meta);
          if (error) {
            expect(doMap).toThrow(new RegExp(error));
            return;
          }

          const mapped = doMap();

          if (typeof modelValue == "object" && modelValue != null) {
            if (typeof dtoValue == "object") {
              // When both side are objects, check for === equality with the input,
              // since `convertValueToModel` mutates its input - it shouldn't be
              // returning new objects/arrays.
              // Dates won't enter this case when mapping from a string, because
              // the date DTO value is a string - this behavior is desired and in fact required.
              expect(mapped).toBe(dtoValue);
            }

            expectDeepMatch(mapped, modelValue);
          } else {
            expect(mapped).toBe(modelValue);
          }
        });
      });
    });
  },
);

// Test both `map` and `convert` cases
// for starting with an object via `<>ToModel` methods.
describe.each(["convertToModel", "mapToModel"] as const)("%s", (methodName) => {
  test("preserves circular references", () => {
    const childDto = {} as any;
    childDto.parent = {
      children: [childDto],
    };

    const parentMeta = <ObjectType>{
      type: "object",
      name: "parent",
      displayName: "parent",
      props: {
        children: <CollectionValue>{
          name: "children",
          displayName: "",
          role: "value",
          type: "collection",
          itemType: {
            type: "object",
            name: "$child",
            displayName: "",
            role: "value",
          },
        },
      },
    };
    const childMeta = <ObjectType>{
      type: "object",
      name: "child",
      displayName: "child",
      props: {
        parent: <ObjectValue>{
          name: "parent",
          displayName: "",
          role: "value",
          type: "object",
          typeDef: parentMeta,
        },
      },
    };
    ((parentMeta.props.children as CollectionValue).itemType as any).typeDef =
      childMeta;

    const mapped = model[methodName](childDto, childMeta);

    // In the new object, the nested circular reference to itself
    // should be the same reference as the root object - the circular relationship
    // should be preserved.
    expect((mapped as Indexable<typeof mapped>).parent.children[0]).toBe(
      mapped,
    );
  });

  test("produces existing derived type when base type is requested", () => {
    const mapped = model[methodName](
      new $models.AbstractImpl1({
        id: 1,
        impl1OnlyField: "foo",
      }),
      $metadata.AbstractModel, // request base type
    );

    expect(mapped).toBeInstanceOf($models.AbstractImpl1);
  });

  test("respects System.Text.Json references", () => {
    const mapped = model[methodName](
      {
        $id: 1,
        tests: [{ $id: 2, testName: "foo" }, { $ref: 2 }],
      },
      $metadata.ComplexModel,
    ) as $models.ComplexModel;

    expect(mapped.tests![0]).toStrictEqual(mapped.tests![1]);
  });
});

describe("mapToModel", () => {
  test("can be typed with concrete model class", () => {
    const _mapped: $models.Test = model.mapToModel<$models.Test>(
      {},
      $metadata.Test,
    );
    const _mapped2: $models.Test = model.mapToModel<$models.Test>(
      {},
      //@ts-expect-error wrong metadata
      $metadata.ComplexModel,
    );
  });

  test("ignores mismatched existing metadata", () => {
    const mapped = model.mapToModel(
      {
        complexModelId: 1,
        $metadata: $metadata.Test, // intentionally mismatched.
      },
      $metadata.ComplexModel,
    );

    // Because we're mapping to a new object, we don't care
    // about stuff already on the object that we don't need.
    // Since we don't need existing metadata, and we're not
    // setting metadata on some existing object,
    // the code should always set the correct medata on the resulting object.
    expect(mapped).toMatchObject({
      complexModelId: 1,
      $metadata: expect.objectContaining({
        name: $metadata.ComplexModel.name,
        type: $metadata.ComplexModel.type,
      }),
    });
  });
});

describe("convertToModel", () => {
  test("can be typed with concrete model class", () => {
    const _mapped: $models.Test = model.convertToModel<$models.Test>(
      {},
      $metadata.Test,
    );
    const _mapped2: $models.Test = model.convertToModel<$models.Test>(
      {},
      //@ts-expect-error wrong metadata
      $metadata.ComplexModel,
    );
  });

  test("rejects mismatched existing metadata", () => {
    // If metadata on the incoming object doesn't match what
    // the resulting metadata is supposed to be, then something's wrong.
    // We want this to throw instead of blindly changing the metadata
    // of an object to some different type.
    expect(() => {
      model.convertToModel(
        {
          complexModelId: 1,
          $metadata: $metadata.Test, // intentionally mismatched.
        },
        $metadata.ComplexModel,
      );
    }).toThrow(
      /found metadata for test where metadata for complexmodel was expected/i,
    );
  });

  test("converts object, preserving references", () => {
    const dto = {
      complexModelId: 1,
      dateTimeOffset: new Date(),
    };
    const converted = model.convertToModel(dto, $metadata.ComplexModel) as any;

    // Expect reference equality for both
    expect(converted).toBe(dto);
    expect(converted.dateTimeOffset).toBe(dto.dateTimeOffset);
    expect(converted.$metadata).toBe($metadata.ComplexModel);
  });
});
