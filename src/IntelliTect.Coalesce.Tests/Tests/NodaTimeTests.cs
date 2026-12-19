using IntelliTect.Coalesce.Api;
using IntelliTect.Coalesce.DataAnnotations;
using IntelliTect.Coalesce.Testing.Fixtures;
using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using IntelliTect.Coalesce.Testing.Util;
using IntelliTect.Coalesce.TypeDefinition;
using IntelliTect.Coalesce.TypeDefinition.Enums;
using Microsoft.CodeAnalysis;
using Microsoft.EntityFrameworkCore;
using NodaTime;
using Testcontainers.PostgreSql;

namespace IntelliTect.Coalesce.Tests;

public class NodaTimeTypeTests
{
    public static IEnumerable<Func<(Type Type, TemporalType? Expected)>> Types()
    {
        yield return () => (typeof(Instant), TemporalType.Instant);
        yield return () => (typeof(Instant?), TemporalType.Instant);
        yield return () => (typeof(OffsetDateTime), null);
        yield return () => (typeof(ZonedDateTime), null);
        yield return () => (typeof(LocalDateTime), TemporalType.PlainDateTime);
        yield return () => (typeof(LocalDate), TemporalType.PlainDate);
        yield return () => (typeof(LocalTime), TemporalType.PlainTime);
        yield return () => (typeof(Duration), null);
        yield return () => (typeof(OffsetDate), null);
        yield return () => (typeof(Period), null);
        yield return () => (typeof(DateTimeZone), null);
        yield return () => (typeof(DateInterval), null);
    }

    [Test]
    [MethodDataSource(nameof(Types))]
    public async Task TemporalType_Reflection(Type type, TemporalType? expected)
    {
        await AssertType(new ReflectionTypeViewModel(type), type, expected);
    }

    [Test]
    [MethodDataSource(nameof(Types))]
    public async Task TemporalType_Symbol(Type type, TemporalType? expected)
    {
        var compilation = ReflectionRepositoryFactory.GetCompilation([]);
        var underlying = Nullable.GetUnderlyingType(type);
        ITypeSymbol symbol = compilation.GetTypeByMetadataName((underlying ?? type).FullName!)!;
        if (underlying is not null)
        {
            symbol = compilation.GetSpecialType(SpecialType.System_Nullable_T).Construct(symbol);
        }

        await AssertType(new SymbolTypeViewModel(symbol), type, expected);
    }

    [Test]
    public async Task CollectionOfNodaTimeValues_IsCollection()
    {
        var vm = new ReflectionTypeViewModel(typeof(List<LocalDate>));

        await Assert.That(vm.TsTypeKind).IsEqualTo(TypeDiscriminator.Collection);
        await Assert.That(vm.PureType.TemporalType).IsEqualTo(TemporalType.PlainDate);
    }

    private static async Task AssertType(TypeViewModel vm, Type type, TemporalType? expected)
    {
        await Assert.That(vm.TemporalType).IsEqualTo(expected);
        await Assert.That(vm.TsTypeKind).IsEqualTo(expected is null ? TypeDiscriminator.Unknown : TypeDiscriminator.Date);
        await Assert.That(vm.IsUtcOnly).IsEqualTo((Nullable.GetUnderlyingType(type) ?? type) == typeof(Instant));
    }
}

public class NodaTimeEntity
{
    public int Id { get; set; }

    [Search] public Instant Instant { get; set; }
    [Search] public Instant? InstantNullable { get; set; }
    [Search] public LocalDateTime LocalDateTime { get; set; }
    [Search] public LocalDate LocalDate { get; set; }
    public LocalTime LocalTime { get; set; }

    /// <summary>2017-08-02 12:34:56 in UTC-7.</summary>
    public static NodaTimeEntity Create()
    {
        var moment = Instant.FromUtc(2017, 8, 2, 19, 34, 56);
        var local = moment.InZone(DateTimeZone.ForOffset(Offset.FromHours(-7)));
        return new()
        {
            Instant = moment,
            InstantNullable = moment,
            LocalDateTime = local.LocalDateTime,
            LocalDate = local.Date,
            LocalTime = local.TimeOfDay,
        };
    }
}

public class NodaTimeDbContext(DbContextOptions<NodaTimeDbContext> options) : DbContext(options)
{
    public DbSet<NodaTimeEntity> Entities => Set<NodaTimeEntity>();
}

/// <summary>List filters and search on NodaTime properties.</summary>
public abstract class NodaTimeQueryTests : TestDbContextFixture
{
    protected abstract Task<IQueryable<NodaTimeEntity>> GetQuery();

    private StandardDataSource<NodaTimeEntity, AppDbContext> Source(int utcOffsetHours)
    {
        CrudContext.TimeZone = TimeZoneInfo.CreateCustomTimeZone("test", TimeSpan.FromHours(utcOffsetHours), "test", "test");
        return new StandardDataSource<NodaTimeEntity, AppDbContext>(CrudContext);
    }

    public static IEnumerable<Func<(string Prop, string Value, int UtcOffsetHours, bool Matches)>> FilterCases()
    {
        foreach (var prop in new[] { "instant", "instantNullable" })
        {
            yield return () => (prop, "2017-08-02", -7, true);
            yield return () => (prop, "2017-08-02", 7, false);
            yield return () => (prop, "2017-08-02T12:34:56", -7, true);
            yield return () => (prop, "2017-08-02T19:34:56Z", 5, true);
            yield return () => (prop, "2017-08-02T12:34:57", -7, false);
        }
        yield return () => ("instantNullable", "null", -7, false);
        yield return () => ("localDateTime", "2017-08-02", 0, true);
        yield return () => ("localDateTime", "2017-08-02T12:34:56", 0, true);
        yield return () => ("localDateTime", "2017-08-03", 0, false);
        yield return () => ("localDate", "2017-08-02", 0, true);
        yield return () => ("localDate", "2017-08-03", 0, false);
        yield return () => ("localDate", "8/2/2017", 0, true);
        yield return () => ("localTime", "12:34:56", 0, true);
        yield return () => ("localTime", "12:34:56 PM", 0, true);
        yield return () => ("localTime", "12:34:57", 0, false);
    }

    [Test]
    [MethodDataSource(nameof(FilterCases))]
    public async Task ListFilter(string prop, string value, int utcOffsetHours, bool matches)
    {
        var filter = new FilterParameters();
        filter.Filter[prop] = value;
        var query = Source(utcOffsetHours).ApplyListFiltering(await GetQuery(), filter);

        await Assert.That(query.Count()).IsEqualTo(matches ? 1 : 0);
    }

    [Test]
    [Arguments("2017-08-02", -7, true)]
    [Arguments("2017-08", -7, true)]
    [Arguments("8/2/2017", -7, true)]
    [Arguments("2017-08-03", -7, false)]
    // LocalDateTime and LocalDate don't depend on the time zone.
    [Arguments("2017-08-02T12:34", 12, true)]
    public async Task Search(string term, int utcOffsetHours, bool matches)
    {
        var query = Source(utcOffsetHours).ApplyListSearchTerm(await GetQuery(), new FilterParameters { Search = term });

        await Assert.That(query.Count()).IsEqualTo(matches ? 1 : 0);
    }

}

[InheritsTests]
public class NodaTimeLinqQueryTests : NodaTimeQueryTests
{
    protected override Task<IQueryable<NodaTimeEntity>> GetQuery()
        => Task.FromResult(new[] { NodaTimeEntity.Create() }.AsQueryable());
}

/// <summary>A database of one <see cref="NodaTimeEntity"/>, created on first use.</summary>
public abstract class NodaTimeDatabase : IAsyncDisposable
{
    private Task<DbContextOptions<NodaTimeDbContext>> options;
    private readonly SemaphoreSlim initLock = new(1, 1);

    protected abstract Task<DbContextOptions<NodaTimeDbContext>> Create();

    public async Task<NodaTimeDbContext> GetContext()
    {
        await initLock.WaitAsync();
        try
        {
            options ??= Init();
        }
        finally
        {
            initLock.Release();
        }
        return new NodaTimeDbContext(await options);
    }

    private async Task<DbContextOptions<NodaTimeDbContext>> Init()
    {
        var opts = await Create();
        await using var db = new NodaTimeDbContext(opts);
        db.Add(NodaTimeEntity.Create());
        await db.SaveChangesAsync();
        return opts;
    }

    public virtual ValueTask DisposeAsync() => ValueTask.CompletedTask;
}

public class PostgresNodaTimeDatabase : NodaTimeDatabase
{
    private PostgreSqlContainer container;

    protected override async Task<DbContextOptions<NodaTimeDbContext>> Create()
    {
        try
        {
            // Build() throws DockerUnavailableException too.
            container = new PostgreSqlBuilder("postgres:17-alpine").Build();
            await container.StartAsync();
        }
        catch (Exception ex) when (Environment.GetEnvironmentVariable("CI") is null && ex is DotNet.Testcontainers.Builders.DockerUnavailableException)
        {
            Skip.Test(ex.Message);
        }

        var options = new DbContextOptionsBuilder<NodaTimeDbContext>()
            .UseNpgsql(container.GetConnectionString(), o => o.UseNodaTime())
            .Options;
        await using var db = new NodaTimeDbContext(options);
        await db.Database.EnsureCreatedAsync();
        return options;
    }

    public override async ValueTask DisposeAsync()
    {
        if (container is not null) await container.DisposeAsync();
    }
}

public class SqlServerNodaTimeDatabase : NodaTimeDatabase
{
    protected override Task<DbContextOptions<NodaTimeDbContext>> Create()
    {
        var options = new DbContextOptionsBuilder<NodaTimeDbContext>()
            .UseSqlServer(SqlServerTestDatabase.ConnectionString("CoalesceNodaTime"), o => o.UseNodaTime())
            .Options;
        using var db = new NodaTimeDbContext(options);
        SqlServerTestDatabase.Recreate(db);
        return Task.FromResult(options);
    }
}

[InheritsTests]
[ClassDataSource<PostgresNodaTimeDatabase>(Shared = SharedType.PerTestSession)]
public class NodaTimePostgresQueryTests(PostgresNodaTimeDatabase database) : NodaTimeQueryTests
{
    protected override async Task<IQueryable<NodaTimeEntity>> GetQuery() => (await database.GetContext()).Entities;
}

[InheritsTests]
[ClassDataSource<SqlServerNodaTimeDatabase>(Shared = SharedType.PerTestSession)]
public class NodaTimeSqlServerQueryTests(SqlServerNodaTimeDatabase database) : NodaTimeQueryTests
{
    protected override async Task<IQueryable<NodaTimeEntity>> GetQuery() => (await database.GetContext()).Entities;
}
