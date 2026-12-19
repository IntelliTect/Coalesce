using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using System.Collections;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;

namespace IntelliTect.Coalesce.AuditLogging.Internal;

/// <summary>
/// Serializes EF Core complex properties and complex collections to JSON for audit logs.
/// </summary>
internal static class ComplexMemberJson
{
    public static string? GetCurrentJson(MemberEntry member)
    {
        var meta = (IComplexProperty)member.Metadata;
        var value = member.CurrentValue;
        if (value is null) return null;

        return Write(writer => WriteClrValue(writer, meta, value));
    }

    public static string? GetOriginalJson(MemberEntry member)
    {
        switch (member)
        {
            case ComplexCollectionEntry collection:
                // EF's snapshot: copies, unaffected by edits made in place.
                var original = member.EntityEntry.OriginalValues[collection.Metadata];
                if (original is null) return null;
                return Write(writer => WriteClrCollection(writer, collection.Metadata, original));

            case ComplexPropertyEntry property:
                // No original instance exists, and OriginalValues.ToObject() loses JSON-mapped ones.
                if (property.Metadata.IsNullable && IsOriginalNull(property)) return null;
                return Write(writer => WriteOriginalObject(writer, property));

            default:
                return null;
        }
    }

    public static bool HasStoreGeneratedValues(MemberEntry member)
        => HasStoreGeneratedValues((IComplexProperty)member.Metadata);

    private static bool HasStoreGeneratedValues(IComplexProperty complex)
        // Collections are always JSON-mapped, where the database generates nothing.
        => !complex.IsCollection && (
            complex.ComplexType.GetProperties().Any(p => p.ValueGenerated != ValueGenerated.Never)
            || complex.ComplexType.GetComplexProperties().Any(HasStoreGeneratedValues));

    public static bool IsDefault(MemberEntry member)
    {
        var value = member.CurrentValue;
        if (value is null) return true;

        if (member is ComplexCollectionEntry)
        {
            return value is ICollection { Count: 0 } || (value is IEnumerable e && !e.Cast<object>().Any());
        }

        var clrType = member.Metadata.ClrType;
        return clrType.IsValueType
            && System.Nullable.GetUnderlyingType(clrType) is null
            && System.Activator.CreateInstance(clrType)!.Equals(value);
    }

    private static string Write(System.Action<Utf8JsonWriter> write)
    {
        using var stream = new MemoryStream();
        using (var writer = new Utf8JsonWriter(stream))
        {
            write(writer);
        }
        return Encoding.UTF8.GetString(stream.ToArray());
    }

    private static void WriteClrValue(Utf8JsonWriter writer, IComplexProperty meta, object? value)
    {
        if (value is null)
        {
            writer.WriteNullValue();
        }
        else if (meta.IsCollection)
        {
            WriteClrCollection(writer, meta, (IEnumerable)value);
        }
        else
        {
            WriteClrObject(writer, meta.ComplexType, value);
        }
    }

    private static void WriteClrCollection(Utf8JsonWriter writer, IComplexProperty meta, IEnumerable items)
    {
        writer.WriteStartArray();
        foreach (var item in items)
        {
            if (item is null) writer.WriteNullValue();
            else WriteClrObject(writer, meta.ComplexType, item);
        }
        writer.WriteEndArray();
    }

    private static void WriteClrObject(Utf8JsonWriter writer, IComplexType type, object instance)
    {
        writer.WriteStartObject();
        foreach (var property in GetSerializedProperties(type))
        {
            writer.WritePropertyName(property.GetJsonPropertyName() ?? property.Name);
            WriteScalar(writer, property, property.GetGetter().GetClrValue(instance));
        }
        foreach (var complex in type.GetComplexProperties())
        {
            writer.WritePropertyName(complex.GetJsonPropertyName() ?? complex.Name);
            WriteClrValue(writer, complex, complex.GetGetter().GetClrValue(instance));
        }
        writer.WriteEndObject();
    }

    private static void WriteOriginalObject(Utf8JsonWriter writer, ComplexPropertyEntry entry)
    {
        var type = entry.Metadata.ComplexType;

        writer.WriteStartObject();
        foreach (var property in GetSerializedProperties(type))
        {
            writer.WritePropertyName(property.GetJsonPropertyName() ?? property.Name);
            WriteScalar(writer, property, entry.Property(property).OriginalValue);
        }
        foreach (var complex in type.GetComplexProperties())
        {
            writer.WritePropertyName(complex.GetJsonPropertyName() ?? complex.Name);
            if (complex.IsCollection)
            {
                var original = entry.EntityEntry.OriginalValues[complex];
                if (original is null) writer.WriteNullValue();
                else WriteClrCollection(writer, complex, original);
            }
            else
            {
                var nested = entry.ComplexProperty(complex);
                if (complex.IsNullable && IsOriginalNull(nested)) writer.WriteNullValue();
                else WriteOriginalObject(writer, nested);
            }
        }
        writer.WriteEndObject();
    }

    private static bool IsOriginalNull(ComplexPropertyEntry entry)
    {
        // EF keeps the original instance of a nullable complex property only internally.
        // It is the same reference as the current instance unless it was replaced,
        // so it can tell null from non-null but its contents may have been edited.
        try
        {
#pragma warning disable EF1001 // Internal EF Core API usage.
            return entry.EntityEntry.GetInfrastructure().GetOriginalValue(entry.Metadata) is null;
#pragma warning restore EF1001 // Internal EF Core API usage.
        }
        catch (System.Exception ex) when (ex is System.InvalidOperationException or System.MissingMethodException)
        {
            return false;
        }
    }

    // Shadow properties, such as the discriminator of an optional table-split complex type, have no CLR member.
    private static System.Collections.Generic.IEnumerable<IProperty> GetSerializedProperties(IComplexType type)
        => type.GetProperties().Where(p => !p.IsShadowProperty());

    private static void WriteScalar(Utf8JsonWriter writer, IProperty property, object? value)
    {
        if (value is null)
        {
            writer.WriteNullValue();
            return;
        }

        // The same reader/writer EF uses when it writes the property into a JSON column.
        var readerWriter = property.GetJsonValueReaderWriter() ?? property.FindTypeMapping()?.JsonValueReaderWriter;
        if (readerWriter is not null)
        {
            readerWriter.ToJson(writer, value);
        }
        else
        {
            JsonSerializer.Serialize(writer, value, value.GetType());
        }
    }
}
