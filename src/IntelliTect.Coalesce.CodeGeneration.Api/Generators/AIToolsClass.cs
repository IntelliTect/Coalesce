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

    protected override string ClassNameSuffix => "AITools";

    protected override string NamespaceSuffix => "AITools";

    protected override string BaseClassName => "AIToolsBase";

    protected override IEnumerable<string> AdditionalNamespaces => ["Microsoft.Extensions.AI"];

    protected override IEnumerable<MethodViewModel> FunctionMethods => Model.AIToolMethods;

    // Tool names must be unique across all types, so method names get the type name. CRUD and data source names already include it.
    protected override string GetMethodFunctionName(MethodViewModel method) => $"{Model.Name}{method.Name}".ToSnakeCase();

    protected override IDisposable WriteFunctionSignature(CSharpCodeBuilder b, AIFunctionInfo function, string? description, List<ParameterInfo> parameters)
    {
        b.Line();
        if (description is not null) b.Line($"[Description({description.QuotedStringLiteralForCSharp()})]");

        b.Append($"public async Task<object> {function.MethodName}(");
        WriteParameters(b, parameters);
        return b.Block(")");
    }

    private ToolHints GetHints(AIFunctionInfo function)
    {
        var modelApproval = Model.GetAttribute<AIToolAttribute>()?.GetValue(a => a.RequireApproval) == true;

        switch (function.Kind)
        {
            // OpenWorld is unknown: data sources and behaviors can call external systems.
            case AIFunctionKind.Get:
            case AIFunctionKind.List:
                return new(ReadOnly: true, Destructive: null, Idempotent: true, OpenWorld: null, RequireApproval: false);
            case AIFunctionKind.Save:
                // Without edit permission, save can only add new items.
                return new(ReadOnly: false, Destructive: Model.SecurityInfo.IsEditAllowed(), Idempotent: false, OpenWorld: null, modelApproval);
            case AIFunctionKind.Delete:
                return new(ReadOnly: false, Destructive: true, Idempotent: true, OpenWorld: null, modelApproval);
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

    protected override void WriteAdditionalMembers(CSharpCodeBuilder b, IReadOnlyList<AIFunctionInfo> functions)
    {
        var className = $"{Model.Name}{ClassNameSuffix}";
        var hintedFunctions = functions.Select(f => (Function: f, Hints: GetHints(f))).ToList();
        var anyApproval = hintedFunctions.Any(f => f.Hints.RequireApproval);

        b.Line();
        using (b.Block("public static IReadOnlyList<AIFunction> CreateAIFunctions()"))
        {
            b.Line("return");
            b.Line("[");
            using (b.Indented())
            {
                foreach (var (function, hints) in hintedFunctions)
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
                b.Line("AIFunction function = new ScopedAIFunction(AIFunctionFactory.Create(");
                using (b.Indented())
                {
                    b.Line($"typeof({className}).GetMethod(methodName)!,");
                    b.Line($"args => args.Context![typeof({className})]!,");
                    b.Line("new AIFunctionFactoryOptions");
                    b.Line("{");
                    using (b.Indented())
                    {
                        b.Line("Name = name,");
                        b.Line("SerializerOptions = AIToolsBase.JsonSerializerOptions,");
                        b.Line("AdditionalProperties = AIToolsBase.CreateHints(readOnly, destructive, idempotent, openWorld),");
                    }
                    b.Line("}));");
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

        b.Line();
        // Runs each call on a new instance in a new service scope. The instance reaches the inner function through Context.
        using (b.Block("private sealed class ScopedAIFunction(AIFunction innerFunction) : DelegatingAIFunction(innerFunction)"))
        {
            // Generated code has no nullable context, so no "?" annotations.
            b.Line("protected override ValueTask<object> InvokeCoreAsync(AIFunctionArguments arguments, System.Threading.CancellationToken cancellationToken)");
            using (b.Indented())
            {
                b.Line($"=> AIToolsBase.InvokeScopedAsync(arguments.Services, typeof({className}), (target, services) => base.InvokeCoreAsync(");
                using (b.Indented())
                {
                    b.Line("new AIFunctionArguments(arguments)");
                    b.Line("{");
                    using (b.Indented())
                    {
                        b.Line("Services = services,");
                        b.Line($"Context = new Dictionary<object, object>(arguments.Context ?? new Dictionary<object, object>()) {{ [typeof({className})] = target }},");
                    }
                    b.Line("},");
                    b.Line("cancellationToken));");
                }
            }
        }

        static string Bool(bool value) => value ? "true" : "false";
    }
}
