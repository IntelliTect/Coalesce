using IntelliTect.Coalesce.TypeDefinition;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.Json.Serialization.Metadata;
using System.Threading.Tasks;

namespace IntelliTect.Coalesce.Api;

/// <summary>
/// The base class of Coalesce-generated AI tool classes.
/// </summary>
public abstract class AIToolsBase<T>(CrudContext context)
    where T : class
{
    protected CrudContext Context { get; } = context;

    protected ClaimsPrincipal User => Context.User;

    protected ClassViewModel GeneratedForClassViewModel { get; } = context.ReflectionRepository.GetClassViewModel<T>()!;

    protected IServiceProvider ServiceProvider => Context.ServiceProvider!;
}

public static class AIToolsBase
{
    /// <summary>
    /// The key of the keyed <c>AITool</c> services that <see cref="CoalesceServiceCollectionExtensions.AddCoalesceAITools"/> registers.
    /// </summary>
    public const string ServiceKey = "IntelliTect.Coalesce.AITools";

    /// <summary>The <see cref="IDataSourceParameters.Includes"/> of the generated list functions.</summary>
    public const string ListIncludes = "ai-list";

    /// <summary>The <see cref="IDataSourceParameters.Includes"/> of the generated get, save and delete functions.</summary>
    public const string GetIncludes = "ai-get";

    /// <summary>The <c>AdditionalProperties</c> key of a generated AI function's MCP <c>readOnlyHint</c>.</summary>
    public const string ReadOnlyHintKey = "readOnlyHint";

    /// <summary>The <c>AdditionalProperties</c> key of a generated AI function's MCP <c>destructiveHint</c>.</summary>
    public const string DestructiveHintKey = "destructiveHint";

    /// <summary>The <c>AdditionalProperties</c> key of a generated AI function's MCP <c>idempotentHint</c>.</summary>
    public const string IdempotentHintKey = "idempotentHint";

    /// <summary>The <c>AdditionalProperties</c> key of a generated AI function's MCP <c>openWorldHint</c>.</summary>
    public const string OpenWorldHintKey = "openWorldHint";

    /// <summary>
    /// Creates the <c>AdditionalProperties</c> of a generated AI function, holding the hints that are specified.
    /// </summary>
    public static IReadOnlyDictionary<string, object?> CreateHints(bool? readOnly, bool? destructive, bool? idempotent, bool? openWorld)
    {
        var hints = new Dictionary<string, object?>();
        if (readOnly is not null) hints[ReadOnlyHintKey] = readOnly;
        if (destructive is not null) hints[DestructiveHintKey] = destructive;
        if (idempotent is not null) hints[IdempotentHintKey] = idempotent;
        if (openWorld is not null) hints[OpenWorldHintKey] = openWorld;
        return hints;
    }

    /// <summary>
    /// The JSON options of the generated AI functions, for their schemas, arguments and results.
    /// </summary>
    public static JsonSerializerOptions JsonSerializerOptions { get; } = new()
    {
        TypeInfoResolver = new DefaultJsonTypeInfoResolver(),
        ReferenceHandler = ReferenceHandler.IgnoreCycles,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        // Properties a DTO leaves out are null, which the model would read as empty values.
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
        Converters = { new JsonStringEnumConverter() }
    };

    /// <summary>
    /// Runs a tool on a new instance of a generated AI tool class in a new service scope, after <see cref="CoalesceOptions.OnAIToolExecuting"/>.
    /// <paramref name="invoke"/> receives the instance and the scope's services.
    /// </summary>
    public static async ValueTask<object?> InvokeScopedAsync(
        IServiceProvider? services,
        Type toolsType,
        Func<object, IServiceProvider, ValueTask<object?>> invoke)
    {
        if (services is null)
        {
            throw new InvalidOperationException($"AIFunctionArguments.Services is required to invoke the tools of {toolsType.Name}.");
        }

        // A scope per call keeps state like DbContext change tracking from being shared between the model's calls.
        await using var scope = services.CreateAsyncScope();
        var target = ActivatorUtilities.CreateInstance(scope.ServiceProvider, toolsType);

        var coalesceOptions = scope.ServiceProvider.GetRequiredService<CrudContext>().Options;
        if (coalesceOptions.OnAIToolExecuting is { } onExecuting)
        {
            await onExecuting(new() { ServiceProvider = scope.ServiceProvider, Target = target });
        }

        return await invoke(target, scope.ServiceProvider);
    }
}
