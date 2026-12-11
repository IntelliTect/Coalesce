#nullable enable

using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;

namespace IntelliTect.Coalesce.CodeGeneration.Tests.OpenApi;

/// <summary>
/// https://github.com/dotnet/aspnetcore/issues/65759 and https://github.com/dotnet/aspnetcore/issues/71091.
/// </summary>
public class PolymorphicRecursionOpenApiTests
{
    [JsonPolymorphic]
    [JsonDerivedType(typeof(Derived), "derived")]
    public class Root
    {
        public List<Person>? People { get; set; }
    }

    public class Derived : Root
    {
        public Root? Parent { get; set; }
    }

    public class Person
    {
        public List<Case>? CasesA { get; set; }
        public List<Case>? CasesB { get; set; }
        public Company? Company { get; set; }
    }

    public class Case
    {
        public Person? Person { get; set; }
    }

    [JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
    public class Company
    {
        public string? Name { get; set; }
        public List<Person>? Employees { get; set; }
    }

    [Test]
    public async Task RecursiveTypesReachedThroughPolymorphicType_HaveCompleteSchemas()
    {
        using var host = new HostBuilder()
            .ConfigureWebHost(webHost =>
            {
                webHost.UseTestServer();
                webHost.ConfigureServices(services =>
                {
                    services.AddCoalesce<AppDbContext>();
                    services.AddRouting();
                    services.AddOpenApi();
                });
                webHost.Configure(app =>
                {
                    app.UseRouting();
                    app.UseEndpoints(b =>
                    {
                        b.MapGet("/root", () => new Root());
                        b.MapOpenApi();
                    });
                });
            })
            .Start();

        var json = await host.GetTestClient().GetStringAsync("/openapi/v1.json");
        var schemas = JsonNode.Parse(json)!["components"]!["schemas"]!.AsObject();

        await Assert.That(OpenApiSchemaChecks.EmptySchemas(schemas)).IsEmpty();
        await Assert.That(OpenApiSchemaChecks.UnresolvedReferences(JsonNode.Parse(json)!, schemas)).IsEmpty();
        await Assert.That(schemas["Person"]!["properties"]!["casesB"]!["items"]!["$ref"]!.GetValue<string>())
            .IsEqualTo("#/components/schemas/Case");
        await Assert.That(schemas["RootBase"]!["properties"]!["people"]!["items"]!["$ref"]!.GetValue<string>())
            .IsEqualTo("#/components/schemas/Person");
        await Assert.That(schemas["Company"]!["properties"]!.AsObject().Select(p => p.Key))
            .IsEquivalentTo(["name", "employees"]);
        await Assert.That(schemas["Company"]!["additionalProperties"]?.GetValue<bool>()).IsFalse();
    }
}

internal static class OpenApiSchemaChecks
{
    /// <summary>
    /// Component schemas, and properties of component schemas, that have no content at all.
    /// </summary>
    public static List<string> EmptySchemas(JsonObject schemas)
    {
        var empties = new List<string>();
        foreach (var (name, schema) in schemas)
        {
            if (schema is JsonObject { Count: 0 }) empties.Add(name);
            if (schema?["properties"] is not JsonObject properties) continue;
            foreach (var (propName, propSchema) in properties)
            {
                if (propSchema is JsonObject { Count: 0 }) empties.Add($"{name}.{propName}");
            }
        }
        return empties;
    }

    public static List<string> UnresolvedReferences(JsonNode document, JsonObject schemas)
    {
        var unresolved = new List<string>();
        Walk(document);
        return unresolved;

        void Walk(JsonNode? node)
        {
            if (node is JsonObject obj)
            {
                foreach (var (key, value) in obj)
                {
                    if (key == "$ref"
                        && value!.GetValue<string>() is var target
                        && !schemas.ContainsKey(target.Replace("#/components/schemas/", "")))
                    {
                        unresolved.Add(target);
                    }
                    else
                    {
                        Walk(value);
                    }
                }
            }
            else if (node is JsonArray array)
            {
                foreach (var item in array) Walk(item);
            }
        }
    }
}
