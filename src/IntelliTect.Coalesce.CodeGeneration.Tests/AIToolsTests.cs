using IntelliTect.Coalesce.Api;
using IntelliTect.Coalesce.Testing;
using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.DependencyInjection;
using System.Security.Claims;
using System.Text.Json;

namespace IntelliTect.Coalesce.CodeGeneration.Tests;

public class AIToolsTests
{
    [Test]
    public async Task Save_AcceptsEnumNameInDto()
    {
        // SQLite because the in-memory provider can't save ComplexModel's JSON columns.
        // Foreign keys off so the DTO needn't reference a real Test.
        using var connection = new SqliteConnection("Filename=:memory:;Foreign Keys=False");
        connection.Open();
        var dbOptions = new DbContextOptionsBuilder<AppDbContext>().UseSqlite(connection).Options;
        using (var setupDb = new AppDbContext(dbOptions)) setupDb.Database.EnsureCreated();

        var user = new ClaimsPrincipal(new ClaimsIdentity("Test"));

        var services = new ServiceCollection();
        services.AddScoped(sp => new CrudContext(() => user, TimeZoneInfo.Utc, serviceProvider: sp));
        services.AddCoalesce(b => b.AddContext<AppDbContext>());
        services.AddScoped(_ => new AppDbContext(dbOptions));
        using var serviceProvider = services.BuildServiceProvider();
        using var scope = serviceProvider.CreateScope();

        var toolsType = CodeGenTestBase.WebAssembly.Value
            .GetType("MyProject.AITools.ComplexModelAITools", throwOnError: true)!;
        var save = AIToolsBase.CreateAIFunctions(toolsType).Single(f => f.Name == "save_complex_model");

        // The schema names enum values, which is what the arguments must accept.
        await Assert.That(save.JsonSchema.GetRawText()).Contains("\"Value10\"");

        // Microsoft.Extensions.AI's OpenAI client passes arguments as JsonElements.
        await save.InvokeAsync(new AIFunctionArguments
        {
            ["dto"] = JsonElement.Parse("""{"Name":"Widget","EnumPkId":"Value10","SingleTestId":1,"NonNullNonZeroInt":1}"""),
            Services = scope.ServiceProvider,
        });

        using var db = new AppDbContext(dbOptions);
        var saved = await db.ComplexModels.SingleAsync();
        await Assert.That(saved.Name).IsEqualTo("Widget");
        await Assert.That(saved.EnumPkId).IsEqualTo(EnumPkId.Value10);
    }
}
