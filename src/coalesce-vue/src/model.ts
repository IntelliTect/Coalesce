import {
  format as formatWithoutTimeZone,
  formatDistanceToNow,
  formatDistanceToNowStrict,
  lightFormat,
  type FormatDistanceStrictOptions,
} from "date-fns";
import { format, formatInTimeZone } from "date-fns-tz";
import {
  getCurrentInstance,
  isRef,
  nextTick,
  onActivated,
  onDeactivated,
  reactive,
  type ComponentPublicInstance,
} from "vue";

import type {
  ClassType,
  Property,
  PropNames,
  Value,
  EnumValue,
  PrimitiveValue,
  DateValue,
  DateKind,
  TemporalValue,
  PlainDateValue,
  PlainTimeValue,
  PlainDateTimeValue,
  InstantValue,
  DurationValue,
  CollectionValue,
  DataSourceType,
  ModelValue,
  ObjectValue,
  FileValue,
  ModelType,
  BinaryValue,
  UnknownValue,
  BooleanValue,
  NumberValue,
  StringValue,
  ModelCollectionNavigationProperty,
  ForeignKeyProperty,
  TypeDiscriminatorToType,
  EnumType,
  ObjectType,
} from "./metadata.js";
import { resolvePropMeta } from "./metadata.js";
import {
  type Indexable,
  isNullOrWhitespace,
  type VueInstance,
  parseJSONDate,
  getInternalInstance,
  getPublicInstance,
} from "./util.js";
import {
  type AnyTemporal,
  type TemporalPlainDate,
  type TemporalPlainDateTime,
  type TemporalPlainTime,
  type TemporalInstant,
  type TemporalDuration,
  durationToJSON,
  getDateKind,
  getTemporalType,
  isTemporal,
  isTemporalType,
  plainToWallClockDate,
  temporalToDate,
  temporalToJSON,
  toDuration,
  toTemporal,
} from "./temporal.js";

/** Populated by generated code in order to perform lookups of actual model types
 * using metadata names as inputs to the lookup. `MetadataToModelType` is recommended for lookups.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ModelTypeLookup {}

/** Populated by generated code in order to perform lookups of actual enum types
 * using metadata names as inputs to the lookup. `MetadataToModelType` is recommended for lookups.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface EnumTypeLookup {}

// prettier-ignore
/**
 * Maps value or type metadata to its corresponding concrete model type implementation.
 */
export type MetadataToModelType<TValue extends Value | ObjectType | ModelType | EnumType> =
  // `any` takes every branch, so without this it recurses through `typeDef` until TS2589.
  0 extends 1 & TValue ? any :
  TValue extends ModelType | ObjectType
  ? TValue["name"] extends keyof ModelTypeLookup
    ? ModelTypeLookup[TValue["name"]]
    : any

: TValue extends EnumType
  ? TValue["name"] extends keyof EnumTypeLookup
    ? EnumTypeLookup[TValue["name"]]
    : any

: TValue extends CollectionValue
  ? Array<MetadataToModelType<TValue["itemType"]>>

: TValue extends ModelValue | EnumValue
  ? MetadataToModelType<TValue["typeDef"]>

: TypeDiscriminatorToType<TValue["type"]>;

/** Maps value metadata to its corresponding concrete model type implementation.
 * Foreign key values are mapped to the type of their referenced principal entity.
 */
export type ValueOrFkToModelType<TValue extends Value> =
  TValue extends ForeignKeyProperty
    ? MetadataToModelType<TValue["principalType"]>
    : MetadataToModelType<TValue>;

/**
 * Represents a model with metadata information.
 */
export interface Model<TMeta extends ClassType = ClassType> {
  readonly $metadata: TMeta;
}

/**
 * Represents a data source with metadata information and parameter values.
 */
export interface DataSource<TMeta extends DataSourceType = DataSourceType> {
  readonly $metadata: TMeta;
}

abstract class Visitor<TValue = any, TArray = any[], TObject = any> {
  public visitValue(value: any, meta: Value): TValue | TArray | TObject {
    if (isTemporalType(meta.type)) {
      return this.visitTemporalValue(value, meta as TemporalValue);
    }

    switch (meta.type) {
      case undefined:
        throw "Missing type on value metadata";

      case "model":
      case "object":
        return this.visitObject(value, meta.typeDef);

      case "collection":
        return this.visitCollection(value, meta);

      case "enum":
        return this.visitEnumValue(value, meta);

      case "date":
        return this.visitDateValue(value, meta);

      case "duration":
        return this.visitDurationValue(value, meta);

      case "file":
        return this.visitFileValue(value, meta);

      case "binary":
        return this.visitBinaryValue(value, meta);

      case "unknown":
        return this.visitUnknownValue(value, meta);

      default:
        // Temporal values returned above.
        return this.visitPrimitiveValue(value, meta as PrimitiveValue);
    }
  }

  public abstract visitObject(value: any, meta: ClassType): TObject;

  protected abstract visitCollection(
    value: any[],
    meta: CollectionValue,
  ): TArray;

  protected abstract visitPrimitiveValue(
    value: any,
    meta: PrimitiveValue,
  ): TValue;

  protected abstract visitDateValue(value: any, meta: DateValue): TValue;

  protected abstract visitTemporalValue(
    value: any,
    meta: TemporalValue,
  ): TValue;

  protected abstract visitDurationValue(
    value: any,
    meta: DurationValue,
  ): TValue;

  protected abstract visitFileValue(value: any, meta: FileValue): TValue;

  protected abstract visitBinaryValue(value: any, meta: BinaryValue): TValue;

  protected abstract visitEnumValue(value: any, meta: EnumValue): TValue;

  protected abstract visitUnknownValue(value: any, meta: UnknownValue): TValue;
}

function parseError(
  value: any,
  meta: { type: string; name: string },
  details?: string,
) {
  return new Error(
    `Encountered unparsable ${typeof value} \`${value}\` for ${meta.type} '${
      meta.name
    }'. ${details || ""}`,
  );
}

/**
 * Attempts to change the input value into a correctly-typed
 * result given some metadata describing the desired result.
 * Values that cannot be converted will throw an error.
 */
export function parseValue(value: null | undefined, meta: Value): null;
export function parseValue(value: any, meta: StringValue): null | string;
export function parseValue(value: any, meta: NumberValue): null | number;
export function parseValue(value: any, meta: BooleanValue): null | boolean;
export function parseValue(value: any, meta: EnumValue): null | number | string;
export function parseValue(value: any, meta: DateValue): null | Date;
export function parseValue(
  value: any,
  meta: PlainDateValue,
): null | TemporalPlainDate;
export function parseValue(
  value: any,
  meta: PlainTimeValue,
): null | TemporalPlainTime;
export function parseValue(
  value: any,
  meta: PlainDateTimeValue,
): null | TemporalPlainDateTime;
export function parseValue(
  value: any,
  meta: InstantValue,
): null | TemporalInstant;
export function parseValue(value: any, meta: TemporalValue): null | AnyTemporal;
export function parseValue(
  value: any,
  meta: DurationValue,
): null | TemporalDuration;
export function parseValue(value: any, meta: FileValue): null | Blob | File;
export function parseValue(
  value: any,
  meta: BinaryValue,
): null | Uint8Array | string;
export function parseValue(value: any, meta: ModelValue): null | object;
export function parseValue(value: any, meta: ObjectValue): null | object;
export function parseValue(value: any, meta: ClassType): null | object;
export function parseValue(
  value: any,
  meta: PrimitiveValue,
): null | string | number | boolean;
export function parseValue(value: any, meta: UnknownValue): null | unknown;
export function parseValue(value: any[], meta: CollectionValue): Array<any>;
export function parseValue(value: any, meta: Value | ClassType): any;
export function parseValue(
  value: any,
  meta: Value | ClassType,
):
  | null
  | string
  | number
  | boolean
  | object
  | Date
  | AnyTemporal
  | TemporalDuration
  | Array<any>
  | unknown {
  if (value == null) {
    return null;
  }

  const type = typeof value;

  if (isTemporalType(meta.type)) {
    if (type === "string" && isNullOrWhitespace(value)) return null;
    const temporal = toTemporal(value, meta.type, defaultTimeZone);
    if (temporal === undefined) throw parseError(value, meta as Value);
    return temporal;
  }

  if (meta.type == "duration") {
    if (type === "string" && isNullOrWhitespace(value)) return null;
    const duration = toDuration(value);
    if (duration === undefined) throw parseError(value, meta);
    return duration;
  }

  switch (meta.type) {
    case "number":
      if (type === "number") return value;

      if (type !== "string") {
        // We don't want to parse things like booleans into numbers.
        // Strings are all we should be handling.
        throw parseError(value, meta);
      }

      // Parse empty/blank as null, not zero.
      // If we parsed it as zero, clearing out an number input field
      // would default numbers to zero, even if that number is nullable.
      if (isNullOrWhitespace(value)) {
        return null;
      }

      const parsed = Number(value);
      if (isNaN(parsed)) {
        throw parseError(value, meta);
      }
      return parsed;

    case "enum":
      if (type === "string" && isNullOrWhitespace(value)) {
        return null;
      }

      {
        const enumMember = meta.typeDef.valueLookup[value];
        if (enumMember) {
          return meta.typeDef.format === "string"
            ? enumMember.strValue
            : enumMember.value;
        }
        if (meta.typeDef.format !== "string") {
          if (type === "number") return value;
          if (type === "string") {
            const parsed = Number(value);
            if (!isNaN(parsed)) return parsed;
          }
        } else {
          if (type === "string") return value;
        }
      }
      throw parseError(value, meta);

    case "string":
      if (type === "string") return value;
      if (type === "object") throw parseError(value, meta);
      return String(value);

    case "boolean":
      if (type === "boolean") return value;
      if (value === "true") return true;
      if (value === "false") return false;
      throw parseError(value, meta);

    case "collection":
      if (type === "string") {
        if (value[0] === "[") {
          return JSON.parse(value).map((v: any) =>
            parseValue(v, meta.itemType),
          );
        } else if (
          meta.itemType.type != "model" &&
          meta.itemType.type != "object"
        ) {
          return (value as string)
            .split(",")
            .filter((v) => v)
            .map((v) => parseValue(v, meta.itemType));
        }
      }

      if (type !== "object" || !Array.isArray(value))
        throw parseError(value, meta);

      return value;

    case "model":
    case "object":
    case "dataSource":
      if (type === "string") {
        if (value.length == 0) return {};
        if (value[0] === "{") {
          return JSON.parse(value);
        }
      }

      if (type !== "object" || Array.isArray(value))
        throw parseError(value, meta);

      return value;

    case "date":
      let date: Date | undefined = undefined;
      if (value instanceof Date) {
        date = value;
      } else if (type === "string") {
        date = parseJSONDate(value, meta.dateKind);
      }

      // isNaN is what date-fn's `isValid` calls internally,
      // but we can perform better if we just do it directly.
      if (date === undefined || isNaN(date as any)) {
        throw parseError(value, meta);
      }

      return date;

    case "file":
      if (value instanceof Blob) return value;
      throw parseError(value, meta);

    case "binary":
      if (typeof value == "string" || value instanceof Uint8Array) return value;
      if (meta.base64 && typeof value !== "string") {
        throw parseError(
          value,
          meta,
          "Value only allows base64 string representations.",
        );
      }
      if (value instanceof ArrayBuffer) return new Uint8Array(value);
      throw parseError(value, meta);
  }
}

class ModelConversionVisitor extends Visitor<any, any[] | null, any | null> {
  private objects = new Map<object, object>();
  private refs = new Map<object, object>();

  public override visitValue(value: any, meta: Value): any {
    // Models shouldn't contain undefined - only nulls where a value isn't present.
    if (value === undefined) return null;

    return super.visitValue(value, meta);
  }

  public visitObject<TMeta extends ClassType>(
    value: object,
    meta: TMeta,
  ): Model<TMeta>;
  public visitObject<TMeta extends ClassType>(value: null, meta: TMeta): null;
  public visitObject<TMeta extends ClassType>(
    value: any,
    meta: TMeta,
  ): null | Model<TMeta> {
    if (value == null) return null;

    value = parseValue(value, meta);

    // Prevent infinite recursion on circular object graphs.
    if (this.objects.has(value))
      return this.objects.get(value)! as Model<TMeta>;

    if ("$ref" in value) {
      const target = this.refs.get(value.$ref);
      if (!target) {
        console.warn(`Unresolved $ref ${value.$ref} in object`);
      }
      value = target;
    }

    if ("$id" in value) {
      this.refs.set(value.$id, value);
      if (this.mode == "convert") {
        delete value.$id;
      }
    }

    if ("$type" in value) {
      // Handle incoming type metadata from System.Text.Json API responses
      meta =
        ("derivedTypes" in meta &&
          (meta.derivedTypes?.find((t) => t.name == value.$type) as TMeta)) ||
        meta;
      if (this.mode == "convert") {
        delete value.$type;
      }
    } else if ("$metadata" in value && value.$metadata !== meta) {
      // Compared by name because HMR can produce new metadata instances for the same type.
      const derivedMeta =
        "derivedTypes" in meta &&
        (meta.derivedTypes?.find((t) => t.name == value.$metadata.name) as
          | TMeta
          | undefined);
      if (derivedMeta) {
        meta = derivedMeta;
      } else if (this.mode == "convert" && value.$metadata.name != meta.name) {
        // If there already is metadata but it doesn't match,
        // this is bad - someone passed mismatched parameters.
        throw Error(
          `While trying to convert object, found metadata for ${value.$metadata.name} where metadata for ${meta.name} was expected.`,
        );
      }
    }

    const props = meta.props;

    let target: Indexable<Model<TMeta>>;
    if (this.mode == "convert") {
      this.objects.set(value, value);

      if (value.$metadata == meta) {
        // Performance optimization: If the object already looks like a model,
        // and we're converting, don't descend into its child props,
        // because they should already be correct.
        // If they *aren't* correct, something is messed up somewhere else
        // and is assigning non-models to props that should only be accepting models.

        // If we don't do this optimization, we can end up with horrible call stacks
        // when creating a new model with initial data that includes references
        // to existing models that have an extensive amount of interconnected data.
        return value;
      } else {
        value.$metadata = meta;
        target = value;
      }
    } else if (this.mode == "map") {
      target = { $metadata: meta };
      this.objects.set(value, target);
    } else {
      throw `Unhandled mode ${this.mode}`;
    }

    this.objects.set(value, target);

    for (const propName in props) {
      const propVal = value[propName];
      if (!(propName in value) || propVal === undefined) {
        // All properties that are not defined need to be declared
        // so that Vue's reactivity system can discover them.
        // Null is a valid type for all model properties (or at least generated models). Undefined is not.
        target[propName] = null;
      } else {
        target[propName] = this.visitValue(propVal, props[propName]);
      }
    }

    return target;
  }

  protected visitCollection(value: any[] | null, meta: CollectionValue) {
    if (value == null) return null;
    const parsed = parseValue(value, meta);

    const ret = this.mode == "map" ? [] : parsed;

    let j = 0;
    for (let i = 0; i < parsed.length; i++, j++) {
      const value = parsed[i];
      if (
        value === null &&
        (meta.itemType.type === "object" || meta.itemType.type === "model")
      ) {
        // Skip nulls in collections, a workaround for
        // https://github.com/dotnet/runtime/issues/66187
        // https://github.com/dotnet/runtime/issues/76211
        j--;
        continue;
      }
      ret[j] = this.visitValue(value, meta.itemType);
    }

    if (ret.length != j) {
      // If we skipped one or more values above, shorten the array
      // to the correct length in case we were in "convert" mode.
      for (let i = j; i < ret.length; i++) {
        delete ret[i];
      }
      ret.length = j;
    }

    return ret;
  }

  protected visitDateValue(value: any, meta: DateValue) {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;

    if (this.mode == "convert") {
      // Preserve object ref when converting.
      return parsed;
    } else if (this.mode == "map") {
      // If the parsed result is the same ref as the incoming value when mapping,
      // get a new object ref. Otherwise, return `parsed` since it must be a new Date
      // that was constructed by parseValue.
      return value === parsed ? new Date(parsed) : parsed;
    }
  }

  protected visitTemporalValue(value: any, meta: TemporalValue) {
    // Temporal values are immutable, so map mode doesn't need a copy.
    return parseValue(value, meta);
  }

  protected visitDurationValue(value: any, meta: DurationValue) {
    return parseValue(value, meta);
  }

  protected visitEnumValue(value: any, meta: EnumValue) {
    return parseValue(value, meta);
  }

  protected visitPrimitiveValue(value: any, meta: PrimitiveValue) {
    return parseValue(value, meta);
  }

  protected visitFileValue(value: any, meta: FileValue) {
    return parseValue(value, meta);
  }

  protected visitBinaryValue(value: any, meta: BinaryValue) {
    return parseValue(value, meta);
  }

  protected visitUnknownValue(value: any, meta: UnknownValue) {
    return value;
  }

  constructor(private mode: "map" | "convert") {
    super();
  }
}

/**
 * Transforms a given object with data properties into a valid implementation of TModel.
 * This function mutates its input and all descendent properties of its input - it does not map to a new object.
 * @param value The object with data properties that should be converted to a TModel
 * @param metadata The metadata describing the TModel that is desired
 */
export function convertToModel<
  TModel extends Model<TMeta>,
  TMeta extends ClassType = TModel["$metadata"],
>(object: { [k: string]: any }, metadata: TMeta): TModel;
/**
 * Transforms a raw value into a valid implementation of a model value.
 * This function mutates its input and all descendent properties of its input - it does not map to a new object.
 * @param value The value that should be converted
 * @param metadata The metadata describing the value
 */
export function convertToModel(value: any, metadata: Value): any;
export function convertToModel(value: any, metadata: Value | ClassType): any {
  if ("props" in metadata) {
    return new ModelConversionVisitor("convert").visitObject(value, metadata);
  } else {
    return new ModelConversionVisitor("convert").visitValue(value, metadata);
  }
}
export { convertToModel as convertValueToModel };

/**
 * Maps the given object with data properties into a valid implementation of TModel.
 * This function returns a new copy of its input and all descendent properties of its input - it does not mutate its input.
 * @param object The object with data properties that should be mapped to a TModel
 * @param metadata The metadata describing the TModel that is desired
 */
export function mapToModel<
  TModel extends Model<TMeta>,
  TMeta extends ClassType = TModel["$metadata"],
>(object: { [k: string]: any }, metadata: TMeta): TModel;
/**
 * Maps a raw value into a valid implementation of a model value.
 * This function returns a new copy of its input and all descendent properties of its input - it does not mutate its input.
 * @param value The value that should be converted
 * @param metadata The metadata describing the value
 */
export function mapToModel(value: any, metadata: Value): any;
export function mapToModel(value: any, metadata: Value | ClassType): any {
  if ("props" in metadata) {
    return new ModelConversionVisitor("map").visitObject(value, metadata);
  } else {
    return new ModelConversionVisitor("map").visitValue(value, metadata);
  }
}
export { mapToModel as mapValueToModel };

/** Visitor that maps a model to a DTO.
 * A DTO in this case is a POJO that is suitable for JSON stringification
 * for purposes of transport via an HTTP API.
 */
class MapToDtoVisitor extends Visitor<
  null | undefined | string | number | boolean,
  null | undefined | string[] | number[] | boolean[] | object[],
  null | undefined | object
> {
  private depth: number = 0;

  public visitObject(value: any, meta: ClassType): object | null | undefined {
    // If we've exceeded max depth, return undefined to prevent the
    // creation of an entry in the parent object for this object.
    if (this.depth > this.maxObjectDepth) return undefined;
    this.depth++;

    if (value == null) return null;
    const output: any = {};

    if ("derivedTypes" in meta || "baseTypes" in meta) {
      meta =
        value.$metadata ||
        // Fall back to checking the object's $type, in case its getting double-mapped.
        ("derivedTypes" in meta &&
          meta.derivedTypes?.find((t) => t.name == value.$type)) ||
        meta;
      output.$type = meta.name;
    }

    const props = meta.props;
    for (const propName in props) {
      const propMeta = props[propName];

      if (propMeta.dontSerialize) continue;

      if (propName in value) {
        const newValue = this.visitValue(value[propName], propMeta);
        if (newValue !== undefined) {
          // Only store values that aren't undefined.
          // We don't support any properties with undefined as their value - we shouldn't define these in the first place.
          output[propName] = newValue;
        }
      }

      // This prop is a foreign key, and it has no value.
      // Lets check and see if the corresponding referenceNavigation prop has an object in it.
      // If it does, try and use that object's primary key as the value of our FK.
      if (
        output[propName] == null &&
        propMeta.role == "foreignKey" &&
        propMeta.navigationProp
      ) {
        const objectValue = value[propMeta.navigationProp.name];
        if (objectValue) {
          const objectValuePkValue =
            objectValue[propMeta.navigationProp.typeDef.keyProp.name];
          if (objectValuePkValue != null) {
            output[propName] = objectValuePkValue;
          }
        }
      }
    }

    this.depth--;

    return output;
  }

  protected visitCollection(value: any[] | null, meta: CollectionValue) {
    if (this.depth > this.maxObjectDepth) {
      // If we've exceeded max depth, return undefined to prevent the
      // creation of an entry in the parent object for this collection.
      return undefined;
    }

    if (value == null) return null;
    const parsed = parseValue(value, meta);

    const ret = [];
    for (let i = 0; i < parsed.length; i++) {
      ret[i] = this.visitValue(parsed[i], meta.itemType);
    }
    return ret as any[];
  }

  protected visitDateValue(value: any, meta: DateValue) {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;

    // We must exclude timezone (XXX) for DateTime, but keep it for DateTimeOffset.
    // This is needed to keep a timezone-agnostic DateTime from being translated
    // into a different timezone when we serialize it.
    if (meta.noOffset) {
      const serializeAs = meta.serializeAs || meta.dateKind;

      if (serializeAs == "date") {
        // System.Text.Json cannot deserialize into a System.DateOnly if the string contains a time part.
        return lightFormat(parsed, "yyyy-MM-dd");
      }

      if (serializeAs == "time") {
        // System.Text.Json cannot deserialize into a System.TimeOnly if the string contains a date part.
        return lightFormat(parsed, "HH:mm:ss.SSS");
      }

      return lightFormat(parsed, "yyyy-MM-dd'T'HH:mm:ss.SSS");
    } else {
      if (meta.utc || defaultTimeZone) {
        return formatInTimeZone(
          parsed,
          meta.utc ? "UTC" : defaultTimeZone!,
          "yyyy-MM-dd'T'HH:mm:ss.SSSXXX",
        );
      }

      return format(parsed, "yyyy-MM-dd'T'HH:mm:ss.SSSXXX");
    }
  }

  protected visitTemporalValue(value: any, meta: TemporalValue) {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;
    return temporalToJSON(
      parsed,
      meta.type == "instant" && meta.utc ? "UTC" : defaultTimeZone,
    );
  }

  protected visitDurationValue(value: any, meta: DurationValue) {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;
    return durationToJSON(parsed);
  }

  protected visitFileValue(value: any, meta: FileValue): undefined {
    throw new Error("Files cannot be serialized to JSON.");
  }

  protected visitBinaryValue(value: any, meta: BinaryValue) {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;

    if (typeof parsed == "string") {
      // Assume strings in the position of a binary are base64.
      return parsed;
    }

    if (parsed instanceof Uint8Array) {
      return btoa(String.fromCharCode(...value));
    }

    throw new Error("Unexpected data type in binary property");
  }

  protected visitPrimitiveValue(value: any, meta: PrimitiveValue) {
    return parseValue(value, meta);
  }

  protected visitEnumValue(value: any, meta: EnumValue) {
    return parseValue(value, meta);
  }

  protected visitUnknownValue(value: any, meta: UnknownValue) {
    return value;
  }

  /**
   * Create a new DTO mapper, allowing recursive mapping up to the specified depth.
   * @param maxObjectDepth The maximum depth to serialize objects and collections at.
   * Any property with `propMeta.dontSerialize == true` will always be ignored, regardless of depth.
   */
  constructor(private maxObjectDepth: number = 1e9) {
    // Default depth used to be 3, but this was arbitrarily limiting and would break app functionality
    // in a very mysterious way for deep hierarchies of external types.
    // An arbitrary depth limit at all is just masking application bugs caused by
    // developers creating circular dependencies in their external types.
    // Its better to let this stack overflow to make the issue apparent than it is to silently truncate
    // object graphs at arbitrary depths.
    super();
  }
}

/**
 * Maps the given object to a POJO suitable for JSON serialization.
 * Will not serialize child objects or collections whose metadata includes `dontSerialize`.
 * @param object The object to map.
 */
export function mapToDto<T extends Model<ClassType>>(
  object: T | null | undefined,
): null | undefined | ReturnType<MapToDtoVisitor["visitObject"]>;
/**
 * Maps the given value to a representation suitable for JSON serialization.
 * Will not serialize child objects or collections whose metadata includes `dontSerialize`.
 * @param value The value to map.
 * @param metadata The metadata that describes the value.
 */
export function mapToDto(
  value: any,
  metadata: Value,
): null | ReturnType<MapToDtoVisitor["visitValue"]>;
export function mapToDto(value: any, metadata?: Value | ClassType): any {
  if (value == null) {
    // Values (non-objects) (which require metadata) should return the original value - either null or undefined.
    // I'm not sure how strictly necessary this is, but I didn't want to break the tests with this refactor.
    if (metadata) return value;
    // Objects always return null.
    return null;
  }

  if (metadata === undefined) {
    if ("$metadata" in value) {
      metadata = value.$metadata;
    }
  }

  if (!metadata) {
    throw "mapToDto requires metadata.";
  }

  if ("props" in metadata) {
    return new MapToDtoVisitor().visitObject(value, metadata);
  } else {
    return new MapToDtoVisitor().visitValue(value, metadata);
  }
}

export { mapToDto as mapValueToDto };

/**
 * Maps the given object to a POJO suitable for JSON serialization.
 * Will not serialize child objects or collections whose metadata includes `dontSerialize`.
 * @param object The object to map.
 * @param props A whitelisted set of props to include from the mapped object.
 * Unspecified props will be ignored. If null or undefined, all props will be included.
 */
export function mapToDtoFiltered<T extends Model<ClassType>>(
  object: T | null | undefined,
  props?: PropNames<T["$metadata"]>[] | null,
): object | null {
  const dto = mapToDto(object) as any;

  if (props && dto) {
    const filteredDto: any = {
      $type: dto.$type,
    };
    for (const field of props) {
      if (field in dto) {
        filteredDto[field] = dto[field];
      }
    }
    return filteredDto;
  }

  return dto;
}

const defaultPatterns: Record<DateKind, string> = {
  date: "M/d/yyyy",
  time: "h:mm:ss aa",
  datetime: "M/d/yyyy h:mm:ss aa",
};

/** Options for `Intl.DateTimeFormat`, and the locale to format for. */
export type IntlDisplayFormat = Intl.DateTimeFormatOptions & {
  /** The locale or locales to format for, as `Intl.DateTimeFormat` takes them. Defaults to the runtime's locale. */
  locale?: string | string[];
};

const intlFormatters = new Map<string, Intl.DateTimeFormat>();

function formatIntl(
  value: Date | AnyTemporal,
  { locale, ...options }: IntlDisplayFormat,
  defaultTimeZone: string | null,
) {
  if (defaultTimeZone && !options.timeZone) {
    options = { ...options, timeZone: defaultTimeZone };
  }
  if (isTemporal(value)) {
    // A polyfill's Temporal objects only work with its own toLocaleString, not the native Intl.DateTimeFormat.
    return value.toLocaleString(locale, options);
  }
  // Creating a formatter is slow, and tables format many values with the same options.
  const key = JSON.stringify([locale, options]);
  let formatter = intlFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    intlFormatters.set(key, formatter);
  }
  return formatter.format(value as any);
}

let durationFormatter: any;
let zeroDurationFormatter: any;

function formatDuration(value: TemporalDuration) {
  const v = value as any;
  const DurationFormat = (Intl as any).DurationFormat;
  if (!DurationFormat) return durationToJSON(value);

  if (v.sign === 0) {
    // Intl.DurationFormat shows a zero duration as an empty string.
    zeroDurationFormatter ??= new DurationFormat(undefined, {
      style: "short",
      secondsDisplay: "always",
    });
    return zeroDurationFormatter.format(v) as string;
  }

  durationFormatter ??= new DurationFormat(undefined, { style: "short" });
  let balanced = v;
  try {
    balanced = v.round({ largestUnit: "day" });
  } catch {
    // Durations with years, months or weeks can't be balanced without a reference date.
  }
  return durationFormatter.format(balanced) as string;
}

export interface DisplayOptions {
  /** Date format options. One of:
   * - A UTS#35 date format string (https://date-fns.org/docs/format)
   * - An object with options for https://date-fns.org/docs/format or https://github.com/marnusw/date-fns-tz#format, including a string `format` for the format itself. If a `timeZone` option is provided per https://github.com/marnusw/date-fns-tz#format, the date being formatted will be converted to that timezone.
   * - An object with options for https://date-fns.org/docs/formatDistanceToNow or https://date-fns.org/docs/formatDistanceToNowStrict
   * - An object with options for [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#options), such as `{ dateStyle: "medium" }`, and an optional `locale`. */
  format?:
    | string
    | IntlDisplayFormat
    | ({
        /** A UTS#35 date format string (https://date-fns.org/docs/format) */
        format: string;
      } & Parameters<typeof format>[2])
    | {
        /** Format date with https://date-fns.org/docs/formatDistanceToNow */
        distance: true;
        strict?: false;
        /** Append/prepend `'in'` or `'ago'` if date is after/before now. Default `true`. */
        addSuffix?: boolean;
        /** Include detail smaller than one minute. Default `false`. */
        includeSeconds?: boolean;
      }
    | {
        /** Format date with https://date-fns.org/docs/formatDistanceToNowStrict */
        distance: true;
        /** Omit approximations like "about" and "almost". */
        strict: true;
        /** Append/prepend `'in'` or `'ago'` if date is after/before now. Default `true`. */
        addSuffix?: boolean;
        /** Always use this unit instead of picking one from the distance. */
        unit?: FormatDistanceStrictOptions["unit"];
        /** Rounding method for the chosen unit. Default `'round'`. */
        roundingMethod?: FormatDistanceStrictOptions["roundingMethod"];
      };

  collection?: {
    /** The maximum number of items to display individually.
     * When there are more than this number of items, the count of items will be displayed instead.
     * Default `5`.
     * */
    enumeratedItemsMax?: number;

    /** The separator to place between enumerated items. Default `', '` */
    enumeratedItemsSeparator?: string;
  };
}

let defaultTimeZone: string | null = null;
/** Set the timezone that will be used to display dates
 * via the `modelDisplay`/`propDisplay`/`valueDisplay` functions
 * if no other timezone is provided as a parameter,
 * and for c-datetime-picker in coalesce-vue-vuetify.
 * @param tzName An IANA tzdb timezone name, or null to clear this setting.
 */
export function setDefaultTimeZone(tzName: string | null) {
  defaultTimeZone = tzName;
}
/** Returns the current default timezone as provided to `setDefaultTimeZone`. */
export function getDefaultTimeZone() {
  return defaultTimeZone;
}

/** Visitor that maps its input to a string representation of its value, suitable for display. */
class DisplayVisitor extends Visitor<
  string | null,
  string | null,
  string | null
> {
  constructor(private options?: DisplayOptions) {
    super();
  }

  public visitObject(value: any, meta: ClassType): string | null {
    if (value == null) return value;

    if ("displayProp" in meta && meta.displayProp) {
      return this.visitValue(value[meta.displayProp.name], meta.displayProp);
    } else {
      // https://stackoverflow.com/a/46908358 - stringify only first-level properties.
      // With a tweak to also not serialize the $metadata prop.
      try {
        return JSON.stringify(value, (k, v) =>
          k === "$metadata" ? undefined : k ? "" + v : v,
        );
      } catch {
        return value.toLocaleString();
      }
    }
  }

  protected visitCollection(
    value: any[] | null,
    meta: CollectionValue | ModelCollectionNavigationProperty,
  ): string | null {
    if (value == null) return null;
    value = parseValue(value, meta);

    // Is this what we want? I think so - its the cleanest option.
    // Perhaps an prop that controls this would be best.
    if (value.length == 0) return "";

    const { enumeratedItemsMax = 5, enumeratedItemsSeparator = ", " } =
      this.options?.collection ?? {};

    if (value.length <= enumeratedItemsMax) {
      let itemMeta = meta.itemType;
      if ("manyToMany" in meta) {
        itemMeta = meta.manyToMany!.farNavigationProp;
        value = value.map(
          (i) => i[meta.manyToMany!.farNavigationProp.name as any],
        );
      }

      return value
        .map<string>(
          (childItem) => this.visitValue(childItem, itemMeta) || "???", // TODO: what should this be for un-displayable members of a collection?
        )
        .join(enumeratedItemsSeparator);
    }

    return (
      value.length.toLocaleString() + " item" + (value.length == 1 ? "" : "s")
    ); // TODO: i18n
  }

  protected visitEnumValue(value: any, meta: EnumValue): string | null {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;

    const enumData = meta.typeDef.valueLookup[value];

    // If we can't find the enum value exactly,
    // just show the numeric value.
    // TODO: support flags enums (see metadata.ts@EnumType)
    if (!enumData) return parsed.toLocaleString();

    return enumData.displayName;
  }

  protected visitDateValue(value: any, meta: DateValue): string | null {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;

    return this.formatDate(
      parsed,
      meta.dateKind,
      meta.noOffset ? null : defaultTimeZone,
    );
  }

  protected visitDurationValue(value: any, meta: DurationValue): string | null {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;
    return formatDuration(parsed);
  }

  protected visitTemporalValue(value: any, meta: TemporalValue): string | null {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;

    // Instants and Dates are both shown in the default time zone.
    return this.formatDate(
      parsed,
      getDateKind(meta),
      meta.type == "instant" ? defaultTimeZone : null,
    );
  }

  /**
   * Formats a date with the `format` option, or with the default pattern for its date kind.
   * @param timeZone The time zone to show the date in when the options don't give one.
   */
  private formatDate(
    value: Date | AnyTemporal,
    dateKind: DateKind,
    timeZone: string | null,
  ) {
    const formatOption = this.options?.format;

    if (typeof formatOption == "object" && "distance" in formatOption) {
      const date = isTemporal(value) ? temporalToDate(value) : value;
      // Default addSuffix to true - most likely, it is desired.
      const addSuffix = formatOption.addSuffix ?? true;
      if (formatOption.strict) {
        const { unit, roundingMethod } = formatOption;
        return formatDistanceToNowStrict(date, {
          addSuffix,
          unit,
          roundingMethod,
        });
      }
      const { includeSeconds = false } = formatOption;
      return formatDistanceToNow(date, { addSuffix, includeSeconds });
    }

    if (typeof formatOption == "object" && !("format" in formatOption)) {
      return formatIntl(value, formatOption, timeZone);
    }

    const pattern =
      (typeof formatOption == "string" ? formatOption : formatOption?.format) ??
      defaultPatterns[dateKind];
    let options: Parameters<typeof format>[2] =
      typeof formatOption == "object" ? formatOption : undefined;

    const temporalType = getTemporalType(value);
    if (temporalType && temporalType != "instant") {
      // date-fns-tz copies dates into plain local Dates, which would shift times in a DST gap.
      const wallClock = plainToWallClockDate(value as AnyTemporal);
      return formatOption
        ? formatWithoutTimeZone(wallClock, pattern, options)
        : lightFormat(wallClock, pattern);
    }

    const date = isTemporal(value) ? temporalToDate(value) : value;
    if (!formatOption && !timeZone) {
      return lightFormat(date, pattern);
    }

    if (timeZone && !options?.timeZone) {
      options = { ...options, timeZone };
    }

    if (options?.timeZone) {
      return formatInTimeZone(date, options.timeZone, pattern, options);
    }
    return format(date, pattern, options);
  }

  protected visitFileValue(value: any, meta: FileValue): string | null {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;

    if (parsed instanceof File) {
      return parsed.name;
    }

    if (parsed instanceof Blob) {
      return `${parsed.type}, ${parsed.size} bytes`;
    }

    return null;
  }

  protected visitBinaryValue(value: any, meta: BinaryValue): string | null {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;

    if (typeof parsed == "string") {
      let padding = 0;
      while (parsed[parsed.length - 1 - padding] == "=") padding++;
      const bytes = 3 * (parsed.length / 4) - padding;
      return `${bytes.toLocaleString()} bytes`;
    }

    return `${parsed.byteLength.toLocaleString()} bytes`;
  }

  protected visitPrimitiveValue(
    value: any,
    meta: PrimitiveValue,
  ): string | null {
    const parsed = parseValue(value, meta);
    if (parsed == null) return null;
    if (typeof parsed == "number") {
      // Don't locale-string numbers - it puts in thousands separators.
      // This may seem like a neat idea, until you start displaying things
      // like PKs, FKs, or numbers like order numbers, invoice numbers.
      // That is to say, numbers without any useful meaning to their magnitude.
      return parsed.toString();
    }
    return parsed.toLocaleString();
  }

  protected visitUnknownValue(value: unknown, meta: UnknownValue) {
    if (typeof value == "string") return value;
    if (typeof value == "number") return value.toString();
    if (typeof value == "object" && value) return value.toString();
    return null;
  }
}

/** Singleton instance of `GetDisplayVisitor` to be used when no options are provided. */
const defaultDisplayVisitor = new DisplayVisitor();

/**
 * Given a model instance, return a string representation of the instance suitable for display.
 * @param item The model instance to return a string representation of
 */
export function modelDisplay<T extends Model<TMeta>, TMeta extends ClassType>(
  item: T,
  options?: DisplayOptions,
): string | null {
  const modelMeta = item.$metadata;
  if (!modelMeta) {
    throw `Object has no $metadata property`;
  }

  return (
    options ? new DisplayVisitor(options) : defaultDisplayVisitor
  ).visitObject(item, modelMeta);
}

/**
 * Given a model instance and a descriptor of a property on the instance,
 * return a string representation of the property suitable for display.
 * @param item An instance of the model that holds the property to be displayed
 * @param prop The property to be displayed - either the name of a property or a property metadata object.
 */
export function propDisplay<T extends Model<TMeta>, TMeta extends ClassType>(
  item: T,
  prop: Property | PropNames<TMeta>,
  options?: DisplayOptions | null,
) {
  const propMeta = resolvePropMeta(item.$metadata, prop);

  const value = (item as Indexable<T>)[propMeta.name];
  return (
    options ? new DisplayVisitor(options) : defaultDisplayVisitor
  ).visitValue(value, propMeta);
}

/**
 * Given a value and metadata which describes that value,
 * return a string representation of the value suitable for display.
 * @param value Any value which is valid for the metadata provided.
 * @param metadata The metadata which describes the value given.
 */
export function valueDisplay(
  value: any,
  metadata: Value,
  options?: DisplayOptions | null,
) {
  return (
    options ? new DisplayVisitor(options) : defaultDisplayVisitor
  ).visitValue(value, metadata);
}

const coalescePendingQuery = Symbol();

export interface BindToQueryStringOptions<TValue> {
  /** The key in the query string that holds the bound value. */
  queryKey?: string;
  /** Convert the query string value to the model value. */
  parse?: (v: string) => TValue;
  /** Convert the bound value to a string representation to store in the query string. */
  stringify?: (v: NonNullable<TValue>) => string | null | undefined;
  /** Controls whether changes are pushed as new history state entries, or replace the current history entry. */
  mode?: "push" | "replace";
}

/**
 * Binds a value on an object, or the value of a ref, to the query string.
 * `parse`/`stringify` are auto-configured for Models, Data Sources, and caller args.
 *
 * For Composition API, use {@link useBindToQueryString} instead.
 *
 * @example
 * // Component data property:
 * bindToQueryString(this, this, 'activeTab');
 * // List parameters:
 * bindToQueryString(this, list, '$page');
 * bindToQueryString(this, list, '$search');
 * bindToQueryString(this, list.$params, 'pageSize');
 * // Data source parameters:
 * bindToQueryString(this, dataSource, 'myParameter');
 * // Caller args:
 * bindToQueryString(this, vm.myCaller.args, 'startDate');
 * bindToQueryString(this, vm.myCaller.args, 'searchCriteria');
 * // Plain ref:
 * bindToQueryString(this, activeTab, 'tab');
 * // Ref with custom options:
 * bindToQueryString(this, enumTab, { queryKey: 'tab', parse: ..., stringify: ... });
 */
export function bindToQueryString<
  T = any,
  TKey extends keyof T & string = keyof T & string,
>(
  vue: VueInstance,
  obj: T,
  key: TKey,
  options?: BindToQueryStringOptions<T[TKey]>,
): void;

export function bindToQueryString<TValue>(
  vue: VueInstance,
  ref: { value: TValue },
  /** The key on the query to bind to. Shorthand for specifying via options object */
  queryKey: Exclude<string, "value">,
): void;

export function bindToQueryString<TValue>(
  vue: VueInstance,
  ref: { value: TValue },
  options: BindToQueryStringOptions<TValue> & { queryKey: string },
): void;

export function bindToQueryString<T, TKey extends keyof T & string>(
  vue: VueInstance,
  obj: T,
  key: TKey,
  {
    queryKey,
    mode = "replace",
    parse,
    stringify,
  }: BindToQueryStringOptions<T[TKey]> = {},
): void {
  if (isRef(obj)) {
    if (typeof key == "string" && key !== "value") {
      return bindToQueryString(vue, obj, "value", { queryKey: key });
    }
    if (typeof key == "object") {
      // Handle the overload that accepts a ref directly
      return bindToQueryString(vue, obj, "value", key);
    }
  }

  // Auto-detection logic
  if (
    queryKey === undefined &&
    parse === undefined &&
    typeof obj === "object" &&
    obj != null
  ) {
    const defaultValue = (obj as any)[key];

    // Auto-detect ListParameters and parse numeric fields
    if (
      "page" in obj &&
      "pageSize" in obj &&
      typeof defaultValue === "number"
    ) {
      parse = parseInt as any;
    }
    // Auto-detect ListViewModel $ properties - drop $ from query key and parse numbers
    else if (key.startsWith("$") && key in obj) {
      queryKey = key.substring(1) as any; // Remove $ prefix
      // Check if it's a numeric property by looking at the default value
      if (typeof defaultValue === "number") {
        parse = parseInt as any;
      }
    }
  }

  queryKey ??= key;

  const vuePublic = getPublicInstance(vue);
  const vueInternal = getInternalInstance(vue);

  let paused = false;

  onDeactivated(() => {
    paused = true;
  }, vueInternal);

  onActivated(() => {
    paused = false;
    updateObject(vuePublic.$route?.query[queryKey]);
  }, vueInternal);

  const defaultValue = obj[key];
  const metadata = (obj as any)?.$metadata;

  // When the value changes, persist it to the query.
  vuePublic.$watch(
    () => obj[key],
    (v) => {
      if (paused) {
        return;
      }
      if (!vuePublic.$router || !vuePublic.$route) {
        throw new Error(
          "Could not find $router or $route on the component instance. Is vue-router installed?",
        );
      }

      function toString(v: any) {
        if (typeof v === "object" && v && !(v instanceof Date)) {
          return JSON.stringify(v, (key, value) => {
            if (value == null) return undefined;
            return value;
          });
        }
        return v?.toString();
      }
      let queryValue: string | undefined;

      if (v == null || v === "") {
        queryValue = undefined;
      } else if (stringify) {
        queryValue = stringify(v) ?? undefined;
      } else if (metadata?.params?.[key]) {
        queryValue = toString(mapToDto(v, metadata.params[key]));
      } else if (metadata?.props?.[key]) {
        queryValue = toString(mapToDto(v, metadata.props[key]));
      } else {
        queryValue = String(v);
      }

      const newQuery = {
        ...//@ts-expect-error we don't have $router types here
        (vue.$router[coalescePendingQuery] || vue.$route.query),
        [queryKey]: queryValue,
      };

      // Fix https://github.com/IntelliTect/Coalesce/issues/310:
      // Vue router processes route changes delayed by a tick,
      // so if multiple querystring-bound values change in the same tick,
      // changes subsequent to the first will be reading a stale copy of `vue.$route.query`.
      // So, we store the pending new query value so that subsequent updates
      // during the same tick can read the previous update's desired end state,
      // rather than every update reading the beginning state.
      //@ts-expect-error we don't have $router types here
      vue.$router[coalescePendingQuery] = newQuery;
      //@ts-expect-error we don't have $router types here
      nextTick(() => delete vue.$router[coalescePendingQuery]);

      vuePublic.$router[mode]({
        query: newQuery,
      }).catch((err: any) => {});
    },
  );

  const updateObject = (v: string | null | undefined | (string | null)[]) => {
    // If an array somehow, grab the first value
    // (bindToQueryString doesn't support multiple same-named binds).
    v = Array.isArray(v) ? v[0] : v;

    // Use the default value if null or undefined
    if (v == null) {
      obj[key] = defaultValue;
    } else if (parse) {
      const parsed = parse(v);
      obj[key] =
        typeof parsed == "number" && isNaN(parsed as any)
          ? defaultValue
          : parsed;
    } else if (metadata?.params?.[key]) {
      obj[key] = mapToModel(v, metadata.params[key]);
    } else if (metadata?.props?.[key]) {
      obj[key] = mapToModel(v, metadata.props[key]);
    } else {
      (obj as any)[key] = v;
    }
  };

  // When the query changes, grab the new value.
  vuePublic.$watch(
    () => vuePublic.$route?.query[queryKey],
    async (v) => {
      // In Vue3/VueRouter4, the component doesn't start tearing down immediately
      // upon route navigation - it takes an extra tick for that to happen.

      // If we don't guard here, then this watcher will pick up the query values of the new route
      // (which are probably all undefined for the keys we're watching for),
      // and start setting those (or `defaultValue`) onto the component instance, which will then trigger
      // the other watcher above which will put those new values back into the querystring of the new route.

      await vuePublic.$nextTick();
      if (paused || vueInternal.isUnmounted) {
        return;
      }

      updateObject(v);
    },
  );

  // Fix #332: circumvent the `await nextTick` above on the initial call"
  updateObject(vuePublic.$route?.query[queryKey]);
}

/**
 * Composition API wrapper for {@link bindToQueryString}. Must be called inside `setup()`.
 *
 * @example
 * // List parameters:
 * useBindToQueryString(list, '$page');
 * useBindToQueryString(list, '$search');
 * useBindToQueryString(list.$params, 'pageSize');
 * // Data source parameters:
 * useBindToQueryString(dataSource, 'myParameter');
 * // Caller args:
 * useBindToQueryString(vm.myCaller.args, 'startDate');
 * useBindToQueryString(vm.myCaller.args, 'searchCriteria');
 * // Plain ref:
 * useBindToQueryString(activeTab, 'tab');
 * // Ref with custom options:
 * useBindToQueryString(enumTab, { queryKey: 'tab', parse: ..., stringify: ... });
 */
export function useBindToQueryString<T, TKey extends keyof T & string>(
  obj: T,
  key: TKey,
  options?: BindToQueryStringOptions<T[TKey]>,
): void;

export function useBindToQueryString<TValue>(
  ref: { value: TValue },
  /** The key on the query to bind to. Shorthand for specifying via options object */
  queryKey: Exclude<string, "value">,
): void;

export function useBindToQueryString<TValue>(
  ref: { value: TValue },
  options: BindToQueryStringOptions<TValue> & { queryKey: string },
): void;

export function useBindToQueryString<T, TKey extends keyof T & string>(
  obj: T,
  key: TKey,
  options?: BindToQueryStringOptions<T[TKey]>,
): void {
  const vue = getCurrentInstance()?.proxy;
  if (!vue)
    throw new Error(
      "useBindToQueryString can only be used inside setup(). Consider using bindToQueryString if you're not using Vue composition API.",
    );
  return bindToQueryString(vue, obj, key, options);
}

export function bindKeyToRouteOnCreate(
  vue: VueInstance,
  model: Model<ModelType>,
  routeParamName: string = "id",
  keepQuery: boolean = false,
  routeName?: ComponentPublicInstance["$route"]["name"],
) {
  const publicVue = getPublicInstance(vue);

  if (!publicVue.$router || !publicVue.$route) {
    throw new Error(
      "Could not find $router or $route on the component instance. Is vue-router installed?",
    );
  }

  routeName = routeName ?? publicVue.$route.name;
  publicVue.$watch(
    () => (model as any)[model.$metadata.keyProp.name],
    (pk: any, o: any) => {
      if (!routeName) {
        throw Error("Cannot use bindKeyToRouteOnCreate with unnamed routes.");
      }
      if (pk && !o) {
        const { href } = publicVue.$router!.resolve({
          name: routeName ?? publicVue.$route!.name,
          query: keepQuery ? publicVue.$route!.query : {},
          params: {
            ...publicVue.$route!.params,
            [routeParamName]: pk,
          },
        });
        // Manually replace state with the HTML5 history API
        // so that vue-router doesn't notice the route change
        // and therefore won't trigger any route transitions
        // or router-view component reconstitutions.
        window.history.replaceState(history.state, "", href);
      }
    },
  );
}

export function useBindKeyToRouteOnCreate(
  model: Model<ModelType>,
  routeParamName: string = "id",
  keepQuery: boolean = false,
  routeName?: ComponentPublicInstance["$route"]["name"],
) {
  const vue = getCurrentInstance();
  if (!vue)
    throw new Error(
      "useBindToQueryString can only be used inside setup(). Consider using bindToQueryString if you're not using Vue composition API.",
    );
  return bindKeyToRouteOnCreate(
    vue,
    model,
    routeParamName,
    keepQuery,
    routeName,
  );
}

export function reactiveDataSource<T extends DataSource>(source: T) {
  // Simple wrapper function around `reactive`. This exists because:
  // - None of the generated code imports directly from `vue`. Adding such
  //   an import for this one-off case feels weird, and also requires a lot
  //   of extra project config to get the tests to import from the right place.
  // - We don't want to just re-export `reactive` under its own name because then
  //   IDEs will get confused about where to import `reactive` from.
  return reactive(source) as T;
}
