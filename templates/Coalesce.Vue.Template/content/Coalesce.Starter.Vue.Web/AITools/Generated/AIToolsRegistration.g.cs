using IntelliTect.Coalesce.Api;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.DependencyInjection;

namespace Coalesce.Starter.Vue.Web.AITools;

public static class AIToolsRegistration
{
    public static IServiceCollection AddCoalesceAITools(this IServiceCollection services)
    {
        AITool[] tools =
        [
            .. WidgetAITools.CreateAIFunctions(),
        ];

        foreach (var tool in tools) services.AddKeyedSingleton(AIToolsBase.ServiceKey, tool);
        return services;
    }
}
