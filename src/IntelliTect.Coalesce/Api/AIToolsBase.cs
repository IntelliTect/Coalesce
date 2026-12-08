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

    protected bool _isScoped;

    /// <summary>
    /// Invokes a tool on a new instance of this class in a new service scope, after <see cref="CoalesceOptions.OnAIToolExecuting"/>.
    /// </summary>
    protected async Task<TResult> InvokeScoped<TResult>(Delegate action, params object?[] args)
    {
        // A scope per call keeps state like DbContext change tracking from being shared between the model's calls.
        await using var scope = ServiceProvider.CreateAsyncScope();
        var scopedInstance = (AIToolsBase<T>)ActivatorUtilities.CreateInstance(scope.ServiceProvider, GetType());
        scopedInstance._isScoped = true;

        if (Context.Options.OnAIToolExecuting is { } onExecuting)
        {
            await onExecuting(new() { ServiceProvider = scope.ServiceProvider, Target = scopedInstance });
        }

        return await (Task<TResult>)action.Method.Invoke(scopedInstance, args)!;
    }
}

public static class AIToolsBase
{
    /// <summary>
    /// The key of the keyed <c>AITool</c> services that <see cref="CoalesceServiceCollectionExtensions.AddCoalesceAITools"/> registers.
    /// </summary>
    public const string ServiceKey = "IntelliTect.Coalesce.AITools";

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
        Converters = { new JsonStringEnumConverter() }
    };

    /// <summary>
    /// Creates the instance of a generated AI tool class that one of its AI functions is invoked on.
    /// </summary>
    public static TTools CreateInstance<TTools>(IServiceProvider? services)
        where TTools : class
        => ActivatorUtilities.CreateInstance<TTools>(services
            ?? throw new InvalidOperationException($"AIFunctionArguments.Services is required to invoke the tools of {typeof(TTools).Name}."));
}
