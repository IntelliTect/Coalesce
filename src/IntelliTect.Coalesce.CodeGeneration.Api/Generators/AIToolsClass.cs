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
    private record ToolHints(bool? ReadOnly, bool? Destructive, bool? Idempotent, bool? OpenWorld, bool RequireApproval);

    private readonly List<(AIFunctionInfo Function, ToolHints Hints)> _functions = [];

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

    protected override IDisposable WriteFunctionSignature(CSharpCodeBuilder b, AIFunctionInfo function, string? description, List<ParameterInfo> parameters)
    {
        _functions.Add((function, GetHints(function)));

        b.Line();
        if (description is not null) b.Line($"[Description({description.QuotedStringLiteralForCSharp()})]");

        b.Append($"public async Task<object> {function.MethodName}(");
        WriteParameters(b, parameters);
        var methodBlock = b.Block(")");

        var invokeParams = string.Concat(parameters.Select(p => ", " + p.Name));
        b.Line($"if (!_isScoped) return await InvokeScoped<object>({function.MethodName}{invokeParams});");
        b.Line();

        return methodBlock;
    }

    private ToolHints GetHints(AIFunctionInfo function)
    {
        var modelApproval = Model.GetAttribute<AIToolAttribute>()?.GetValue(a => a.RequireApproval) == true;

        switch (function.Kind)
        {
            case AIFunctionKind.Get:
            case AIFunctionKind.List:
                return new(ReadOnly: true, Destructive: null, Idempotent: true, OpenWorld: false, RequireApproval: false);
            case AIFunctionKind.Save:
                // Without edit permission, save can only add new items.
                return new(ReadOnly: false, Destructive: Model.SecurityInfo.IsEditAllowed(), Idempotent: false, OpenWorld: false, modelApproval);
            case AIFunctionKind.Delete:
                return new(ReadOnly: false, Destructive: true, Idempotent: true, OpenWorld: false, modelApproval);
            default:
                var attr = function.Method!.GetAttribute<AIToolAttribute>()!;
                return new(
                    attr.GetValue(a => a.ReadOnly, a => a.ReadOnlyHasValue),
                    attr.GetValue(a => a.Destructive, a => a.DestructiveHasValue),
                    attr.GetValue(a => a.Idempotent, a => a.IdempotentHasValue),
                    attr.GetValue(a => a.OpenWorld, a => a.OpenWorldHasValue),
                    attr.GetValue(a => a.RequireApproval) == true);
        }
    }

    protected override void WriteAdditionalMembers(CSharpCodeBuilder b)
    {
        var className = $"{Model.Name}{ClassNameSuffix}";
        var anyApproval = _functions.Any(f => f.Hints.RequireApproval);

        b.Line();
        using (b.Block("public static IReadOnlyList<AIFunction> CreateAIFunctions()"))
        {
            b.Line("return");
            b.Line("[");
            using (b.Indented())
            {
                foreach (var (function, hints) in _functions)
                {
                    var args = new List<string> { $"nameof({function.MethodName})", function.FunctionName.QuotedStringLiteralForCSharp() };
                    if (hints.ReadOnly is bool readOnly) args.Add($"readOnly: {Bool(readOnly)}");
                    if (hints.Destructive is bool destructive) args.Add($"destructive: {Bool(destructive)}");
                    if (hints.Idempotent is bool idempotent) args.Add($"idempotent: {Bool(idempotent)}");
                    if (hints.OpenWorld is bool openWorld) args.Add($"openWorld: {Bool(openWorld)}");
                    if (hints.RequireApproval) args.Add("requireApproval: true");
                    b.Line($"CreateAIFunction({string.Join(", ", args)}),");
                }
            }
            b.Line("];");
            b.Line();

            var approvalParam = anyApproval ? ", bool requireApproval = false" : "";
            using (b.Block($"static AIFunction CreateAIFunction(string methodName, string name, bool? readOnly = null, bool? destructive = null, bool? idempotent = null, bool? openWorld = null{approvalParam})"))
            {
                b.Line("var function = AIFunctionFactory.Create(");
                using (b.Indented())
                {
                    b.Line($"typeof({className}).GetMethod(methodName)!,");
                    b.Line($"args => AIToolsBase.CreateInstance<{className}>(args.Services),");
                    b.Line("new AIFunctionFactoryOptions");
                    b.Line("{");
                    using (b.Indented())
                    {
                        b.Line("Name = name,");
                        b.Line("SerializerOptions = AIToolsBase.JsonSerializerOptions,");
                        b.Line("AdditionalProperties = AIToolsBase.CreateHints(readOnly, destructive, idempotent, openWorld),");
                    }
                    b.Line("});");
                }

                if (anyApproval)
                {
                    // Experimental in older versions of Microsoft.Extensions.AI.
                    b.Line("#pragma warning disable MEAI001");
                    b.Line("return requireApproval ? new ApprovalRequiredAIFunction(function) : function;");
                    b.Line("#pragma warning restore MEAI001");
                }
                else
                {
                    b.Line("return function;");
                }
            }
        }

        static string Bool(bool value) => value ? "true" : "false";
    }
}
