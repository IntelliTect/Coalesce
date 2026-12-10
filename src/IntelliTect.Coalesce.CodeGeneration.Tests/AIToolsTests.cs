#pragma warning disable MEAI001 // ApprovalRequiredAIFunction
using IntelliTect.Coalesce.Api;
using IntelliTect.Coalesce.Api.DataSources;
using IntelliTect.Coalesce.Testing;
using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using IntelliTect.Coalesce.Testing.Util;
using IntelliTect.Coalesce.TypeDefinition;
using IntelliTect.Coalesce.Validation;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.DependencyInjection;
using System.Reflection;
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
    public async Task AddCoalesceAITools_UsesTypesThatLoaded()
    {
        var services = new ServiceCollection();
        services.AddCoalesceAITools(new TypeLoadFailingAssembly(ComplexModelToolsType, null));
        using var serviceProvider = services.BuildServiceProvider();

        var names = serviceProvider.GetKeyedServices<AITool>(AIToolsBase.ServiceKey).Select(t => t.Name).ToList();

        await Assert.That(names).Contains("save_complex_model");
    }

    [Test]
    public async Task Validation_RejectsUnsupportedAIToolSettings()
    {
        // Compiled here, so that the symbol discovery used by other tests doesn't find these invalid models.
        var compilation = ReflectionRepositoryFactory.GetCompilation([CSharpSyntaxTree.ParseText("""
            using IntelliTect.Coalesce;
            using IntelliTect.Coalesce.Api.DataSources;
            using Microsoft.EntityFrameworkCore;

            namespace AIToolValidation;

            [Coalesce]
            public class AppDbContext : DbContext
            {
                public DbSet<HintOnClass> HintOnClass { get; set; }
            }

            [AITool("Has hints", SaveEnabled = true, ReadOnly = true)]
            public class HintOnClass
            {
                public int Id { get; set; }

                [AITool("Needs approval", RequireApproval = true)]
                public class ApprovalDataSource(CrudContext<AppDbContext> context)
                    : StandardDataSource<HintOnClass, AppDbContext>(context);
            }
            """)]);

        var repository = new ReflectionRepository();
        repository.DiscoverCoalescedTypes([new SymbolTypeViewModel(repository, compilation.GetTypeByMetadataName("AIToolValidation.AppDbContext")!)]);

        var errors = string.Join(Environment.NewLine, ValidateContext.Validate(repository).Where(r => r.IsError).Select(r => r.Message));

        await Assert.That(errors).Contains("AIToolAttribute on AIToolValidation.HintOnClass can't set ReadOnly");
        await Assert.That(errors).Contains("ApprovalDataSource can't set RequireApproval");
    }

    [Test]
    public async Task CreateAIFunctions_SetsHintsAndApproval()
    {
        var functions = ((IReadOnlyList<AIFunction>)ComplexModelToolsType.GetMethod("CreateAIFunctions")!.Invoke(null, null)!)
            .ToDictionary(f => f.Name);

        var save = functions["save_complex_model"];
        await Assert.That(save).IsTypeOf<ApprovalRequiredAIFunction>();
        await Assert.That((bool?)save.AdditionalProperties[AIToolsBase.ReadOnlyHintKey]).IsFalse();
        await Assert.That((bool?)save.AdditionalProperties[AIToolsBase.DestructiveHintKey]).IsTrue();
        await Assert.That((bool?)save.AdditionalProperties[AIToolsBase.IdempotentHintKey]).IsFalse();
        await Assert.That(save.AdditionalProperties.ContainsKey(AIToolsBase.OpenWorldHintKey)).IsFalse();

        var delete = functions["delete_complex_model"];
        await Assert.That(delete).IsTypeOf<ApprovalRequiredAIFunction>();
        await Assert.That((bool?)delete.AdditionalProperties[AIToolsBase.DestructiveHintKey]).IsTrue();
        await Assert.That((bool?)delete.AdditionalProperties[AIToolsBase.IdempotentHintKey]).IsTrue();

        // Methods have only the hints set on their attribute.
        var staticMethod = functions["complex_model_method_with_string_array_parameter_and_return"];
        await Assert.That(staticMethod).IsNotTypeOf<ApprovalRequiredAIFunction>();
        await Assert.That(staticMethod.AdditionalProperties.Keys).IsEquivalentTo([AIToolsBase.ReadOnlyHintKey, AIToolsBase.IdempotentHintKey]);
        await Assert.That((bool?)staticMethod.AdditionalProperties[AIToolsBase.ReadOnlyHintKey]).IsTrue();

        await Assert.That(functions["complex_model_post_with_implicit_di_parameters"]).IsTypeOf<ApprovalRequiredAIFunction>();
        await Assert.That(functions["complex_model_method_with_optional_params"].AdditionalProperties).IsEmpty();
    }

    [Test]
    public async Task CrudFunctions_SetIncludes()
    {
        var recorder = new IncludesRecorder();
        using var fixture = new Fixture(configure: (services, builder) =>
        {
            services.AddSingleton(recorder);
            builder.UseDefaultDataSource(typeof(IncludesRecordingDataSource<,>));
        });

        await GetFunction(ComplexModelToolsType, "list_complex_model").InvokeAsync(new AIFunctionArguments
        {
            ["search"] = "",
            ["page"] = 1,
            ["countOnly"] = false,
            ["fields"] = JsonElement.Parse("[]"),
            Services = fixture.Services,
        });
        await Assert.That(recorder.Includes).IsEquivalentTo([KnownIncludes.AIList]);

        recorder.Includes.Clear();
        await GetFunction(ComplexModelToolsType, "get_complex_model").InvokeAsync(new AIFunctionArguments
        {
            ["complexModelId"] = 1,
            Services = fixture.Services,
        });
        await Assert.That(recorder.Includes).IsEquivalentTo([KnownIncludes.AIGet]);

        recorder.Includes.Clear();
        await GetFunction(ComplexModelToolsType, "save_complex_model").InvokeAsync(new AIFunctionArguments
        {
            ["dto"] = JsonElement.Parse(ComplexModelDtoJson),
            Services = fixture.Services,
        });
        await Assert.That(recorder.Includes.Distinct()).IsEquivalentTo([KnownIncludes.AIGet]);
    }

    [Test]
    public async Task ListFunction_NamesPropertiesItLeavesOut()
    {
        var functions = ((IReadOnlyList<AIFunction>)ComplexModelToolsType.GetMethod("CreateAIFunctions")!.Invoke(null, null)!)
            .ToDictionary(f => f.Name);

        var list = functions["list_complex_model"];
        await Assert.That(list.Description).EndsWith("Results leave out ByteArrayProp, which get_complex_model returns.");

        var parameters = list.JsonSchema.GetProperty("properties");
        var fields = parameters.GetProperty("fields").GetProperty("description").GetString();
        await Assert.That(fields).Contains("Name");
        await Assert.That(fields).DoesNotContain("ByteArrayProp");

        var search = parameters.GetProperty("search").GetProperty("description").GetString();
        await Assert.That(search).Contains("StringSearchedEqualsInsensitive");
        await Assert.That(search).DoesNotContain("StringSearchedEqualsNatural");

        await Assert.That(functions["get_complex_model"].Description).DoesNotContain("leave out");
    }

    [Test]
    public async Task Results_LeaveOutExcludedAndNullProperties()
    {
        using var fixture = new Fixture();
        using (var db = fixture.CreateDbContext())
        {
            // Required navigations, which the default data source loads with inner joins.
            db.Tests.Add(new() { TestId = 1, ComplexModelId = 1 });
            db.EnumPks.Add(new() { EnumPkId = EnumPkId.Value10 });
            await db.SaveChangesAsync();
        }

        var saved = (JsonElement)(await GetFunction(ComplexModelToolsType, "save_complex_model").InvokeAsync(new AIFunctionArguments
        {
            ["dto"] = JsonElement.Parse("""{"Name":"Widget","ByteArrayProp":"AQI=","EnumPkId":"Value10","SingleTestId":1,"NonNullNonZeroInt":1}"""),
            Services = fixture.Services,
        }))!;
        var id = saved.GetProperty("Object").GetProperty("ComplexModelId").GetInt32();

        var item = ((JsonElement)(await GetFunction(ComplexModelToolsType, "get_complex_model").InvokeAsync(new AIFunctionArguments
        {
            ["complexModelId"] = id,
            Services = fixture.Services,
        }))!).GetProperty("Object");
        await Assert.That(item.GetProperty("ByteArrayProp").GetString()).IsEqualTo("AQI=");
        await Assert.That(item.TryGetProperty("String", out _)).IsFalse();

        var listItem = ((JsonElement)(await GetFunction(ComplexModelToolsType, "list_complex_model").InvokeAsync(new AIFunctionArguments
        {
            ["search"] = "",
            ["page"] = 1,
            ["countOnly"] = false,
            ["fields"] = JsonElement.Parse("[]"),
            Services = fixture.Services,
        }))!).GetProperty("List")[0];
        await Assert.That(listItem.GetProperty("Name").GetString()).IsEqualTo("Widget");
        await Assert.That(listItem.TryGetProperty("ByteArrayProp", out _)).IsFalse();
    }

    private sealed class IncludesRecorder
    {
        public List<string> Includes { get; } = [];
    }

    private sealed class IncludesRecordingDataSource<T, TContext>(CrudContext<TContext> context, IncludesRecorder recorder)
        : StandardDataSource<T, TContext>(context)
        where T : class
        where TContext : DbContext
    {
        public override IQueryable<T> GetQuery(IDataSourceParameters parameters)
        {
            recorder.Includes.Add(parameters.Includes);
            return base.GetQuery(parameters);
        }
    }

    private sealed class Fixture : IDisposable
    {
        private readonly SqliteConnection _connection;
        private readonly DbContextOptions<AppDbContext> _dbOptions;
        private readonly ServiceProvider _rootProvider;
        private readonly IServiceScope _scope;

        public IServiceProvider Services => _scope.ServiceProvider;

        public Fixture(CoalesceOptions coalesceOptions = null, Action<IServiceCollection, CoalesceServiceBuilder> configure = null)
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
            services.AddCoalesce(b =>
            {
                b.AddContext<AppDbContext>();
                configure?.Invoke(services, b);
            });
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

    private sealed class TypeLoadFailingAssembly(params Type[] loadedTypes) : Assembly
    {
        public override Type[] GetTypes() => throw new ReflectionTypeLoadException(loadedTypes, [new TypeLoadException()]);
    }
}
