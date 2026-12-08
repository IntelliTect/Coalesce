using IntelliTect.Coalesce.CodeGeneration.Generation;
using IntelliTect.Coalesce.TypeDefinition;
using IntelliTect.Coalesce.Utilities;
using System;
using System.Collections.Generic;
using System.Linq;

namespace IntelliTect.Coalesce.CodeGeneration.Api.Generators;

#nullable enable

/// <summary>
/// Generates a class of Microsoft.Extensions.AI tools for a model from <see cref="AIToolAttribute"/>.
/// </summary>
public class AIToolsClass(GeneratorServices services) : AIFunctionClassGenerator<AIToolAttribute>(services)
{
    private readonly List<(string MethodName, string FunctionName)> _functions = [];

    protected override string ClassNameSuffix => "AITools";

    protected override string NamespaceSuffix => "AITools";

    protected override string BaseClassName => "AIToolsBase";

    protected override IEnumerable<string> AdditionalNamespaces => ["Microsoft.Extensions.AI"];

    protected override IEnumerable<MethodViewModel> FunctionMethods => Model.AIToolMethods;

    public override void BuildOutput(CSharpCodeBuilder b)
    {
        _functions.Clear();
        base.BuildOutput(b);
    }

    // Tool names must be unique across all types, so method names get the type name. CRUD and data source names already include it.
    protected override string GetMethodFunctionName(MethodViewModel method) => $"{Model.Name}{method.Name}".ToSnakeCase();

    protected override IDisposable WriteFunctionSignature(CSharpCodeBuilder b, string methodName, string functionName, string? description, List<ParameterInfo> parameters)
    {
        _functions.Add((methodName, functionName));

        b.Line();
        if (description is not null) b.Line($"[Description({description.QuotedStringLiteralForCSharp()})]");

        b.Append($"public async Task<object> {methodName}(");
        WriteParameters(b, parameters);
        var methodBlock = b.Block(")");

        var invokeParams = string.Concat(parameters.Select(p => ", " + p.Name));
        b.Line($"if (!_isScoped) return await InvokeScoped<object>({methodName}{invokeParams});");
        b.Line();

        return methodBlock;
    }

    protected override void WriteAdditionalMembers(CSharpCodeBuilder b)
    {
        var className = $"{Model.Name}{ClassNameSuffix}";

        b.Line();
        using (b.Block("public static IReadOnlyList<AIFunction> CreateAIFunctions()"))
        {
            b.Line("return");
            b.Line("[");
            using (b.Indented())
            {
                foreach (var (methodName, functionName) in _functions)
                {
                    b.Line($"CreateAIFunction(nameof({methodName}), \"{functionName}\"),");
                }
            }
            b.Line("];");
            b.Line();
            b.Line("static AIFunction CreateAIFunction(string methodName, string name) => AIFunctionFactory.Create(");
            using (b.Indented())
            {
                b.Line($"typeof({className}).GetMethod(methodName)!,");
                b.Line($"args => AIToolsBase.CreateInstance<{className}>(args.Services),");
                b.Line("new AIFunctionFactoryOptions { Name = name, SerializerOptions = AIToolsBase.JsonSerializerOptions });");
            }
        }
    }
}
