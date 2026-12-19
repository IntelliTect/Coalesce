using IntelliTect.Coalesce.DataAnnotations;
using IntelliTect.Coalesce.Utilities;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Text.RegularExpressions;

namespace IntelliTect.Coalesce.TypeDefinition;


public abstract class TypeViewModel : IAttributeProvider
{
    public TypeViewModel()
    {

    }

    internal TypeViewModel(ReflectionRepository? reflectionRepository) : this()
    {
        ReflectionRepository = reflectionRepository;
    }

    public ReflectionRepository? ReflectionRepository { get; internal set; }

    public abstract IAttributeProvider Assembly { get; }

    /// <summary>
    /// An object that uniquely identifies the assembly containing this type,
    /// suitable for use as a dictionary key (uses reference equality).
    /// </summary>
    internal abstract object AssemblyIdentity { get; }

    /// <summary>
    /// Gets the custom attribute metadata for this type,
    /// based on assembly-level <see cref="CoalesceMetadataAttribute"/> declarations.
    /// </summary>
    public IEnumerable<CustomMetadataItem> GetCustomMetadata()
        => ReflectionRepository?.CustomMetadata.GetCustomMetadata(this, this) ?? [];

    public abstract string Name { get; }

    /// <summary>
    /// Returns the name of the type to be used by the client.
    /// </summary>
    public string ClientTypeName => IsNullableValueType
        ? NullableValueUnderlyingType.ClientTypeName
        : this.GetAttributeValue<CoalesceAttribute>(a => a.ClientTypeName) ?? Name;

    public abstract string FullyQualifiedName { get; }

    public abstract string VerboseFullyQualifiedName { get; }

    public abstract string FullNamespace { get; }

    public abstract bool IsGeneric { get; }

    /// <summary>
    /// True if this is a generic type that has been fully closed with concrete type arguments
    /// (e.g. <c>List&lt;int&gt;</c>), as opposed to an open generic type definition
    /// (e.g. <c>List&lt;&gt;</c>) or a non-generic type.
    /// </summary>
    public virtual bool IsConstructedGenericType => false;

    public abstract bool IsAbstract { get; }

    /// <summary>
    /// True if the type is <see cref="IEnumerable"/> and behaves like a collection.
    /// Does not necessarily mean the type is an <see cref="ICollection"/> or <see cref="ICollection{T}"/>.
    /// <para>
    /// Excludes <see cref="string"/> and <see cref="T:byte[]"/>
    /// </para>
    /// </summary>
    public bool IsCollection => IsA(typeof(IEnumerable<>)) && !IsString && !IsByteArray &&
        // NodaTime's DateInterval is an IEnumerable<LocalDate>, but is written to JSON as an object.
        FullNamespace != "NodaTime";

    public bool IsDictionary => IsA(typeof(IDictionary<,>));

    public abstract bool IsArray { get; }

    /// <summary>
    /// Returns true if the type can be assigned `null`. Does NOT factor in C# 8 non-nullable reference types.
    /// </summary>
    public abstract bool IsReferenceOrNullableValue { get; }

    /// <summary>
    /// Returns true if the type is a reference type (i.e. not a value type).
    /// </summary>
    public abstract bool IsReferenceType { get; }

    public bool IsNullableValueType => !IsReferenceType && IsA(typeof(Nullable<>)) && FirstTypeArgument is not null;

    public abstract bool IsClass { get; }

    public abstract bool IsInterface { get; }

    /// <summary>
    /// Returns true if this TypeViewModel represents void.
    /// </summary>
    public abstract bool IsVoid { get; }

    public abstract IReadOnlyList<EnumMember> EnumValues { get; }

    public abstract bool IsEnum { get; }

    /// <summary>
    /// Returns true if this enum type is annotated with JsonConverter(typeof(JsonStringEnumConverter))
    /// and should be serialized as strings instead of numeric values.
    /// </summary>
    public bool IsStringEnum => IsEnum &&
        this.HasAttribute<System.Text.Json.Serialization.JsonConverterAttribute>() &&
        this.GetAttributeValue<System.Text.Json.Serialization.JsonConverterAttribute>(a => a.ConverterType)?.FullyQualifiedName == "System.Text.Json.Serialization.JsonStringEnumConverter";

    public abstract TypeViewModel? FirstTypeArgument { get; }

    public abstract TypeViewModel? ArrayType { get; }

    public abstract bool IsA(Type type);

    /// <summary>
    /// <para>
    /// Get the generic parameters used to satisfy the inheritance relationship with the given type.
    /// </para>
    /// <para>
    /// If the type is implemented more than once on the type (i.e. an interface), the usage placed on the most specific type in the hierarchy will be returned.
    /// </para>
    /// </summary>
    public abstract TypeViewModel[]? GenericArgumentsFor(Type type);

    public abstract TypeViewModel? BaseType { get; }

    public bool IsA<T>() => IsA(typeof(T));

    /// <summary>
    /// Returns true if this type is the same as, or is derived from, <paramref name="other"/>,
    /// by walking the base type chain.
    /// </summary>
    public bool IsA(TypeViewModel other)
    {
        var current = (TypeViewModel?)this;
        while (current is not null)
        {
            if (current.Equals(other)) return true;
            current = current.BaseType;
        }
        return false;
    }

    /// <summary>
    /// For open generic types with exactly one type parameter that has a single class constraint,
    /// returns the <see cref="TypeViewModel"/> representing that class constraint.
    /// Returns <see langword="null"/> for all other types.
    /// </summary>
    public virtual TypeViewModel? OpenGenericSingleClassConstraint => null;

    /// <summary>
    /// For open generic types with exactly one type parameter, returns a new closed
    /// <see cref="TypeViewModel"/> with that parameter bound to <paramref name="typeArg"/>.
    /// Returns <see langword="null"/> if the type is not a single-parameter open generic, or
    /// if <paramref name="typeArg"/> is incompatible with the implementation.
    /// </summary>
    public virtual TypeViewModel? CloseWithTypeArgument(TypeViewModel typeArg) => null;

    /// <summary>
    /// Convenient accessor for the represented System.Type when in reflection-based contexts.
    /// </summary>
    public virtual Type TypeInfo => throw new InvalidOperationException("TypeInfo not available in the current context");

    /// <summary>
    /// Returns a human-readable string that represents the name of this type to the client.
    /// </summary>
    public string DisplayName => ClientTypeName.ToProperCase();

    /// <summary>
    /// Get a value indicating what kind of type this <see cref="TypeViewModel"/> will be represented by on the client.
    /// </summary>
    public TypeDiscriminator TsTypeKind =>
        IsString ? TypeDiscriminator.String :
        IsGuid ? TypeDiscriminator.String :
        IsUri ? TypeDiscriminator.String :
        IsByteArray ? TypeDiscriminator.Binary :
        IsNumber ? TypeDiscriminator.Number :
        IsBool ? TypeDiscriminator.Boolean :
        IsDateOrTime ? TypeDiscriminator.Date :
        IsEnum ? TypeDiscriminator.Enum :
        IsVoid ? TypeDiscriminator.Void :
        IsFile ? TypeDiscriminator.File :
        IsDictionary ? TypeDiscriminator.Unknown : // No support for dictionaries on the frontend.
        IsCollection ? TypeDiscriminator.Collection :
        ClassViewModel != null
            ? (ClassViewModel.IsDbMappedType ? TypeDiscriminator.Model : TypeDiscriminator.Object)
            : TypeDiscriminator.Unknown;

    public string CsDefaultValue
    {
        get
        {
            if (IsString) { return "\"\""; }
            if (IsPOCO) { return "null"; }
            if (IsEnum) { return "0"; }
            if (IsNumber) { return "0"; }
            if (IsDateTime) { return "DateTime.MinValue"; }
            if (IsDateTimeOffset) { return "DateTimeOffset.MinValue"; }
            if (IsBool) { return "false"; }
            return $"default({FullyQualifiedName})";
        }
    }

    /// <summary>
    /// True if the type is supported by Coalesce as a key type.
    /// </summary>
    public bool IsValidKeyType => IsString || IsIntegral || IsEnum || IsGuid || IsUri || IsDateOrTime;

    public virtual bool IsInternalUse => this.HasAttribute<InternalUseAttribute>() || (PureType != this && PureType.IsInternalUse);

    protected virtual bool ShouldCreateClassViewModel => !IsPrimitive && IsPOCO;

    public bool HasClassViewModel => ClassViewModel != null;

    public abstract ClassViewModel? ClassViewModel { get; }


    /// <summary>
    /// True if this is a boolean.
    /// </summary>
    public bool IsBool => NullableValueUnderlyingType.IsA<bool>();

    public bool IsPrimitive => IsString || IsNumber || IsBool || IsEnum;

    /// <summary>
    /// True if this is a type with a date part: DateTime, DateTimeOffset, DateOnly,
    /// or NodaTime's Instant, LocalDateTime or LocalDate.
    /// </summary>
    public bool IsDate => TemporalType is TypeDefinition.TemporalType.PlainDate or TypeDefinition.TemporalType.PlainDateTime or TypeDefinition.TemporalType.Instant;

    /// <summary>
    /// True if this type holds temporal data.
    /// </summary>
    public bool IsDateOrTime => IsDate || TemporalType == TypeDefinition.TemporalType.PlainTime;

    /// <summary>
    /// True if the property is a string.
    /// </summary>
    public bool IsString => IsA<string>();

    public bool IsGuid => NullableValueUnderlyingType.IsA<Guid>();

    public bool IsUri => IsA<Uri>();

    /// <summary>
    /// True if the property is a DateTime or Nullable DateTime
    /// </summary>
    public bool IsDateTime => NullableValueUnderlyingType.IsA<DateTime>();

    /// <summary>
    /// True if the property is a DateTimeOffset or Nullable DateTimeOffset
    /// </summary>
    public bool IsDateTimeOffset => NullableValueUnderlyingType.IsA<DateTimeOffset>();

    /// <summary>
    /// The Temporal type that represents this type, or null if it isn't a date, time or duration type.
    /// </summary>
    public TemporalType? TemporalType =>
        NullableValueUnderlyingType.IsA<DateOnly>() ? TypeDefinition.TemporalType.PlainDate :
        NullableValueUnderlyingType.IsA<TimeOnly>() ? TypeDefinition.TemporalType.PlainTime :
        IsDateTime ? TypeDefinition.TemporalType.PlainDateTime :
        IsDateTimeOffset ? TypeDefinition.TemporalType.Instant :
        NullableValueUnderlyingType.IsA<TimeSpan>() ? TypeDefinition.TemporalType.Duration :
        NodaTimeTypeName switch
        {
            "LocalDate" => TypeDefinition.TemporalType.PlainDate,
            "LocalTime" => TypeDefinition.TemporalType.PlainTime,
            "LocalDateTime" => TypeDefinition.TemporalType.PlainDateTime,
            // OffsetDateTime and ZonedDateTime aren't supported. EF providers can't compare them,
            // and a database can't keep a ZonedDateTime's time zone.
            "Instant" => TypeDefinition.TemporalType.Instant,
            _ => null
        };

    // Matched by name so that Coalesce doesn't depend on NodaTime.
    private string? NodaTimeTypeName =>
        NullableValueUnderlyingType is { IsReferenceType: false, FullNamespace: "NodaTime" } t ? t.Name : null;

    /// <summary>
    /// True if JSON values of this type must be in UTC, as with NodaTime's Instant.
    /// </summary>
    public bool IsUtcOnly => NodaTimeTypeName == "Instant";

    public DateTypeAttribute.DateTypes? DateType => TemporalType switch
    {
        TypeDefinition.TemporalType.PlainDate => DateTypeAttribute.DateTypes.DateOnly,
        TypeDefinition.TemporalType.PlainTime => DateTypeAttribute.DateTypes.TimeOnly,
        TypeDefinition.TemporalType.PlainDateTime or TypeDefinition.TemporalType.Instant => DateTypeAttribute.DateTypes.DateTime,
        _ => null,
    };

    /// <summary>
    /// Returns true if class is a Byte[]
    /// </summary>
    public bool IsByteArray => IsArray && ArrayType!.IsA<Byte>();

    /// <summary>
    /// Returns true if the type is an <see cref="IntelliTect.Coalesce.Models.IFile"/>
    /// </summary>
    public bool IsFile => IsA(typeof(IntelliTect.Coalesce.Models.IFile));

    /// <summary>
    /// Returns true if the type is any integral type or a nullable version of such a type, except <see cref="char"/>
    /// </summary>
    public bool IsIntegral
    {
        get
        {
            var underlying = NullableValueUnderlyingType;
            return underlying.IsA<SByte>()
                || underlying.IsA<Byte>()
                || underlying.IsA<Int16>()
                || underlying.IsA<UInt16>()
                || underlying.IsA<Int32>()
                || underlying.IsA<UInt32>()
                || underlying.IsA<Int64>()
                || underlying.IsA<UInt64>();
        }
    }

    /// <summary>
    /// Returns true if the class is a number.
    /// </summary>
    public bool IsNumber
    {
        get
        {
            if (IsIntegral) return true;

            var underlying = NullableValueUnderlyingType;
            return underlying.IsA<Single>()
                || underlying.IsA<Double>()
                || underlying.IsA<Decimal>();
        }
    }

    /// <summary>
    /// If this represents a nullable type, returns the underlying type that is nullable.
    /// Otherwise, returns the current instance.
    /// </summary>
    public TypeViewModel NullableValueUnderlyingType => IsNullableValueType ? FirstTypeArgument! : this;

    /// <summary>
    /// Gets the type name without any collection or nullable around it.
    /// </summary>
    public TypeViewModel PureType
    {
        get
        {
            if (IsCollection)
            {
                if (IsArray)
                {
                    return ArrayType!;
                }

                return (
                    GenericArgumentsFor(typeof(ICollection<>))
                    ?? GenericArgumentsFor(typeof(IEnumerable<>))
                )?[0]
                ?? FirstTypeArgument!;
            }

            if (IsGeneric && IsReferenceOrNullableValue && FirstTypeArgument is not null)
            {
                return FirstTypeArgument!;
            }

            return this;
        }
    }

    /// <summary>
    /// Returns true if the type is a reference type outside the System namespace.
    /// </summary>
    public bool IsPOCO =>
        IsReferenceType &&
        !IsArray &&
        !IsCollection &&
        !FullNamespace.StartsWith("System") &&
        // NodaTime's classes, like Period, are written to JSON as strings.
        FullNamespace != "NodaTime" &&
        !IsFile;

    public string NullableTypeForDto(bool isInput, string? dtoNamespace, bool dontEmitNullable = false)
    {
        if (IsDictionary)
        {
            var args = GenericArgumentsFor(typeof(IDictionary<,>))!;
            return $"System.Collections.Generic.IDictionary<{args[0].NullableTypeForDto(isInput, dtoNamespace, true)}, {args[1].NullableTypeForDto(isInput, dtoNamespace, true)}>";
        }

        if (IsCollection)
        {
            var innerType = PureType.NullableTypeForDto(isInput, dtoNamespace, true);
            if (IsArray)
            {
                return $"{innerType}[]";
            }

            if (IsA(typeof(System.Collections.Generic.ICollection<>)))
            {
                return $"System.Collections.Generic.ICollection<{innerType}>";
            }

            if (IsA(typeof(System.Collections.Generic.IReadOnlyCollection<>)))
            {
                return $"System.Collections.Generic.IReadOnlyCollection<{innerType}>";
            }

            // ¯\_(ツ)_/¯
            return $"System.Collections.Generic.ICollection<{innerType}>";
        }

        var model = this.PureType.ClassViewModel;
        if (model != null)
        {
            if (model.IsCustomDto) return FullyQualifiedName;

            string typeName;

            if (IsReferenceOrNullableValue || IsArray || IsCollection)
                typeName = FullyQualifiedName;
            else
                typeName = Name + "?";

            var dtoName = isInput ? model.ParameterDtoTypeName : model.ResponseDtoTypeName;
            var regex = new Regex($@"({model.Name})(>|$)");
            typeName = regex.Replace(typeName, $"{dtoName}$2");
            typeName = typeName.Replace(
                model.Type.FullNamespace + ".",
                string.IsNullOrWhiteSpace(dtoNamespace) ? "" : dtoNamespace + ".");

            return typeName;
        }
        else
        {
            if (dontEmitNullable || IsReferenceOrNullableValue || IsArray)
                return FullyQualifiedName;
            else
                return FullyQualifiedName + "?";
        }
    }

    public override bool Equals(object? obj)
    {
        if (!(obj is TypeViewModel that)) return false;

        return
            this.VerboseFullyQualifiedName == that.VerboseFullyQualifiedName &&
            // Ensure we don't conflate reflection and symbol types together:
            this.GetType() == that.GetType();
    }

    public override int GetHashCode() => VerboseFullyQualifiedName.GetHashCode();

    public override string ToString() => FullyQualifiedName;

    public abstract IEnumerable<AttributeViewModel<TAttribute>> GetAttributes<TAttribute>() where TAttribute : Attribute;

    public static bool operator ==(TypeViewModel? lhs, TypeViewModel? rhs)
    {
        if (Object.ReferenceEquals(lhs, null))
        {
            return Object.ReferenceEquals(rhs, null);
        }

        return lhs.Equals(rhs);
    }

    public static bool operator !=(TypeViewModel? o1, TypeViewModel? o2)
    {
        return !(o1 == o2);
    }
}
