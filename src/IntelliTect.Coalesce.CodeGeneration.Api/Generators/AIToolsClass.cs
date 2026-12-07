using IntelliTect.Coalesce.CodeGeneration.Generation;
using IntelliTect.Coalesce.TypeDefinition;
using IntelliTect.Coalesce.Utilities;
using System;
using System.Collections.Generic;

namespace IntelliTect.Coalesce.CodeGeneration.Api.Generators;

#nullable enable

/// <summary>
/// Generates a class of Microsoft.Extensions.AI tools for a model from <see cref="AIToolAttribute"/>.
/// </summary>
public class AIToolsClass(GeneratorServices services) : AIFunctionClassGenerator<AIToolAttribute>(services)
{
    protected override string ClassNameSuffix => "AITools";

    protected override string NamespaceSuffix => "AITools";

    protected override string BaseClassName => "AIToolsBase";

    protected override IEnumerable<MethodViewModel> FunctionMethods => Model.AIToolMethods;

    // Tool names must be unique across all types, so method names get the type name. CRUD and data source names already include it.
    protected override string GetMethodFunctionName(MethodViewModel method) => $"{Model.Name}{method.Name}".ToSnakeCase();

    protected override IDisposable WriteFunctionSignature(CSharpCodeBuilder b, string methodName, string functionName, string? description, List<ParameterInfo> parameters)
    {
        b.Line();
        // AIFunctionFactory takes the function name from [DisplayName], and AIToolsBase finds the tools by it.
        b.Line($"[DisplayName(\"{functionName}\")]");
        if (description is not null) b.Line($"[Description({description.QuotedStringLiteralForCSharp()})]");

        b.Append($"public async Task<object> {methodName}(");
        WriteParameters(b, parameters);
        return b.Block(")");
    }
}
