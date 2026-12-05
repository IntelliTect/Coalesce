using IntelliTect.Coalesce.Testing;
using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using System.Text.Json.Nodes;

namespace IntelliTect.Coalesce.CodeGeneration.Tests;

public class GeneratedControllerTests
{
    [Test]
    [Arguments("", null)]
    [Arguments("?ids=1&ids=2", 2)]
    public async Task Method_OptionalCollectionParameter_BindsOmittedAsNull(string query, int? expected)
    {
        var client = GetClient();
        var res = await client.GetStringAsync($"/api/ComplexModel/GetMethodWithOptionalCollection{query}");

        var json = JsonNode.Parse(res)!;
        await Assert.That(json["wasSuccessful"]!.GetValue<bool>()).IsTrue();
        await Assert.That(json["object"]?.GetValue<int>()).IsEqualTo(expected);
    }

    private static HttpClient GetClient()
    {
        var builder = WebApplication.CreateBuilder();
        builder.WebHost.UseTestServer();
        builder.Services.AddDbContext<AppDbContext>(db => db.UseInMemoryDatabase(Guid.NewGuid().ToString()));
        builder.Services.AddCoalesce<AppDbContext>();
        builder.Services.AddAuthorization();
        builder.Services.AddMvc().AddApplicationPart(CodeGenTestBase.WebAssembly.Value);

        var app = builder.Build();
        app.UseAuthorization();
        app.MapControllers();
        app.Start();
        return app.GetTestClient();
    }
}
