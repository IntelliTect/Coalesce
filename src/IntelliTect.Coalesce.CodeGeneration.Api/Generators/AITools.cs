using IntelliTect.Coalesce.CodeGeneration.Generation;
using IntelliTect.Coalesce.TypeDefinition;
using System.Collections.Generic;
using System.Linq;

namespace IntelliTect.Coalesce.CodeGeneration.Api.Generators;

public class AITools : CompositeGenerator<ReflectionRepository>
{
    public AITools(CompositeGeneratorServices services) : base(services) { }

    public override IEnumerable<ICleaner> GetCleaners()
    {
        yield return Cleaner<DirectoryCleaner>()
            .AppendTargetPath("AITools/Generated");
    }

    public override IEnumerable<IGenerator> GetGenerators()
    {
        foreach (var model in Model.CrudApiBackedClasses)
        {
            if (
                model.HasAttribute<AIToolAttribute>() ||
                model.ClientDataSources(Model).Any(ds => ds.HasAttribute<AIToolAttribute>()) ||
                model.AIToolMethods.Any()
            )
            {
                yield return Generator<AIToolsClass>()
                    .WithModel(model)
                    .AppendOutputPath($"AITools/Generated/{model.ClientTypeName}AITools.g.cs");
            }
        }

        foreach (var model in Model.Services)
        {
            if (model.AIToolMethods.Any())
            {
                yield return Generator<AIToolsClass>()
                    .WithModel(model)
                    .AppendOutputPath($"AITools/Generated/{model.ClientTypeName}AITools.g.cs");
            }
        }
    }
}
