#pragma warning disable MEAI001 // ApprovalRequiredAIFunction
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
    private const string ComplexModelDtoJson = """{"Name":"Widget","EnumPkId":"Value10","SingleTestId":1,"NonNullNonZeroInt":1}""";

    private static Type ComplexModelToolsType => CodeGenTestBase.WebAssembly.Value
        .GetType("MyProject.AITools.ComplexModelAITools", throwOnError: true)!;

    private static AIFunction GetFunction(Type toolsType, string name)
        => ((IReadOnlyList<AIFunction>)toolsType.GetMethod("CreateAIFunctions")!.Invoke(null, null)!).Single(f => f.Name == name);

    [Test]
    public async Task Save_AcceptsEnumNameInDto()
    {
        using var fixture = new Fixture();
        var save = GetFunction(ComplexModelToolsType, "save_complex_model");

        // The schema names enum values, which is what the arguments must accept.
        await Assert.That(save.JsonSchema.GetRawText()).Contains("\"Value10\"");

        // Microsoft.Extensions.AI's OpenAI client passes arguments as JsonElements.
        await save.InvokeAsync(new AIFunctionArguments
        {
            ["dto"] = JsonElement.Parse(ComplexModelDtoJson),
            Services = fixture.Services,
        });

        using var db = fixture.CreateDbContext();
        var saved = await db.ComplexModels.SingleAsync();
        await Assert.That(saved.Name).IsEqualTo("Widget");
        await Assert.That(saved.EnumPkId).IsEqualTo(EnumPkId.Value10);
    }

    [Test]
    public async Task Invoke_RunsEachCallInNewScopeAfterHook()
    {
        List<(IServiceProvider Services, object Target, AppDbContext Db)> hookCalls = [];
        using var fixture = new Fixture(new CoalesceOptions
        {
            OnAIToolExecuting = ctx =>
            {
                hookCalls.Add((ctx.ServiceProvider, ctx.Target, ctx.ServiceProvider.GetRequiredService<AppDbContext>()));
                return Task.CompletedTask;
            }
        });
        var save = GetFunction(ComplexModelToolsType, "save_complex_model");

        for (int i = 0; i < 2; i++)
        {
            await save.InvokeAsync(new AIFunctionArguments
            {
                ["dto"] = JsonElement.Parse(ComplexModelDtoJson),
                Services = fixture.Services,
            });
        }

        await Assert.That(hookCalls).Count().IsEqualTo(2);
        await Assert.That(hookCalls[0].Target.GetType()).IsEqualTo(ComplexModelToolsType);
        await Assert.That(hookCalls[0].Services).IsNotSameReferenceAs(fixture.Services);
        await Assert.That(hookCalls[0].Services).IsNotSameReferenceAs(hookCalls[1].Services);
        await Assert.That(hookCalls[0].Db).IsNotSameReferenceAs(hookCalls[1].Db);
        await Assert.That(hookCalls[0].Db).IsNotSameReferenceAs(fixture.Services.GetRequiredService<AppDbContext>());
    }

    [Test]
    public async Task AddCoalesceAITools_RegistersUniquelyNamedTools()
    {
        var services = new ServiceCollection();
        services.AddCoalesceAITools(CodeGenTestBase.WebAssembly.Value);
        using var serviceProvider = services.BuildServiceProvider();

        var names = serviceProvider.GetKeyedServices<AITool>(AIToolsBase.ServiceKey).Select(t => t.Name).ToList();

        // ComplexModel and ComplexModelDependent both have a SameMethodNameAsMethodOnDifferentType tool.
        await Assert.That(names).Contains("complex_model_same_method_name_as_method_on_different_type");
        await Assert.That(names).Contains("complex_model_dependent_same_method_name_as_method_on_different_type");
        await Assert.That(names).HasDistinctItems();
    }

    [Test]
    public async Task Invoke_PassesSingleArrayArgument()
    {
        using var fixture = new Fixture();
        var function = GetFunction(ComplexModelToolsType, "complex_model_method_with_string_array_parameter_and_return");

        var result = await function.InvokeAsync(new AIFunctionArguments
        {
            ["strings"] = JsonElement.Parse("""["a","b"]"""),
            Services = fixture.Services,
        });

        await Assert.That(((JsonElement)result!).GetProperty("Object").EnumerateArray().Select(e => e.GetString()))
            .IsEquivalentTo(["a", "b"]);
    }

    [Test]
    public async Task AddCoalesceAITools_IgnoresRepeatedCalls()
    {
        var services = new ServiceCollection();
        services.AddCoalesceAITools(CodeGenTestBase.WebAssembly.Value);
        var count = services.Count;

        services.AddCoalesceAITools(CodeGenTestBase.WebAssembly.Value);

        await Assert.That(services.Count).IsEqualTo(count);
    }

    [Test]
    public async Task CreateAIFunctions_SetsHintsAndApproval()
    {
        var functions = ((IReadOnlyList<AIFunction>)ComplexModelToolsType.GetMethod("CreateAIFunctions")!.Invoke(null, null)!)
            .ToDictionary(f => f.Name);

        var save = functions["save_complex_model"];
        await Assert.That(save).IsTypeOf<ApprovalRequiredAIFunction>();
        await Assert.That(save.AdditionalProperties[AIToolsBase.ReadOnlyHintKey]).IsEqualTo(false);
        await Assert.That(save.AdditionalProperties[AIToolsBase.DestructiveHintKey]).IsEqualTo(true);
        await Assert.That(save.AdditionalProperties[AIToolsBase.IdempotentHintKey]).IsEqualTo(false);
        await Assert.That(save.AdditionalProperties.ContainsKey(AIToolsBase.OpenWorldHintKey)).IsFalse();

        var delete = functions["delete_complex_model"];
        await Assert.That(delete).IsTypeOf<ApprovalRequiredAIFunction>();
        await Assert.That(delete.AdditionalProperties[AIToolsBase.DestructiveHintKey]).IsEqualTo(true);
        await Assert.That(delete.AdditionalProperties[AIToolsBase.IdempotentHintKey]).IsEqualTo(true);

        // Methods have only the hints set on their attribute.
        var staticMethod = functions["complex_model_method_with_string_array_parameter_and_return"];
        await Assert.That(staticMethod).IsNotTypeOf<ApprovalRequiredAIFunction>();
        await Assert.That(staticMethod.AdditionalProperties.Keys).IsEquivalentTo([AIToolsBase.ReadOnlyHintKey, AIToolsBase.IdempotentHintKey]);
        await Assert.That(staticMethod.AdditionalProperties[AIToolsBase.ReadOnlyHintKey]).IsEqualTo(true);

        await Assert.That(functions["complex_model_post_with_implicit_di_parameters"]).IsTypeOf<ApprovalRequiredAIFunction>();
        await Assert.That(functions["complex_model_method_with_optional_params"].AdditionalProperties).IsEmpty();
    }

    private sealed class Fixture : IDisposable
    {
        private readonly SqliteConnection _connection;
        private readonly DbContextOptions<AppDbContext> _dbOptions;
        private readonly ServiceProvider _rootProvider;
        private readonly IServiceScope _scope;

        public IServiceProvider Services => _scope.ServiceProvider;

        public Fixture(CoalesceOptions coalesceOptions = null)
        {
            // SQLite because the in-memory provider can't save ComplexModel's JSON columns.
            // Foreign keys off so the DTO needn't reference a real Test.
            _connection = new SqliteConnection("Filename=:memory:;Foreign Keys=False");
            _connection.Open();
            _dbOptions = new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options;
            using (var setupDb = CreateDbContext()) setupDb.Database.EnsureCreated();

            var user = new ClaimsPrincipal(new ClaimsIdentity("Test"));

            var services = new ServiceCollection();
            services.AddScoped(sp => new CrudContext(() => user, TimeZoneInfo.Utc, coalesceOptions: coalesceOptions, serviceProvider: sp));
            services.AddCoalesce(b => b.AddContext<AppDbContext>());
            services.AddScoped(_ => CreateDbContext());
            _rootProvider = services.BuildServiceProvider();
            _scope = _rootProvider.CreateScope();
        }

        public AppDbContext CreateDbContext() => new(_dbOptions);

        public void Dispose()
        {
            _scope.Dispose();
            _rootProvider.Dispose();
            _connection.Dispose();
        }
    }
}
