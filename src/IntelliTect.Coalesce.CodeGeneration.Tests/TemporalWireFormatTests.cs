using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ApplicationParts;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using System.Globalization;
using System.Net.Http.Json;
using System.Reflection;
using TypeInfo = System.Reflection.TypeInfo;

namespace IntelliTect.Coalesce.CodeGeneration.Tests;

[Route("temporal")]
public class TemporalWireFormatController : Controller
{
    public record Values(DateOnly DateOnly, TimeOnly TimeOnly, DateTime DateTime, DateTimeOffset DateTimeOffset);

    [HttpPost("json")]
    public string Json([FromBody] Values v) => Format(v);

    [HttpGet("query")]
    public string Query([FromQuery] DateOnly dateOnly, [FromQuery] TimeOnly timeOnly, [FromQuery] DateTime dateTime, [FromQuery] DateTimeOffset dateTimeOffset)
        => Format(new(dateOnly, timeOnly, dateTime, dateTimeOffset));

    [HttpPost("form")]
    public string Form([FromForm] DateOnly dateOnly, [FromForm] TimeOnly timeOnly, [FromForm] DateTime dateTime, [FromForm] DateTimeOffset dateTimeOffset)
        => Format(new(dateOnly, timeOnly, dateTime, dateTimeOffset));

    [HttpPost("timespan/json")]
    public string TimeSpanJson([FromBody] TimeSpanValue v) => v.Value.ToString("c", CultureInfo.InvariantCulture);

    [HttpGet("timespan/query")]
    public string TimeSpanQuery([FromQuery] TimeSpan value) => value.ToString("c", CultureInfo.InvariantCulture);

    public record TimeSpanValue(TimeSpan Value);

    [HttpGet("route/{id}")]
    public string Route(DateOnly id) => id.ToString("O", CultureInfo.InvariantCulture);

    private static string Format(Values v) => string.Join(" | ",
        v.DateOnly.ToString("O", CultureInfo.InvariantCulture),
        v.TimeOnly.ToString("O", CultureInfo.InvariantCulture),
        v.DateTime.ToString("O", CultureInfo.InvariantCulture) + " " + v.DateTime.Kind,
        v.DateTimeOffset.ToString("O", CultureInfo.InvariantCulture));
}

/// <summary>
/// The strings that coalesce-vue's <c>temporalToJSON</c> sends, which test/temporal.spec.ts in coalesce-vue pins,
/// read back by ASP.NET Core the way generated controllers read them.
/// </summary>
public class TemporalWireFormatTests
{
    public static IEnumerable<Func<(string DateOnly, string TimeOnly, string DateTime, string DateTimeOffset, string Expected)>> Cases()
    {
        yield return () => (
            "2024-01-03", "08:20:00", "2024-01-03T08:20:00", "2024-01-03T08:20:00-07:00",
            "2024-01-03 | 08:20:00.0000000 | 2024-01-03T08:20:00.0000000 Unspecified | 2024-01-03T08:20:00.0000000-07:00");
        yield return () => (
            "2024-01-03", "08:20:30.1234567", "2024-01-03T08:20:30.1234567", "2024-01-03T08:20:30.1234567+09:00",
            "2024-01-03 | 08:20:30.1234567 | 2024-01-03T08:20:30.1234567 Unspecified | 2024-01-03T08:20:30.1234567+09:00");
        // DateTimeOffset.MinValue and MaxValue, which the client sends in UTC.
        yield return () => (
            "0001-01-01", "00:00:00", "0001-01-01T00:00:00", "0001-01-01T00:00:00Z",
            "0001-01-01 | 00:00:00.0000000 | 0001-01-01T00:00:00.0000000 Unspecified | 0001-01-01T00:00:00.0000000+00:00");
        yield return () => (
            "9999-12-31", "23:59:59.9999999", "9999-12-31T23:59:59.9999999", "9999-12-31T23:59:59.9999999Z",
            "9999-12-31 | 23:59:59.9999999 | 9999-12-31T23:59:59.9999999 Unspecified | 9999-12-31T23:59:59.9999999+00:00");
    }

    [Test]
    [MethodDataSource(nameof(Cases))]
    public async Task JsonBody(string dateOnly, string timeOnly, string dateTime, string dateTimeOffset, string expected)
    {
        var res = await GetClient().PostAsJsonAsync("/temporal/json", new { dateOnly, timeOnly, dateTime, dateTimeOffset });

        await Assert.That(await res.Content.ReadAsStringAsync()).IsEqualTo(expected);
    }

    [Test]
    [MethodDataSource(nameof(Cases))]
    public async Task QueryString(string dateOnly, string timeOnly, string dateTime, string dateTimeOffset, string expected)
    {
        var query = string.Join("&", new[]
        {
            ("dateOnly", dateOnly), ("timeOnly", timeOnly), ("dateTime", dateTime), ("dateTimeOffset", dateTimeOffset),
        }.Select(p => p.Item1 + "=" + Uri.EscapeDataString(p.Item2)));

        var res = await GetClient().GetStringAsync("/temporal/query?" + query);

        await Assert.That(res).IsEqualTo(expected);
    }

    [Test]
    [MethodDataSource(nameof(Cases))]
    public async Task Form(string dateOnly, string timeOnly, string dateTime, string dateTimeOffset, string expected)
    {
        var res = await GetClient().PostAsync("/temporal/form", new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["dateOnly"] = dateOnly,
            ["timeOnly"] = timeOnly,
            ["dateTime"] = dateTime,
            ["dateTimeOffset"] = dateTimeOffset,
        }));

        await Assert.That(await res.Content.ReadAsStringAsync()).IsEqualTo(expected);
    }

    [Test]
    [Arguments("2024-01-03")]
    [Arguments("0001-01-01")]
    [Arguments("9999-12-31")]
    public async Task RouteKey(string key)
    {
        var res = await GetClient().GetStringAsync("/temporal/route/" + key);

        await Assert.That(res).IsEqualTo(key);
    }

    // These are the strings that coalesce-vue's durationToJSON sends.
    [Test]
    [Arguments("00:00:00")]
    [Arguments("01:30:00")]
    [Arguments("-01:00:00")]
    [Arguments("1.02:03:04.5000000")]
    [Arguments("00:00:00.0000001")]
    [Arguments("10675199.02:48:05.4775807")]
    [Arguments("-10675199.02:48:05.4775808")]
    public async Task TimeSpanValues(string value)
    {
        var json = await GetClient().PostAsJsonAsync("/temporal/timespan/json", new { value });
        await Assert.That(await json.Content.ReadAsStringAsync()).IsEqualTo(value);

        var query = await GetClient().GetStringAsync("/temporal/timespan/query?value=" + Uri.EscapeDataString(value));
        await Assert.That(query).IsEqualTo(value);
    }

    private static HttpClient GetClient()
    {
        var builder = WebApplication.CreateBuilder();
        builder.WebHost.UseTestServer();
        builder.Services.AddDbContext<AppDbContext>(db => db.UseInMemoryDatabase(Guid.NewGuid().ToString()));
        builder.Services.AddCoalesce<AppDbContext>();
        builder.Services.AddMvc()
            .ConfigureApplicationPartManager(apm => apm.ApplicationParts.Add(new TypesPart(typeof(TemporalWireFormatController))));

        var app = builder.Build();
        app.MapControllers();
        app.Start();
        return app.GetTestClient();
    }

    private class TypesPart(params Type[] types) : ApplicationPart, IApplicationPartTypeProvider
    {
        public override string Name => string.Join(", ", Types.Select(t => t.FullName));

        public IEnumerable<TypeInfo> Types { get; } = types.Select(t => t.GetTypeInfo());
    }
}
