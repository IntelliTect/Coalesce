using IntelliTect.Coalesce.TypeDefinition;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;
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
        ReferenceHandler = ReferenceHandler.IgnoreCycles,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        // Properties a DTO leaves out are null, which the model would read as empty values.
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
        // Semantic Kernel's tool schemas describe enums by name (https://github.com/microsoft/semantic-kernel/issues/13589),
        // but without these options it parses enums in object arguments only as numbers.
        Converters = { new JsonStringEnumConverter() }
    };
}
