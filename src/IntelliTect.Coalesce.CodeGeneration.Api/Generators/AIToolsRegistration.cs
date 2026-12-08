using IntelliTect.Coalesce.CodeGeneration.Generation;
using IntelliTect.Coalesce.TypeDefinition;
using IntelliTect.Coalesce.Utilities;
using System.Linq;

namespace IntelliTect.Coalesce.CodeGeneration.Api.Generators;

#nullable enable

/// <summary>
/// Generates <c>AddCoalesceAITools</c>, which registers the tools of every generated AI tool class.
/// </summary>
public class AIToolsRegistration(GeneratorServices services) : StringBuilderCSharpGenerator<ReflectionRepository>(services)
{
    public override void BuildOutput(CSharpCodeBuilder b)
    {
        var namespaceName = string.IsNullOrWhiteSpace(AreaName) ? Namespace : $"{Namespace}.{AreaName}";

        b.Line("using IntelliTect.Coalesce.Api;");
        b.Line("using Microsoft.Extensions.AI;");
        b.Line("using Microsoft.Extensions.DependencyInjection;");
        b.Line();
        b.Line($"namespace {namespaceName}.AITools;");
        b.Line();

        using (b.Block("public static class AIToolsRegistration"))
        {
            using (b.Block("public static IServiceCollection AddCoalesceAITools(this IServiceCollection services)"))
            {
                b.Line("AITool[] tools =");
                b.Line("[");
                using (b.Indented())
                {
                    foreach (var model in AITools.GetToolTypes(Model))
                    {
                        b.Line($".. {model.Name}AITools.CreateAIFunctions(),");
                    }
                }
                b.Line("];");
                b.Line();
                b.Line("foreach (var tool in tools) services.AddKeyedSingleton(AIToolsBase.ServiceKey, tool);");
                b.Line("return services;");
            }
        }
    }
}
