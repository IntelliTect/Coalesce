using IntelliTect.Coalesce.Api;
using IntelliTect.Coalesce.Testing;
using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.SemanticKernel;
using System.Security.Claims;
using System.Text.Json;

namespace IntelliTect.Coalesce.CodeGeneration.Tests;

public class KernelPluginTests
{
    private const string ComplexModelDtoJson = """{"Name":"Widget","EnumPkId":"Value10","SingleTestId":1,"NonNullNonZeroInt":1}""";

    private static Type PluginType => CodeGenTestBase.WebAssembly.Value
        .GetType("MyProject.KernelPlugins.ComplexModelKernelPlugin", throwOnError: true)!;

    [Test]
    public async Task Save_AcceptsEnumNameInDto()
    {
        using var fixture = new Fixture();

        var plugin = KernelPluginFactory.CreateFromType(
            PluginType, KernelPluginBase.JsonSerializerOptions, PluginType.Name, fixture.Services);

        // The OpenAI connector passes object arguments as JSON strings,
        // and the tool schema tells the model to name enum values.
        await plugin["save_complex_model"].InvokeAsync(new Kernel(fixture.Services), new()
        {
            ["dto"] = ComplexModelDtoJson
        });

        await fixture.AssertSaved();
    }

    [Test]
    public async Task Save_AcceptsEnumNameInDto_MicrosoftExtensionsAI()
    {
        using var fixture = new Fixture();

        var save = KernelPluginBase.CreateAIFunctions(PluginType).Single(f => f.Name == "save_complex_model");
        await Assert.That(save.JsonSchema.GetRawText()).Contains("\"Value10\"");

        // Microsoft.Extensions.AI's OpenAI client passes arguments as JsonElements.
        var result = await save.InvokeAsync(new AIFunctionArguments
        {
            ["dto"] = JsonDocument.Parse(ComplexModelDtoJson).RootElement,
            Services = fixture.Services,
        });

        // Returned as-is, not re-encoded as a JSON string literal.
        await Assert.That(result).IsTypeOf<string>();
        await Assert.That(JsonDocument.Parse((string)result!).RootElement.ValueKind).IsEqualTo(JsonValueKind.Object);
        await fixture.AssertSaved();
    }

    [Test]
    public async Task Save_AcceptsEnumNameInDto_SemanticKernelAsAIFunctions()
    {
        using var fixture = new Fixture();

        var plugin = KernelPluginFactory.CreateFromType(
            PluginType, KernelPluginBase.JsonSerializerOptions, PluginType.Name, fixture.Services);
        var save = plugin.AsAIFunctions(new Kernel(fixture.Services)).Single(f => f.Name.EndsWith("save_complex_model"));

        await save.InvokeAsync(new AIFunctionArguments
        {
            ["dto"] = JsonDocument.Parse(ComplexModelDtoJson).RootElement,
        });

        await fixture.AssertSaved();
    }

    private sealed class Fixture : IDisposable
    {
        private readonly SqliteConnection _connection;
        private readonly DbContextOptions<AppDbContext> _dbOptions;
        private readonly ServiceProvider _rootProvider;
        private readonly IServiceScope _scope;

        public IServiceProvider Services => _scope.ServiceProvider;

        public Fixture()
        {
            // SQLite because the in-memory provider can't save ComplexModel's JSON columns.
            // Foreign keys off so the DTO needn't reference a real Test.
            _connection = new SqliteConnection("Filename=:memory:;Foreign Keys=False");
            _connection.Open();
            _dbOptions = new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options;
            using (var setupDb = new AppDbContext(_dbOptions)) setupDb.Database.EnsureCreated();

            var user = new ClaimsPrincipal(new ClaimsIdentity("Test"));

            var services = new ServiceCollection();
            services.AddScoped(sp => new CrudContext(() => user, TimeZoneInfo.Utc, serviceProvider: sp));
            services.AddCoalesce(b => b.AddContext<AppDbContext>());
            services.AddScoped(_ => new AppDbContext(_dbOptions));
            _rootProvider = services.BuildServiceProvider();
            _scope = _rootProvider.CreateScope();
        }

        public async Task AssertSaved()
        {
            using var db = new AppDbContext(_dbOptions);
            var saved = await db.ComplexModels.SingleAsync();
            await Assert.That(saved.Name).IsEqualTo("Widget");
            await Assert.That(saved.EnumPkId).IsEqualTo(EnumPkId.Value10);
        }

        public void Dispose()
        {
            _scope.Dispose();
            _rootProvider.Dispose();
            _connection.Dispose();
        }
    }
}
