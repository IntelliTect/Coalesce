using Microsoft.OpenApi;
using System.Threading.Tasks;

namespace IntelliTect.Coalesce.Swashbuckle.Tests;

[ClassDataSource<OpenApiFixture>(Shared = SharedType.Keyed, Key = OpenApiFixture.Collection)]
public class OpenApiDocumentTests
{
    public OpenApiDocumentTests(OpenApiFixture fixture)
    {
        Fixture = fixture;
    }

    public OpenApiFixture Fixture { get; }

    [Test]
    public async Task Schema_DoesNotContainCrudStrategyClasses()
    {
        var doc = await Fixture.GetDocumentAsync();

        await Assert.That(doc.Components.Schemas).DoesNotContain(s =>
            s.Key.Contains("IDataSource", StringComparison.InvariantCultureIgnoreCase) ||
            s.Key.Contains("IBehaviors", StringComparison.InvariantCultureIgnoreCase));
    }

    [Test]
    public async Task Schema_DoesNotContainInvalidDtoMembersInRequestBodies()
    {
        var doc = await Fixture.GetDocumentAsync();

        var caseSaveProperties = doc
            .Paths["/api/Case/save"]
            .Operations[HttpMethod.Post]
            .RequestBody.Content["multipart/form-data"]
            .Schema.Properties;

        // These members should not be in the parameters for endpoints that accept a DTO
        // because they cannot be mapped by the incoming DTO back to the entity.
        await Assert.That(caseSaveProperties).DoesNotContain(p => p.Key.Contains("AssignedTo.", StringComparison.InvariantCultureIgnoreCase));
        await Assert.That(caseSaveProperties).DoesNotContain(p => p.Key.Contains("CaseProducts", StringComparison.InvariantCultureIgnoreCase));
    }

    [Test]
    public async Task EndpointsWithObjectParameters_IncludeActionParameterNamePrefix()
    {
        var doc = await Fixture.GetDocumentAsync();

        // We now generate [FromForm(Name = parameterName)] for all custom method parameters
        // in order to avoid situations where any of these are true:
        // 1) An endpoint has multiple parameters of the same type,
        // 2) An endpoint has a top level primitive parameter that has the same name
        //    as one of the properties on one of the method's object parameters.

        // In either of these scenarios, the aspnetcore modelbinder's behavior is not
        // strongly consistent without `Name` being set, and will vary based on the user input.
        // The same form parameter in the HTTP request may get bound to multiple parameters/objects,
        // and/or it may be impossible to bind _anything_ to one or more parameters.

        // However, setting Name has issues because it isn't well repsected by ApiExplorer/Swasbuckle.
        // This test is a verification of either:
        // 1) That https://github.com/domaindrivendev/Swashbuckle.AspNetCore/issues/2495 and/or
        //    https://github.com/dotnet/aspnetcore/issues/43815 have been fixed upstream, OR
        // 2) That CoalesceApiOperationFilter.PrefixParametersWithActionParameterName is working
        //    (although it isn't a perfect workaround because some of the scenarios
        //    that cause this issue lead to exceptions thrown by Swashbuckle before our filters run).

        var properties = doc
            .Paths["/api/ComplexModel/HasTopLevelParamWithSameNameAsObjectProp"]
            .Operations[HttpMethod.Post]
            .RequestBody.Content["multipart/form-data"]
            .Schema.Properties;

        await Assert.That(properties.Where(p => p.Key == "complexModelId")).HasSingleItem();
        await Assert.That(properties.Where(p => p.Key.Equals("model.complexModelId", StringComparison.InvariantCultureIgnoreCase))).HasSingleItem();
    }

    [Test]
    public async Task DataSourceWithInheritance_DoesNotDuplicateSharedParameters()
    {
        var doc = await Fixture.GetDocumentAsync();

        var parameters = doc
            .Paths["/api/Person/list"]
            .Operations[HttpMethod.Get]
            .Parameters;
            
        var param = await Assert.That(parameters.Where(p => p.Name == "dataSource.IntArray")).HasSingleItem();
        await Assert.That(param.Description).IsEqualTo("Used by data sources ParameterTestsSource, ParameterTestsSourceSubclass.");
    }

    [Test]
    public async Task DataSourceParameters_HaveDescriptionsWithoutDataSourceNameParameter()
    {
        var doc = await Fixture.GetDocumentAsync();

        var param = await Assert.That(doc
            .Paths["/api/Person/delete/{id}"]
            .Operations[HttpMethod.Post]
            .Parameters
            .Where(p => p.Name == "dataSource.PersonCriterion")
        ).HasSingleItem();

        await Assert.That(param.Description).IsEqualTo("Used by data sources ParameterTestsSource, ParameterTestsSourceSubclass.");
    }

    [Test]
    public async Task DataSourceObjectParameters_UseParameterDto()
    {
        var doc = await Fixture.GetDocumentAsync();

        var param = await Assert.That(doc
            .Paths["/api/Person/list"]
            .Operations[HttpMethod.Get]
            .Parameters
            .Where(p => p.Name == "dataSource.PersonCriterion")
        ).HasSingleItem();

        // DataSourceModelBinder binds the generated parameter DTO, not the declared type.
        await Assert.That(param.Schema).IsTypeOf<OpenApiSchemaReference>();
        await Assert.That(((OpenApiSchemaReference)param.Schema).Reference.Id).IsEqualTo("PersonCriteriaParameter");
    }

    /// <summary>
    /// https://github.com/IntelliTect/Coalesce/issues/436
    /// </summary>
    [Test]
    public async Task FileDownloadEndpoints_HaveBinaryResponse()
    {
        var doc = await Fixture.GetDocumentAsync();

        var content = doc
            .Paths["/api/ComplexModel/DownloadAttachment"]
            .Operations[HttpMethod.Post]
            .Responses["200"].Content;

        await Assert.That(content.Keys).IsEquivalentTo(["application/octet-stream"]);
        await Assert.That(content["application/octet-stream"].Schema.Type).IsEqualTo(JsonSchemaType.String);
        await Assert.That(content["application/octet-stream"].Schema.Format).IsEqualTo("binary");
    }

    /// <summary>
    /// https://github.com/IntelliTect/Coalesce/issues/436
    /// </summary>
    [Test]
    public async Task Schema_DoesNotContainFileTypes()
    {
        var doc = await Fixture.GetDocumentAsync();

        await Assert.That(doc.Components.Schemas.Keys).DoesNotContain(k => k is "IFile" or "IFileItemResult");
    }
}
