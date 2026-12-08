using IntelliTect.Coalesce.CodeGeneration.Generation;
using IntelliTect.Coalesce.TypeDefinition;
using System.Collections.Generic;
using System.Linq;

namespace IntelliTect.Coalesce.CodeGeneration.Api.Generators;

public class AITools : CompositeGenerator<ReflectionRepository>
{
    public AITools(CompositeGeneratorServices services) : base(services) { }

    /// <summary>
    /// The types that get a generated AI tool class.
    /// </summary>
    public static IEnumerable<ClassViewModel> GetToolTypes(ReflectionRepository repository)
    {
        foreach (var model in repository.CrudApiBackedClasses)
        {
            if (
                model.HasAttribute<AIToolAttribute>() ||
                model.ClientDataSources(repository).Any(ds => ds.HasAttribute<AIToolAttribute>()) ||
                model.AIToolMethods.Any()
            )
            {
                yield return model;
            }
        }

        foreach (var model in repository.Services)
        {
            if (model.AIToolMethods.Any())
            {
                yield return model;
            }
        }
    }

    public override IEnumerable<ICleaner> GetCleaners()
    {
        yield return Cleaner<DirectoryCleaner>()
            .AppendTargetPath("AITools/Generated");
    }

    public override IEnumerable<IGenerator> GetGenerators()
    {
        var toolTypes = GetToolTypes(Model).ToList();

        foreach (var model in toolTypes)
        {
            yield return Generator<AIToolsClass>()
                .WithModel(model)
                .AppendOutputPath($"AITools/Generated/{model.ClientTypeName}AITools.g.cs");
        }

        // Only with tools: the registration needs Microsoft.Extensions.AI, which other projects don't reference.
        if (toolTypes.Count > 0)
        {
            yield return Generator<AIToolsRegistration>()
                .WithModel(Model)
                .AppendOutputPath("AITools/Generated/AIToolsRegistration.g.cs");
        }
    }
}
