using IntelliTect.Coalesce.TypeDefinition;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Reflection;
using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.Json.Serialization.Metadata;
using System.Threading;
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
    /// The service key to register the functions from <see cref="CreateAIFunctions(Type)"/> under as keyed <see cref="AITool"/> services.
    /// </summary>
    public const string ServiceKey = "IntelliTect.Coalesce.AITools";

    /// <summary>
    /// The JSON options of the functions created by <see cref="CreateAIFunctions(Type)"/>, for their schemas, arguments and results.
    /// </summary>
    public static JsonSerializerOptions JsonSerializerOptions { get; } = new()
    {
        TypeInfoResolver = new DefaultJsonTypeInfoResolver(),
        ReferenceHandler = ReferenceHandler.IgnoreCycles,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        Converters = { new JsonStringEnumConverter() }
    };

    /// <summary>
    /// Creates an <see cref="AIFunction"/> for each tool of a generated AI tool class.
    /// </summary>
    /// <param name="toolsType">A generated AI tool class.</param>
    public static IReadOnlyList<AIFunction> CreateAIFunctions(Type toolsType)
    {
        if (toolsType.BaseType is not { IsGenericType: true } baseType || baseType.GetGenericTypeDefinition() != typeof(AIToolsBase<>))
        {
            throw new ArgumentException($"{toolsType} is not a generated AI tool class.", nameof(toolsType));
        }

        var options = new AIFunctionFactoryOptions
        {
            SerializerOptions = JsonSerializerOptions,
        };

        return toolsType
            .GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(m => m.GetCustomAttribute<DisplayNameAttribute>() is not null)
            .Select(m => new ScopedFunction(
                AIFunctionFactory.Create(m, args => args.Context![TargetKey]!, options),
                toolsType))
            .ToList();
    }

    private static readonly object TargetKey = new();

    /// <summary>
    /// Runs each call of the inner function in its own service scope.
    /// </summary>
    private sealed class ScopedFunction(AIFunction innerFunction, Type toolsType) : DelegatingAIFunction(innerFunction)
    {
        protected override async ValueTask<object?> InvokeCoreAsync(AIFunctionArguments arguments, CancellationToken cancellationToken)
        {
            var services = arguments.Services ?? throw new InvalidOperationException(
                $"{nameof(AIFunctionArguments)}.{nameof(AIFunctionArguments.Services)} is required to invoke {Name}.");

            // A scope per call keeps state like DbContext change tracking from being shared between the model's calls.
            await using var scope = services.CreateAsyncScope();
            var target = ActivatorUtilities.CreateInstance(scope.ServiceProvider, toolsType);

            var coalesceOptions = scope.ServiceProvider.GetRequiredService<CrudContext>().Options;
            if (coalesceOptions.OnAIToolExecuting is { } onExecuting)
            {
                await onExecuting(new() { ServiceProvider = scope.ServiceProvider, Target = target });
            }

            var scopedArguments = new AIFunctionArguments(arguments)
            {
                Services = scope.ServiceProvider,
                Context = new Dictionary<object, object?>(arguments.Context ?? new Dictionary<object, object?>()) { [TargetKey] = target },
            };
            return await base.InvokeCoreAsync(scopedArguments, cancellationToken);
        }
    }
}
