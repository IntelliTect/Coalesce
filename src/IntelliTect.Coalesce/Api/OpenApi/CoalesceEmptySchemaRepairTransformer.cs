using Microsoft.AspNetCore.OpenApi;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Microsoft.OpenApi;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Text.Json.Serialization.Metadata;
using System.Threading;
using System.Threading.Tasks;

namespace IntelliTect.Coalesce.Api.OpenApi;

/// <summary>
/// Workaround for https://github.com/dotnet/aspnetcore/issues/65759 and https://github.com/dotnet/aspnetcore/issues/71091:
/// recursive types reached through a polymorphic type get empty property and component schemas.
/// </summary>
internal class CoalesceEmptySchemaRepairTransformer : IOpenApiSchemaTransformer, IOpenApiDocumentTransformer
{
    private const string SchemaIdKey = "x-schema-id";
    private const string NullablePropertyKey = "x-is-nullable-property";

    private sealed record EmptyProperty(OpenApiSchema Container, string Name, string TargetId, bool IsCollection, bool AllowsNull, bool IsNullableProperty);

    private sealed class State
    {
        public List<EmptyProperty> EmptyProperties { get; } = [];

        // The first schema with structure seen for each schema ID, used to rebuild empty or missing components.
        public Dictionary<string, OpenApiSchema> Schemas { get; } = [];
    }

    private static readonly ConditionalWeakTable<OpenApiDocument, State> States = new();

    public Task TransformAsync(OpenApiSchema schema, OpenApiSchemaTransformerContext context, CancellationToken cancellationToken)
    {
        if (context.Document is not { } document) return Task.CompletedTask;

        var state = States.GetOrCreateValue(document);
        if (SchemaId(schema) is { } schemaId && HasStructure(schema))
        {
            state.Schemas.TryAdd(schemaId, schema);
        }

        var createSchemaReferenceId = context.ApplicationServices
            .GetRequiredService<IOptionsMonitor<OpenApiOptions>>()
            .Get(context.DocumentName)
            .CreateSchemaReferenceId;

        CollectEmptyProperties(state, schema, context.JsonTypeInfo, createSchemaReferenceId);

        // Schema transformers aren't run on the base type's own anyOf entry of a polymorphic type.
        if (schema.AnyOf is { Count: > 0 } && context.JsonTypeInfo.PolymorphismOptions is not null)
        {
            foreach (var entry in schema.AnyOf.OfType<OpenApiSchema>())
            {
                CollectEmptyProperties(state, entry, context.JsonTypeInfo, createSchemaReferenceId);
            }
        }

        return Task.CompletedTask;
    }

    public Task TransformAsync(OpenApiDocument document, OpenApiDocumentTransformerContext context, CancellationToken cancellationToken)
    {
        if (!States.TryGetValue(document, out var state)) return Task.CompletedTask;
        States.Remove(document);

        // Each repair can register components whose own properties need repair.
        for (var pass = 0; pass < 10; pass++)
        {
            var changed = false;

            foreach (var (id, component) in document.Components?.Schemas?.ToList() ?? [])
            {
                if (component is not OpenApiSchema target || HasStructure(target)) continue;
                if (!state.Schemas.TryGetValue(id, out var source) || ReferenceEquals(source, target)) continue;

                target.Type ??= source.Type;
                target.Properties ??= source.Properties;
                target.Required ??= source.Required;
                target.AnyOf ??= source.AnyOf;
                target.AllOf ??= source.AllOf;
                target.OneOf ??= source.OneOf;
                target.Items ??= source.Items;
                target.AdditionalProperties ??= source.AdditionalProperties;
                target.AdditionalPropertiesAllowed &= source.AdditionalPropertiesAllowed;
                target.Discriminator ??= source.Discriminator;
                target.Enum ??= source.Enum;
                ResolveChildren(document, target, id, state.Schemas);
                changed = true;
            }

            foreach (var empty in state.EmptyProperties)
            {
                if (empty.Container.Properties is null
                    || !empty.Container.Properties.TryGetValue(empty.Name, out var current)
                    || current is not OpenApiSchema currentSchema
                    || !IsEmpty(currentSchema))
                {
                    continue;
                }

                if (document.Components?.Schemas?.ContainsKey(empty.TargetId) != true)
                {
                    if (!state.Schemas.TryGetValue(empty.TargetId, out var source)) continue;
                    Register(document, source, null, state.Schemas);
                }

                var reference = new OpenApiSchemaReference(empty.TargetId, document);
                empty.Container.Properties[empty.Name] = empty.IsCollection
                    ? new OpenApiSchema
                    {
                        Type = JsonSchemaType.Array | (empty.AllowsNull ? JsonSchemaType.Null : 0),
                        Items = reference
                    }
                    : empty.IsNullableProperty ? NullableWrapper(reference) : reference;
                changed = true;
            }

            if (!changed) break;
        }

        return Task.CompletedTask;
    }

    private static void CollectEmptyProperties(
        State state,
        OpenApiSchema container,
        JsonTypeInfo typeInfo,
        Func<JsonTypeInfo, string?> createSchemaReferenceId)
    {
        if (container.Properties is not { Count: > 0 } properties) return;

        foreach (var property in typeInfo.Properties)
        {
            if (!properties.TryGetValue(property.Name, out var value) || value is not OpenApiSchema schema || !IsEmpty(schema))
            {
                continue;
            }

            var propertyTypeInfo = typeInfo.Options.GetTypeInfo(property.PropertyType);
            var isCollection = propertyTypeInfo.Kind == JsonTypeInfoKind.Enumerable;
            var targetType = isCollection ? propertyTypeInfo.ElementType : property.PropertyType;
            if (targetType is null || targetType == typeof(object)) continue;
            if (createSchemaReferenceId(typeInfo.Options.GetTypeInfo(targetType)) is not { } targetId) continue;

            state.EmptyProperties.Add(new(
                container,
                property.Name,
                targetId,
                isCollection,
                AllowsNull: property.IsGetNullable || property.IsSetNullable,
                IsNullableProperty: IsNullableProperty(property)));
        }
    }

    // Mirrors ASP.NET Core's TypeExtensions.ShouldApplyNullablePropertySchema, which differs between versions.
    private static bool IsNullableProperty(JsonPropertyInfo property)
    {
        if (property.AttributeProvider is not PropertyInfo propertyInfo) return false;

        // NullabilityInfoContext isn't thread-safe, and documents can be generated concurrently.
        var nullability = new NullabilityInfoContext().Create(propertyInfo);
#if NET11_0_OR_GREATER
        return nullability.ReadState == NullabilityState.Nullable
            || (property.Set is not null && nullability.WriteState == NullabilityState.Nullable);
#else
        return nullability.WriteState == NullabilityState.Nullable;
#endif
    }

    // Mirrors OpenApiSchemaService.ResolveReferenceForSchema: componentized schemas become references,
    // and the anyOf entries of a polymorphic schema are registered under the base schema ID plus their own.
    private static IOpenApiSchema Register(
        OpenApiDocument document,
        IOpenApiSchema input,
        string? baseSchemaId,
        Dictionary<string, OpenApiSchema> schemas)
    {
        if (input is not OpenApiSchema schema) return input;

        OpenApiSchemaReference? reference = null;
        var schemaId = SchemaId(schema);
        if (schemaId is not null)
        {
            var id = baseSchemaId + schemaId;
            if (document.Components?.Schemas?.ContainsKey(id) == true)
            {
                return new OpenApiSchemaReference(id, document);
            }

            if (baseSchemaId is null && !HasStructure(schema) && schemas.TryGetValue(schemaId, out var source))
            {
                schema = source;
            }

            document.AddComponent(id, schema);
            reference = new OpenApiSchemaReference(id, document);
        }

        ResolveChildren(document, schema, schemaId, schemas);
        return (IOpenApiSchema?)reference ?? schema;
    }

    private static void ResolveChildren(
        OpenApiDocument document,
        OpenApiSchema schema,
        string? schemaId,
        Dictionary<string, OpenApiSchema> schemas)
    {
        ResolveList(schema.AnyOf, schemaId);
        ResolveList(schema.AllOf, null);
        ResolveList(schema.OneOf, null);

        if (schema.Properties is { Count: > 0 } properties)
        {
            foreach (var key in properties.Keys.ToList())
            {
                var value = properties[key];
                var resolved = Register(document, value, null, schemas);
                properties[key] = value is OpenApiSchema { Metadata: { } metadata }
                    && metadata.TryGetValue(NullablePropertyKey, out var isNullable)
                    && isNullable is true
                    ? NullableWrapper(resolved)
                    : resolved;
            }
        }

        if (schema.Items is not null) schema.Items = Register(document, schema.Items, null, schemas);
        if (schema.AdditionalProperties is not null)
        {
            schema.AdditionalProperties = Register(document, schema.AdditionalProperties, null, schemas);
        }

        void ResolveList(IList<IOpenApiSchema>? list, string? baseSchemaId)
        {
            if (list is null) return;
            for (var i = 0; i < list.Count; i++)
            {
                list[i] = Register(document, list[i], baseSchemaId, schemas);
            }
        }
    }

    private static IOpenApiSchema NullableWrapper(IOpenApiSchema schema)
        => new OpenApiSchema { OneOf = [new OpenApiSchema { Type = JsonSchemaType.Null }, schema] };

    private static string? SchemaId(OpenApiSchema schema)
        => schema.Metadata?.TryGetValue(SchemaIdKey, out var id) == true && id is string { Length: > 0 } s ? s : null;

    private static bool HasStructure(OpenApiSchema schema)
        => schema.Items is not null
        || schema.Properties is { Count: > 0 }
        || schema.AllOf is { Count: > 0 }
        || schema.AnyOf is { Count: > 0 }
        || schema.OneOf is { Count: > 0 }
        || schema.Enum is { Count: > 0 }
        || schema.AdditionalProperties is not null;

    private static bool IsEmpty(OpenApiSchema schema)
        => schema.Type is null
        && schema.Format is null
        && schema.Const is null
        && schema.Not is null
        && schema.Metadata is not { Count: > 0 }
        && !HasStructure(schema);
}
