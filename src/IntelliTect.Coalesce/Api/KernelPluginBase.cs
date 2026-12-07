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
using System.Threading.Tasks;

namespace IntelliTect.Coalesce.Api;

public class KernelPluginBase<T>(CrudContext context)
    where T : class
{
    protected CrudContext Context { get; } = context;

    protected ClaimsPrincipal User => Context.User;

    protected ClassViewModel GeneratedForClassViewModel { get; } = context.ReflectionRepository.GetClassViewModel<T>()!;

    protected IServiceProvider ServiceProvider => Context.ServiceProvider!;

    protected bool _isScoped;

    /// <summary>
    /// Performs an invocation in a new service scope so that previous results 
    /// (i.e. DbContext ChangeTracker entries)
    /// don't interfere with subsequent invocations when the kernel makes multiple calls
    /// to service one request/message.
    /// </summary>
    protected async Task<TResult> InvokeScoped<TResult>(Delegate action, params object[] args)
    {
        using var scope = ServiceProvider.CreateScope();
        var scopedInstance = (KernelPluginBase<T>)ActivatorUtilities.GetServiceOrCreateInstance(scope.ServiceProvider, this.GetType());
        scopedInstance._isScoped = true;
        await (Context.Options.OnKernelPluginExecuting?.Invoke(new()
        {
            ServiceProvider = scope.ServiceProvider,
            Target = scopedInstance
        }) ?? Task.CompletedTask);
        return await (Task<TResult>)action.Method.Invoke(scopedInstance, args)!;
    }

    /// <summary>
    /// Workaround for https://github.com/microsoft/semantic-kernel/issues/12532 so we can control JSON serialization.
    /// </summary>
    protected async Task<string> Json(Func<Task<object>> func)
    {
        return JsonSerializer.Serialize(await func(), KernelPluginBase.JsonSerializerOptions);
    }
}

public static class KernelPluginBase
{
    /// <summary>
    /// The JSON options to pass to <c>KernelPluginFactory.CreateFromType</c> when registering generated kernel plugins.
    /// </summary>
    public static JsonSerializerOptions JsonSerializerOptions { get; } = new()
    {
        // Semantic Kernel and Microsoft.Extensions.AI each assign a resolver to options that lack one,
        // which throws once the options are read-only (i.e. after first use).
        TypeInfoResolver = new DefaultJsonTypeInfoResolver(),
        ReferenceHandler = ReferenceHandler.IgnoreCycles,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        // Semantic Kernel's tool schemas describe enums by name (https://github.com/microsoft/semantic-kernel/issues/13589),
        // but without these options it parses enums in object arguments only as numbers.
        Converters = { new JsonStringEnumConverter() }
    };

    /// <summary>
    /// Creates a Microsoft.Extensions.AI <see cref="AIFunction"/> for each function of a generated kernel plugin,
    /// for use with Microsoft Agent Framework or any <see cref="IChatClient"/>.
    /// </summary>
    /// <param name="pluginType">A generated kernel plugin type.</param>
    public static IReadOnlyList<AIFunction> CreateAIFunctions(Type pluginType)
    {
        if (pluginType.BaseType is not { IsGenericType: true } baseType || baseType.GetGenericTypeDefinition() != typeof(KernelPluginBase<>))
        {
            throw new ArgumentException($"{pluginType} is not a generated kernel plugin.", nameof(pluginType));
        }

        var options = new AIFunctionFactoryOptions
        {
            SerializerOptions = JsonSerializerOptions,
            // The functions already return JSON. Without this it would be sent to the model as a JSON string literal.
            MarshalResult = static (result, _, _) => new(result),
        };

        return pluginType
            .GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Where(m => m.GetCustomAttribute<DisplayNameAttribute>() is not null)
            .Select(m => AIFunctionFactory.Create(
                m,
                // A new instance per call, from the caller's services, like Semantic Kernel's scoped plugin registration.
                // The generated method then moves into its own scope (InvokeScoped).
                args => ActivatorUtilities.CreateInstance(
                    args.Services ?? throw new InvalidOperationException(
                        $"{nameof(AIFunctionArguments)}.{nameof(AIFunctionArguments.Services)} is required to invoke {m.Name}."),
                    pluginType),
                options))
            .ToList();
    }
}
