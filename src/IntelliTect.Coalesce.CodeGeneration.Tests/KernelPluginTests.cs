using IntelliTect.Coalesce.Api;
using IntelliTect.Coalesce.Testing;
using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.SemanticKernel;
using System.Security.Claims;

namespace IntelliTect.Coalesce.CodeGeneration.Tests;

public class KernelPluginTests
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

        var pluginType = CodeGenTestBase.WebAssembly.Value
            .GetType("MyProject.KernelPlugins.ComplexModelKernelPlugin", throwOnError: true)!;
        var plugin = KernelPluginFactory.CreateFromType(
            pluginType, KernelPluginBase.JsonSerializerOptions, pluginType.Name, scope.ServiceProvider);

        // The OpenAI connector passes object arguments as JSON strings,
        // and the tool schema tells the model to name enum values.
        await plugin["save_complex_model"].InvokeAsync(new Kernel(scope.ServiceProvider), new()
        {
            ["dto"] = """{"Name":"Widget","EnumPkId":"Value10","SingleTestId":1,"NonNullNonZeroInt":1}"""
        });

        using var db = new AppDbContext(dbOptions);
        var saved = await db.ComplexModels.SingleAsync();
        await Assert.That(saved.Name).IsEqualTo("Widget");
        await Assert.That(saved.EnumPkId).IsEqualTo(EnumPkId.Value10);
    }
}
