using IntelliTect.Coalesce.CodeGeneration.Generation;
using IntelliTect.Coalesce.TypeDefinition;
using IntelliTect.Coalesce.Utilities;
using System;
using System.Collections.Generic;
using System.Linq;

namespace IntelliTect.Coalesce.CodeGeneration.Api.Generators;

#nullable enable

/// <summary>
/// Generates a Semantic Kernel plugin for a model from <see cref="SemanticKernelAttribute"/>.
/// </summary>
public class KernelPlugin(GeneratorServices services) : AIFunctionClassGenerator<SemanticKernelAttribute>(services)
{
    protected override string ClassNameSuffix => "KernelPlugin";

    protected override string NamespaceSuffix => "KernelPlugins";

    protected override string BaseClassName => "KernelPluginBase";

    protected override IEnumerable<string> AdditionalNamespaces => ["Microsoft.SemanticKernel"];

    protected override IEnumerable<MethodViewModel> FunctionMethods => Model.KernelMethods;

    protected IDisposable WriteKernelMethodSignature(CSharpCodeBuilder b, string methodName, string? description, List<ParameterInfo> parameters)
        => WriteFunctionSignature(b, new(methodName, methodName.ToSnakeCase(), AIFunctionKind.Method), description, parameters);

    protected override IDisposable WriteFunctionSignature(CSharpCodeBuilder b, AIFunctionInfo function, string? description, List<ParameterInfo> parameters)
    {
        var (methodName, functionName) = (function.MethodName, function.FunctionName);

        b.Line();
        b.Line($"[KernelFunction(\"{functionName}\")]");
        if (description is not null) b.Line($"[Description({description.QuotedStringLiteralForCSharp()})]");

        b.Append($"public async Task<string> {methodName}(");

        WriteParameters(b, parameters);

        var methodBlock = b.Block(")");

        var invokeParams = string.Concat(parameters.Select(p => ", " + p.Name));
        b.Line($"if (!_isScoped) return await InvokeScoped<string>({methodName}{invokeParams});");
        b.Line();

        // Workaround for https://github.com/microsoft/semantic-kernel/issues/12532
        var jsonBlock = b.Block("return await Json(async () => ", ");");

        return new CompositeDisposable(methodBlock, jsonBlock);
    }
}
