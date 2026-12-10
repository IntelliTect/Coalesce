using IntelliTect.Coalesce.Api.DataSources;
using IntelliTect.Coalesce.CodeGeneration.Api.BaseGenerators;
using IntelliTect.Coalesce.CodeGeneration.Generation;
using IntelliTect.Coalesce.Models;
using IntelliTect.Coalesce.TypeDefinition;
using IntelliTect.Coalesce.Utilities;
using System;
using System.Collections.Generic;
using System.Linq;

namespace IntelliTect.Coalesce.CodeGeneration.Api.Generators;

#nullable enable

public record ParameterInfo(string TypeName, string Name, string? Description = null, string? DefaultValue = null);

public enum AIFunctionKind { Get, List, Save, Delete, Method }

/// <summary>
/// A generated AI function: the name of its C# method, the name given to the model, and what it does.
/// </summary>
public record AIFunctionInfo(string MethodName, string FunctionName, AIFunctionKind Kind, MethodViewModel? Method = null);

/// <summary>
/// Generates a class of AI functions for a model, from the attribute <typeparamref name="TAttribute"/>.
/// </summary>
public abstract class AIFunctionClassGenerator<TAttribute>(GeneratorServices services) : ApiService(services)
    where TAttribute : Attribute, IAIFunctionAttribute
{
    /// <summary>Appended to the model name to name the generated class.</summary>
    protected abstract string ClassNameSuffix { get; }

    /// <summary>Appended to the output namespace for the generated class.</summary>
    protected abstract string NamespaceSuffix { get; }

    /// <summary>The generic base class of the generated class.</summary>
    protected abstract string BaseClassName { get; }

    protected virtual IEnumerable<string> AdditionalNamespaces => [];

    /// <summary>Writes members of the generated class after its functions.</summary>
    protected virtual void WriteAdditionalMembers(CSharpCodeBuilder b, IReadOnlyList<AIFunctionInfo> functions) { }

    private IDisposable BeginFunction(CSharpCodeBuilder b, List<AIFunctionInfo> functions, AIFunctionInfo function, string? description, List<ParameterInfo> parameters)
    {
        functions.Add(function);
        return WriteFunctionSignature(b, function, description, parameters);
    }

    /// <summary>
    /// Writes a function's attributes and signature, and opens the block its body is written into.
    /// The body returns the function's result as <see cref="object"/>.
    /// </summary>
    protected abstract IDisposable WriteFunctionSignature(CSharpCodeBuilder b, AIFunctionInfo function, string? description, List<ParameterInfo> parameters);

    /// <summary>The name that is given to the model for the function of a custom method.</summary>
    protected virtual string GetMethodFunctionName(MethodViewModel method) => method.Name.ToSnakeCase();

    /// <summary>The model's methods that are exposed as functions.</summary>
    protected abstract IEnumerable<MethodViewModel> FunctionMethods { get; }

    private static string? GetDescription(IAttributeProvider provider)
        => provider.GetAttributeValue<TAttribute>(nameof(IAIFunctionAttribute.Description)) as string;

    private bool IsEnabled(string propertyName)
        => Model.GetAttribute<TAttribute>()?.GetValue<bool>(propertyName) == true;

    public override void BuildOutput(CSharpCodeBuilder b)
    {
        var namespaceName = GetAreaNamespace();

        var namespaces = new List<string>
        {
            "IntelliTect.Coalesce",
            "IntelliTect.Coalesce.Api",
            "IntelliTect.Coalesce.Api.Behaviors",
            "IntelliTect.Coalesce.Api.DataSources",
            "IntelliTect.Coalesce.Mapping",
            "IntelliTect.Coalesce.Models",
            "IntelliTect.Coalesce.TypeDefinition",
            "System",
            "System.ComponentModel",
            "System.Linq",
            "System.Collections.Generic",
            "System.Security.Claims",
            "System.Threading.Tasks",
            // This is the output namespace for the generated DTOs
            $"{namespaceName}.Models"
        };
        namespaces.AddRange(AdditionalNamespaces);
        foreach (var ns in namespaces.OrderBy(n => n))
        {
            b.Line($"using {ns};");
        }

        b.Line();
        b.Line($"namespace {namespaceName}.{NamespaceSuffix};");
        b.Line("#pragma warning disable CS1998"); // Async method lacks 'await' operators and will run synchronously
        b.Line();

        var dbContext = Model.DbContext;
        var crudCtxType = dbContext is not null ? $"CrudContext<{dbContext.FullyQualifiedName}>" : "CrudContext";

        List<string> injectedServices = [
            $"{crudCtxType} context",
        ];

        if (Model.IsService)
        {
            injectedServices.Add($"{Model.Type.FullyQualifiedName} _service");
        }
        else
        {
            injectedServices.Add($"IDataSourceFactory dataSourceFactory");
        }

        if (IsEnabled(nameof(IAIFunctionAttribute.SaveEnabled)) || IsEnabled(nameof(IAIFunctionAttribute.DeleteEnabled)))
        {
            injectedServices.Add("IBehaviorsFactory behaviorsFactory");
        }

        // Individual method dependencies must be ctor injected so that each invocation's
        // service scope can provide new instances of those services.
        foreach (var param in FunctionMethods
            .SelectMany(method => method.Parameters)
            .Where(p => p.ShouldInjectFromServices)
        )
        {
            injectedServices.Add($"{param.Type.FullyQualifiedName} {GetDiParameterName(param)}");
        }
        injectedServices = injectedServices.Distinct().ToList();

        using var _ = b.Block($"public class {Model.Name}{ClassNameSuffix}({string.Join(", ", injectedServices)}) : {BaseClassName}<{Model.FullyQualifiedName}>(context)");

        if (dbContext is not null) b.Line($"protected {dbContext.FullyQualifiedName} Db => context.DbContext;");

        List<AIFunctionInfo> functions = [];

        WriteSaveFunction(b, functions);
        WriteDeleteFunction(b, functions);

        var dataSources = Model.ClientDataSources(Model.ReflectionRepository!).Where(ds => ds.HasAttribute<TAttribute>()).ToList();
        var hasMultipleDataSources = dataSources.Count > 1;

        if (
            IsEnabled(nameof(IAIFunctionAttribute.DefaultDataSourceEnabled)) &&
            !dataSources.Any(ds => ds.IsDefaultDataSource)
        )
        {
            hasMultipleDataSources |= dataSources.Count == 1;
            WriteDataSourceGetItemFunction(b, functions, null, hasMultipleDataSources);
            WriteDataSourceListFunction(b, functions, null, hasMultipleDataSources);
        }

        foreach (var ds in dataSources)
        {
            WriteDataSourceGetItemFunction(b, functions, ds, hasMultipleDataSources);
            WriteDataSourceListFunction(b, functions, ds, hasMultipleDataSources);
        }

        foreach (var method in FunctionMethods)
        {
            WriteMethodFunction(b, functions, method);
        }

        WriteAdditionalMembers(b, functions);
    }

    private void WriteMethodFunction(CSharpCodeBuilder b, List<AIFunctionInfo> functions, MethodViewModel method)
    {
        if (method.ResultType.IsFile)
        {
            throw new NotSupportedException("File result types are not supported in kernel plugins.");
        }

        List<ParameterInfo> parameters = [];
        foreach (var param in method.Parameters
            .Where(p => p.IsDI && !p.IsNonArgumentDI && !p.ShouldInjectFromServices)
            .Concat(method.ApiParameters)
            .OrderBy(p => p.HasDefaultValue))
        {
            string typeName;
            if (param.PureType.IsFile)
            {
                throw new NotSupportedException("File parameters are not supported in kernel plugins.");
            }
            else if (param.IsDI)
            {
                typeName = param.Type.FullyQualifiedName;
            }
            else
            {
                typeName = param.Type.NullableTypeForDto(isInput: true, dtoNamespace: null, dontEmitNullable: true);
            }

            var paramDesc = GetDescription(param);
            var defaultValue = param.HasDefaultValue ? param.CsDefaultValue : null;
            var paramInfo = new ParameterInfo(typeName, param.CsParameterName, paramDesc, defaultValue);
            parameters.Add(paramInfo);
        }

        var description = GetDescription(method);
        using var _ = BeginFunction(b, functions, new(method.Name, GetMethodFunctionName(method), AIFunctionKind.Method, method), description, parameters);

        WriteMethodViewModelVar(b, method);
        b.Line($"if (!_method.SecurityInfo.IsExecuteAllowed(User)) return new {method.ApiActionReturnTypeDeclaration}(errorMessage: \"Unauthorized\");");

        var clientParameters = method.ApiParameters.ToList();
        if (clientParameters.Count > 0)
        {
            using (b.Block("var _params = new", ";"))
            {
                for (int i = 0; i < clientParameters.Count; i++)
                {
                    var param = clientParameters[i];
                    if (i != 0) b.Line(", ");
                    b.Append(param.PascalCaseName);
                    b.Append(" = ");
                    b.Append(param.CsParameterName);
                }
            }
        }

        foreach (var diParam in method.Parameters.Where(p => p.ShouldInjectFromServices))
        {
            // Map parameters that were injected into the generated class
            b.Line($"var {diParam.CsParameterName} = {GetDiParameterName(diParam)};");
        }
        b.Line();

        if (method.IsStatic)
        {
            WriteMethodInvocation(b, method, method.Parent.FullyQualifiedName);
        }
        else if (method.EffectiveParent.IsService)
        {
            WriteMethodInvocation(b, method, "_service");
        }
        else
        {
            WriteInstanceMethodTargetLoading(b, method);
            WriteMethodInvocation(b, method, "item");
        }

        WriteMethodResultProcessBlock(b, method);
    }

    // future: add flags to KPA to enable/disable specific actions (read, list, ...?)

    private void WriteDataSourceGetItemFunction(CSharpCodeBuilder b, List<AIFunctionInfo> functions, ClassViewModel? ds, bool hasMultipleDataSources)
    {
        string? description;
        string dsName;
        List<PropertyViewModel> dsParameters;

        if (ds is null)
        {
            description = GetDescription(Model);
            dsName = DataSourceFactory.DefaultSourceName;
            dsParameters = [];
        }
        else
        {
            description = GetDescription(ds);
            dsName = ds.Name;
            dsParameters = ds.DataSourceParameters.ToList();
        }

        var pkVar = Model.PrimaryKey!.JsonName;
        var parameters = new List<ParameterInfo>
        {
            new ParameterInfo(Model.PrimaryKey.Type.FullyQualifiedName, pkVar)
        };

        var methodName = DataSourceMethodName("Get", dsName, hasMultipleDataSources);

        var descriptionAttrPart = string.IsNullOrWhiteSpace(description) ? "" : " " + description.TrimEnd('.', ' ') + ".";
        using var _ = BeginFunction(b, functions, new(methodName, methodName.ToSnakeCase(), AIFunctionKind.Get),
            $"Gets a {Model.DisplayName} by its {Model.PrimaryKey.Name} value.{descriptionAttrPart}", parameters);

        b.Line("if (!GeneratedForClassViewModel.SecurityInfo.IsReadAllowed(User)) return \"Unauthorized.\";");
        b.Line();

        if (ds is null)
        {
            b.Line($"var _dataSource = dataSourceFactory.GetDefaultDataSource<{Model.BaseViewModel.FullyQualifiedName}, {Model.FullyQualifiedName}>();");
        }
        else
        {
            b.Line($"var _dataSource = dataSourceFactory.GetDataSource<{Model.BaseViewModel.FullyQualifiedName}, {Model.FullyQualifiedName}>({dsName.QuotedStringLiteralForCSharp()});");
        }

        b.Line($"var _dataSourceParams = new DataSourceParameters {{ DataSource = {dsName.QuotedStringLiteralForCSharp()}, Includes = {GetIncludes} }};");
        b.Line($"return await _dataSource.GetMappedItemAsync<{Model.ResponseDtoTypeName}>({pkVar}, _dataSourceParams);");
    }

    private void WriteDataSourceListFunction(CSharpCodeBuilder b, List<AIFunctionInfo> functions, ClassViewModel? ds, bool hasMultipleDataSources)
    {
        string? description;
        string dsName;
        List<PropertyViewModel> dsParameters;

        if (ds is null)
        {
            description = GetDescription(Model);
            dsName = DataSourceFactory.DefaultSourceName;
            dsParameters = [];
        }
        else
        {
            description = GetDescription(ds);
            dsName = ds.Name;
            dsParameters = ds.DataSourceParameters.ToList();
        }

        var dataSourceParameters = dsParameters.Select(p =>
        {
            string? desc = GetDescription(p) ?? p.Description;
            return new ParameterInfo(
                p.Type.NullableTypeForDto(true, null, dontEmitNullable: true),
                p.JsonName,
                desc,
                "default"
            );
        }).ToList();

        var readableProperties = Model.ClientProperties.Where(p => p.SecurityInfo.Read.IsAllowed()).ToList();
        var listProperties = readableProperties.Where(p => IsInDto(p, KnownIncludes.AIList)).ToList();
        var omittedProperties = readableProperties
            .Where(p => !IsInDto(p, KnownIncludes.AIList) && IsInDto(p, KnownIncludes.AIGet))
            .ToList();
        var searchProperties = Model.SearchProperties()
            .Where(p => p.Property.IsSearchableForIncludes(KnownIncludes.AIList))
            .Select(p => p.Property.Name);

        var allParameters = new List<ParameterInfo>
        {
            new("string", "search", "Search within properties " + string.Join(",", searchProperties)),
            new("int", "page", "Provide values greater than 1 to query subsequent pages of data"),
            new("bool", "countOnly", "Provide true if you only need a count of results."),
            new("string[]", "fields", "Leave empty if you need whole objects, or provide any of these field names to trim the response: " + string.Join(",", listProperties.Select(p => p.Name)))
        };
        allParameters.AddRange(dataSourceParameters);

        var methodName = DataSourceMethodName("List", dsName, hasMultipleDataSources);
        var resultType = $"ListResult<{Model.ResponseDtoTypeName}>";

        var descriptionAttrPart = string.IsNullOrWhiteSpace(description) ? "" : " " + description.TrimEnd('.', ' ') + ".";
        var omittedPart = omittedProperties.Count == 0 ? "" :
            $" Results leave out {string.Join(", ", omittedProperties.Select(p => p.Name))}, which {DataSourceMethodName("Get", dsName, hasMultipleDataSources).ToSnakeCase()} returns.";
        using var _ = BeginFunction(b, functions, new(methodName, methodName.ToSnakeCase(), AIFunctionKind.List),
            $"Lists {Model.DisplayName} records.{descriptionAttrPart}{omittedPart}", allParameters);

        b.Line($"if (!GeneratedForClassViewModel.SecurityInfo.IsReadAllowed(User)) return new {resultType}(errorMessage: \"Unauthorized.\");");
        b.Line();

        if (ds is null)
        {
            b.Line($"var _dataSource = dataSourceFactory.GetDefaultDataSource<{Model.BaseViewModel.FullyQualifiedName}, {Model.FullyQualifiedName}>();");
        }
        else
        {
            b.Line($"var _dataSource = ({ds.Type.FullyQualifiedName})dataSourceFactory.GetDataSource<{Model.BaseViewModel.FullyQualifiedName}, {Model.FullyQualifiedName}>({dsName.QuotedStringLiteralForCSharp()});");
        }
        b.Line("MappingContext _mappingContext = new(context);");
        foreach (var param in dsParameters)
        {
            b.Line($"_dataSource.{param.Name} = {param.JsonName}{param.MapToModelChain("_mappingContext")};");
        }
        b.Line();

        if (dsParameters.Any())
        {
            b.Line("if (ItemResult.FromValidation(_dataSource) is { WasSuccessful: false } _validationResult)");
            b.Indented($"return new {resultType}(_validationResult);");
            b.Line();
        }

        b.Line($"var _listParams = new ListParameters {{ DataSource = {dsName.QuotedStringLiteralForCSharp()}, Search = search, Page = page, Fields = string.Join(',', fields), PageSize = 25, Includes = {ListIncludes} }};");
        using (b.Block("if (countOnly)"))
        {
            b.Line("var result = await _dataSource.GetCountAsync(_listParams);");
            b.Line($"return new {resultType}(result) {{ TotalCount = result.Object }};");
        }

        b.Line($"return await _dataSource.GetMappedListAsync<{Model.ResponseDtoTypeName}>(_listParams);");
    }

    private void WriteSaveFunction(CSharpCodeBuilder b, List<AIFunctionInfo> functions)
    {
        if (!Model.SecurityInfo.IsSaveAllowed()) return;

        if (!IsEnabled(nameof(IAIFunctionAttribute.SaveEnabled))) return;

        var isSparse = !Model.IsCustomDto || Model.Type.IsA<ISparseDto>();

        List<string> descriptionParts = [];
        if (Model.SecurityInfo.IsCreateAllowed()) descriptionParts.Add($"Creates a new {Model.DisplayName}");
        if (Model.SecurityInfo.IsEditAllowed()) descriptionParts.Add($"Updates an existing {Model.DisplayName}");
        descriptionParts = [string.Join(" or ", descriptionParts) + "."];

        var parameters = new List<ParameterInfo>
        {
            new ParameterInfo(Model.ParameterDtoTypeName, "dto", isSparse
                ? "The values to update. Only provide value of the fields that need to be changed."
                : "Provide the value of all fields, even those that are not being changed.")
        };

        using var _ = BeginFunction(b, functions, new($"Save{Model.Name}", $"Save{Model.Name}".ToSnakeCase(), AIFunctionKind.Save),
            string.Concat(descriptionParts), parameters);

        WriteDefaultDataSourceAndBehaviors(b);

        b.Lines(
            "var kind = (await behaviors.DetermineSaveKindAsync(dto, dataSource, _dataSourceParams)).Kind;",
            "if (kind == SaveKind.Create && !GeneratedForClassViewModel.SecurityInfo.IsCreateAllowed(User))",
            $"    return \"Creation of {Model.DisplayName} items not allowed.\";",
            "if (kind == SaveKind.Update && !GeneratedForClassViewModel.SecurityInfo.IsEditAllowed(User))",
            $"    return \"Editing of {Model.DisplayName} items not allowed.\";"
        );

        b.Line($"return await behaviors.SaveAsync<{Model.ParameterDtoTypeName}, {Model.ResponseDtoTypeName}>(dto, dataSource, _dataSourceParams);");
    }

    private void WriteDeleteFunction(CSharpCodeBuilder b, List<AIFunctionInfo> functions)
    {
        if (!Model.SecurityInfo.IsDeleteAllowed()) return;

        if (!IsEnabled(nameof(IAIFunctionAttribute.DeleteEnabled))) return;

        var pkVar = Model.PrimaryKey!.JsonName;
        var parameters = new List<ParameterInfo>
        {
            new(Model.PrimaryKey.Type.FullyQualifiedName, pkVar)
        };

        using var _ = BeginFunction(b, functions, new($"Delete{Model.Name}", $"Delete{Model.Name}".ToSnakeCase(), AIFunctionKind.Delete),
            $"Deletes an existing {Model.DisplayName}.", parameters);

        WriteDefaultDataSourceAndBehaviors(b);

        b.Lines(
            "if (!GeneratedForClassViewModel.SecurityInfo.IsDeleteAllowed(User))",
            $"    return \"Deleting of {Model.DisplayName} items not allowed.\";"
        );

        b.Line($"return await behaviors.DeleteAsync<{Model.ResponseDtoTypeName}>({pkVar}, dataSource, _dataSourceParams);");
    }

    private static string GetDiParameterName(ParameterViewModel param)
    {
        return param.Type.Name.GetValidCSharpIdentifier();
    }

    /// <summary>
    /// Writes a function's parameter list, starting after the opening parenthesis.
    /// </summary>
    protected static void WriteParameters(CSharpCodeBuilder b, List<ParameterInfo> parameters)
    {
        using (b.Indented())
        {
            for (int i = 0; i < parameters.Count; i++)
            {
                b.Line();
                var paramInfo = parameters[i];

                if (paramInfo.Description is not null)
                {
                    b.Line($"[Description({paramInfo.Description.QuotedStringLiteralForCSharp()})]");
                }

                b.Append(paramInfo.TypeName);
                b.Append(" ");
                b.Append(paramInfo.Name);

                if (paramInfo.DefaultValue is not null)
                {
                    b.Append(" = ");
                    b.Append(paramInfo.DefaultValue);
                }

                b.Append(i < parameters.Count - 1 ? "," : "");
            }
        }
    }

    private void WriteDefaultDataSourceAndBehaviors(CSharpCodeBuilder b)
    {
        b.Line($"var dataSource = dataSourceFactory.GetDefaultDataSource<{Model.BaseViewModel.FullyQualifiedName}, {Model.FullyQualifiedName}>();");
        b.Line($"var behaviors = behaviorsFactory.GetBehaviors<{Model.BaseViewModel.FullyQualifiedName}>(GeneratedForClassViewModel);");
        b.Line($"var _dataSourceParams = new DataSourceParameters {{ Includes = {GetIncludes} }};");
        b.Line();
    }

    private string DataSourceMethodName(string verb, string dsName, bool hasMultipleDataSources)
        => hasMultipleDataSources ? $"{verb}{Model.Name}{dsName}" : $"{verb}{Model.Name}";

    /// <summary>Whether <c>[DtoIncludes]</c> and <c>[DtoExcludes]</c> let a property into the response DTO for an includes string.</summary>
    private static bool IsInDto(PropertyViewModel property, string includes)
        => (!property.DtoIncludes.Any() || property.DtoIncludes.Contains(includes))
        && !property.DtoExcludes.Contains(includes);

    private static string ListIncludes => KnownIncludes.AIList.QuotedStringLiteralForCSharp();

    private static string GetIncludes => KnownIncludes.AIGet.QuotedStringLiteralForCSharp();

    protected class CompositeDisposable(params IEnumerable<IDisposable> disposables) : IDisposable
    {
        public void Dispose()
        {
            foreach (var disposable in disposables.Reverse())
            {
                disposable?.Dispose();
            }
        }
    }
}
