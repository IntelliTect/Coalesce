using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ApplicationParts;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using NodaTime;
using NodaTime.Serialization.SystemTextJson;
using System.Net.Http.Json;
using System.Reflection;
using TypeInfo = System.Reflection.TypeInfo;

namespace IntelliTect.Coalesce.CodeGeneration.Tests;

[Route("nodatime")]
public class NodaTimeWireFormatController : Controller
{
    public record Values(LocalDate LocalDate, LocalTime LocalTime, LocalDateTime LocalDateTime, Instant Instant);

    [HttpPost("json")]
    public string Json([FromBody] Values v) => Format(v);

    [HttpGet("query")]
    public string Query([FromQuery] LocalDate localDate, [FromQuery] LocalTime localTime, [FromQuery] LocalDateTime localDateTime, [FromQuery] Instant instant)
        => Format(new(localDate, localTime, localDateTime, instant));

    private static string Format(Values v) => string.Join(" | ", v.LocalDate.ToString("uuuu-MM-dd", null), v.LocalTime.ToString("HH:mm:ss.FFFFFFFFF", null), v.LocalDateTime.ToString("uuuu-MM-ddTHH:mm:ss.FFFFFFFFF", null), v.Instant);
}

/// <summary>
/// The strings that coalesce-vue sends for NodaTime types, in Date mode and with Temporal,
/// read back by ASP.NET Core with NodaTime's System.Text.Json converters.
/// </summary>
public class NodaTimeWireFormatTests
{
    public static IEnumerable<Func<(string LocalDate, string LocalTime, string LocalDateTime, string Instant, string Expected)>> Cases()
    {
        // Temporal
        yield return () => (
            "2024-01-03", "08:20:00", "2024-01-03T08:20:00", "2024-01-03T15:20:00Z",
            "2024-01-03 | 08:20:00 | 2024-01-03T08:20:00 | 2024-01-03T15:20:00Z");
        yield return () => (
            "2024-01-03", "08:20:30.1234567", "2024-01-03T08:20:30.1234567", "2024-01-03T15:20:30.1234567Z",
            "2024-01-03 | 08:20:30.1234567 | 2024-01-03T08:20:30.1234567 | 2024-01-03T15:20:30Z");
        // Date
        yield return () => (
            "2024-01-03", "08:20:00.000", "2024-01-03T08:20:00.000", "2024-01-03T15:20:00.000Z",
            "2024-01-03 | 08:20:00 | 2024-01-03T08:20:00 | 2024-01-03T15:20:00Z");
    }

    [Test]
    [MethodDataSource(nameof(Cases))]
    public async Task JsonBody(string localDate, string localTime, string localDateTime, string instant, string expected)
    {
        var res = await GetClient().PostAsJsonAsync("/nodatime/json", new { localDate, localTime, localDateTime, instant });

        await Assert.That(await res.Content.ReadAsStringAsync()).IsEqualTo(expected);
    }

    [Test]
    [MethodDataSource(nameof(Cases))]
    public async Task QueryString(string localDate, string localTime, string localDateTime, string instant, string expected)
    {
        var query = string.Join("&", new[]
        {
            ("localDate", localDate), ("localTime", localTime), ("localDateTime", localDateTime), ("instant", instant),
        }.Select(p => p.Item1 + "=" + Uri.EscapeDataString(p.Item2)));

        var res = await GetClient().GetStringAsync("/nodatime/query?" + query);

        await Assert.That(res).IsEqualTo(expected);
    }

    private static HttpClient GetClient()
    {
        var builder = WebApplication.CreateBuilder();
        builder.WebHost.UseTestServer();
        builder.Services.AddDbContext<AppDbContext>(db => db.UseInMemoryDatabase(Guid.NewGuid().ToString()));
        builder.Services.AddCoalesce<AppDbContext>();
        builder.Services.AddMvc()
            .AddJsonOptions(o => o.JsonSerializerOptions.ConfigureForNodaTime(DateTimeZoneProviders.Tzdb))
            .ConfigureApplicationPartManager(apm => apm.ApplicationParts.Add(new TypesPart(typeof(NodaTimeWireFormatController))));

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
