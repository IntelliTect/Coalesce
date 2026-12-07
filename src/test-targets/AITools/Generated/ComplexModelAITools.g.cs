using IntelliTect.Coalesce;
using IntelliTect.Coalesce.Api;
using IntelliTect.Coalesce.Api.Behaviors;
using IntelliTect.Coalesce.Api.DataSources;
using IntelliTect.Coalesce.Mapping;
using IntelliTect.Coalesce.Models;
using IntelliTect.Coalesce.TypeDefinition;
using MyProject.Models;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace MyProject.AITools;
#pragma warning disable CS1998

public class ComplexModelAITools(CrudContext<IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.AppDbContext> context, IDataSourceFactory dataSourceFactory, IBehaviorsFactory behaviorsFactory) : AIToolsBase<IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel>(context)
{
    protected IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.AppDbContext Db => context.DbContext;

    [DisplayName("save_complex_model")]
    [Description("Creates a new Complex Model or Updates an existing Complex Model.")]
    public async Task<object> SaveComplexModel(
        [Description("The values to update. Only provide value of the fields that need to be changed.")]
        ComplexModelParameter dto)
    {
        var dataSource = dataSourceFactory.GetDefaultDataSource<IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel, IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel>();
        var behaviors = behaviorsFactory.GetBehaviors<IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel>(GeneratedForClassViewModel);

        var kind = (await behaviors.DetermineSaveKindAsync(dto, dataSource, new DataSourceParameters())).Kind;
        if (kind == SaveKind.Create && !GeneratedForClassViewModel.SecurityInfo.IsCreateAllowed(User))
            return "Creation of Complex Model items not allowed.";
        if (kind == SaveKind.Update && !GeneratedForClassViewModel.SecurityInfo.IsEditAllowed(User))
            return "Editing of Complex Model items not allowed.";
        return await behaviors.SaveAsync<ComplexModelParameter, ComplexModelResponse>(dto, dataSource, new DataSourceParameters());
    }

    [DisplayName("delete_complex_model")]
    [Description("Deletes an existing Complex Model.")]
    public async Task<object> DeleteComplexModel(
        int complexModelId)
    {
        var dataSource = dataSourceFactory.GetDefaultDataSource<IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel, IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel>();
        var behaviors = behaviorsFactory.GetBehaviors<IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel>(GeneratedForClassViewModel);

        if (!GeneratedForClassViewModel.SecurityInfo.IsDeleteAllowed(User))
            return "Deleting of Complex Model items not allowed.";
        return await behaviors.DeleteAsync<ComplexModelResponse>(complexModelId, dataSource, new DataSourceParameters());
    }

    [DisplayName("method_with_optional_params")]
    [Description("ComplexModel Many Params")]
    public async Task<object> MethodWithOptionalParams(
        int id,
        [Description("This integer is required.")]
        int requiredInt,
        int plainInt,
        int? nullableInt,
        int intWithDefault = 42,
        IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.Case.Statuses enumWithDefault = IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.Case.Statuses.ClosedNoSolution,
        string stringWithDefault = "foo",
        bool? boolWithDefaultAttribute = default,
        TestParameter optionalObject = default,
        TestParameter[] optionalObjectCollection = default)
    {
        var _method = GeneratedForClassViewModel!.MethodByName("MethodWithOptionalParams");
        if (!_method.SecurityInfo.IsExecuteAllowed(User)) return new ItemResult<string>(errorMessage: "Unauthorized");
        var _params = new
        {
            Id = id,
            RequiredInt = requiredInt,
            PlainInt = plainInt,
            NullableInt = nullableInt,
            IntWithDefault = intWithDefault,
            EnumWithDefault = enumWithDefault,
            StringWithDefault = stringWithDefault,
            BoolWithDefaultAttribute = boolWithDefaultAttribute,
            OptionalObject = optionalObject,
            OptionalObjectCollection = optionalObjectCollection
        };

        var dataSource = dataSourceFactory.GetDataSource<IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel, IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel>("Default");
        var itemResult = await dataSource.GetItemAsync(_params.Id, new DataSourceParameters());
        if (!itemResult.WasSuccessful)
        {
            return new ItemResult<string>(itemResult);
        }
        var item = itemResult.Object;
        if (Context.Options.ValidateAttributesForMethods)
        {
            var _validationResult = ItemResult.FromParameterValidation(_method, _params, ServiceProvider);
            if (!_validationResult.WasSuccessful) return new ItemResult<string>(_validationResult);
        }

        var _mappingContext = new MappingContext(Context);
        var _methodResult = item.MethodWithOptionalParams(
            _params.RequiredInt,
            _params.PlainInt,
            _params.NullableInt,
            _params.IntWithDefault,
            _params.EnumWithDefault,
            _params.StringWithDefault,
            _params.BoolWithDefaultAttribute,
            _params.OptionalObject?.MapToNew(_mappingContext),
            _params.OptionalObjectCollection?.Select(_m => _m.MapToNew(_mappingContext))?.ToArray()
        );
        var _result = new ItemResult<string>();
        _result.Object = _methodResult;
        return _result;
    }

    [DisplayName("method_with_string_array_parameter_and_return")]
    [Description("ComplexModel Static")]
    public async Task<object> MethodWithStringArrayParameterAndReturn(
        string[] strings)
    {
        var _method = GeneratedForClassViewModel!.MethodByName("MethodWithStringArrayParameterAndReturn");
        if (!_method.SecurityInfo.IsExecuteAllowed(User)) return new ItemResult<string[]>(errorMessage: "Unauthorized");
        var _params = new
        {
            Strings = strings
        };

        if (Context.Options.ValidateAttributesForMethods)
        {
            var _validationResult = ItemResult.FromParameterValidation(_method, _params, ServiceProvider);
            if (!_validationResult.WasSuccessful) return new ItemResult<string[]>(_validationResult);
        }

        var _methodResult = IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel.MethodWithStringArrayParameterAndReturn(
            _params.Strings?.ToArray()
        );
        var _result = new ItemResult<string[]>();
        _result.Object = _methodResult?.ToArray();
        return _result;
    }

    [DisplayName("post_with_implicit_di_parameters")]
    [Description("PostWithImplicitDiParameters")]
    public async Task<object> PostWithImplicitDiParameters(
        System.Threading.CancellationToken cancellationToken,
        int id,
        ExternalTypeWithDtoPropParameter input)
    {
        var _method = GeneratedForClassViewModel!.MethodByName("PostWithImplicitDiParameters");
        if (!_method.SecurityInfo.IsExecuteAllowed(User)) return new ItemResult(errorMessage: "Unauthorized");
        var _params = new
        {
            Id = id,
            Input = input
        };

        var dataSource = dataSourceFactory.GetDataSource<IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel, IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext.ComplexModel>("Default");
        var itemResult = await dataSource.GetItemAsync(_params.Id, new DataSourceParameters());
        if (!itemResult.WasSuccessful)
        {
            return new ItemResult(itemResult);
        }
        var item = itemResult.Object;
        if (Context.Options.ValidateAttributesForMethods)
        {
            var _validationResult = ItemResult.FromParameterValidation(_method, _params, ServiceProvider);
            if (!_validationResult.WasSuccessful) return _validationResult;
        }

        var _mappingContext = new MappingContext(Context);
        await item.PostWithImplicitDiParameters(
            _params.Input?.MapToNew(_mappingContext),
            cancellationToken,
            User,
            Db
        );
        var _result = new ItemResult();
        return _result;
    }
}
