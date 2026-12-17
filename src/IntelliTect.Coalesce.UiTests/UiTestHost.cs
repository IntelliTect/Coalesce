using IntelliTect.Coalesce.Testing;
using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Microsoft.Playwright;
using System.Diagnostics;
using System.Runtime.CompilerServices;
using System.Security.Claims;
using System.Text.Encodings.Web;
using TUnit.Core.Interfaces;

namespace IntelliTect.Coalesce.UiTests;

/// <summary>Serves the UI test app and the generated API of the test target classes to Playwright browsers.</summary>
public class UiTestHost : IAsyncInitializer, IAsyncDisposable
{
    private SqliteConnection? _connection;
    private WebApplication? _app;
    private IPlaywright? _playwright;
    private readonly Dictionary<string, Task<IBrowser>> _browsers = [];

    public string BaseUrl { get; private set; } = "";

    public IServiceProvider Services => _app!.Services;

    public async Task InitializeAsync()
    {
        var appDir = Path.Combine(CodeGenTestBase.GetRepoRoot().FullName, "src", "IntelliTect.Coalesce.UiTests", "app");
        await RunAsync("pnpm", ["run", "build"], appDir);

        var builder = WebApplication.CreateBuilder();
        builder.WebHost.UseUrls("http://127.0.0.1:0");
        builder.Logging.SetMinimumLevel(LogLevel.Warning);
        // Not the EF in-memory provider: it can't query ComplexModel's JSON columns.
        // A shared-cache database gives each request its own connection; this one keeps the database alive.
        // Foreign keys are off because ComplexModel and Test have required foreign keys to each other.
        var connectionString = $"Data Source=ui-tests-{Guid.NewGuid()};Mode=Memory;Cache=Shared;Foreign Keys=False";
        _connection = new SqliteConnection(connectionString);
        _connection.Open();
        builder.Services.AddDbContext<AppDbContext>(db => db.UseSqlite(connectionString));
        builder.Services.AddCoalesce<AppDbContext>();
        builder.Services.AddMvc().AddApplicationPart(CodeGenTestBase.WebAssembly.Value);
        builder.Services
            .AddAuthentication(TestAuthHandler.Scheme)
            .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(TestAuthHandler.Scheme, null);
        builder.Services.AddAuthorization();

        var app = builder.Build();
        var dist = new PhysicalFileProvider(Path.Combine(appDir, "dist"));
        app.UseStaticFiles(new StaticFileOptions { FileProvider = dist });
        app.UseAuthentication();
        app.UseAuthorization();
        app.MapControllers();
        app.MapFallbackToFile("temporal/{**path}", "temporal.html", new StaticFileOptions { FileProvider = dist });
        app.MapFallbackToFile("index.html", new StaticFileOptions { FileProvider = dist });

        using (var scope = app.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            db.Database.EnsureCreated();
            db.ComplexModels.Add(new ComplexModel
            {
                ComplexModelId = 1,
                Name = "attachment.txt",
                ByteArrayProp = "hello"u8.ToArray(),
                SingleTestId = 1,
                // The enum has no member for 0, which the client rejects.
                StringEnum = StringSerializedEnum.FirstValue,
            });
            await db.SaveChangesAsync();
            // Rows for ComplexModel's required references, which its default data source joins.
            db.Add(new Testing.TargetClasses.Test { TestId = 1, ComplexModelId = 1 });
            db.Add(new EnumPk { EnumPkId = default });
            await db.SaveChangesAsync();
        }

        await app.StartAsync();
        _app = app;
        BaseUrl = app.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()!.Addresses.First();

        var exitCode = Microsoft.Playwright.Program.Main(["install", "chromium", "firefox", "webkit"]);
        if (exitCode != 0) throw new InvalidOperationException($"Playwright browser install exited with code {exitCode}.");
        _playwright = await Playwright.CreateAsync();
    }

    /// <summary>Runs <paramref name="test"/> in a new page, saving a Playwright trace to bin/.../playwright-traces if it throws.</summary>
    public async Task WithPageAsync(string browserName, Func<IPage, Task> test, string? timezoneId = null, [CallerMemberName] string testName = "")
    {
        Task<IBrowser> browser;
        lock (_browsers)
        {
            if (!_browsers.TryGetValue(browserName, out browser!))
            {
                _browsers[browserName] = browser = _playwright![browserName].LaunchAsync();
            }
        }

        await using var context = await (await browser).NewContextAsync(new()
        {
            BaseURL = BaseUrl,
            AcceptDownloads = true,
            ViewportSize = new() { Width = 1400, Height = 900 },
            TimezoneId = timezoneId,
        });
        await context.Tracing.StartAsync(new() { Screenshots = true, Snapshots = true });

        try
        {
            await test(await context.NewPageAsync());
            await context.Tracing.StopAsync();
        }
        catch
        {
            await context.Tracing.StopAsync(new()
            {
                Path = Path.Combine(AppContext.BaseDirectory, "playwright-traces", $"{testName}-{browserName}.zip"),
            });
            throw;
        }
    }

    public async ValueTask DisposeAsync()
    {
        foreach (var browser in _browsers.Values)
        {
            // A browser that failed to launch has nothing to close.
            if (browser.IsCompletedSuccessfully) await browser.Result.CloseAsync();
        }
        _playwright?.Dispose();
        if (_app is not null) await _app.DisposeAsync();
        _connection?.Dispose();
    }

    private static async Task RunAsync(string program, string[] args, string workingDirectory)
    {
        // pnpm is a .cmd on Windows, which can't be started directly with redirected output.
        var start = new ProcessStartInfo(OperatingSystem.IsWindows() ? "cmd" : program)
        {
            WorkingDirectory = workingDirectory,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
        };
        if (OperatingSystem.IsWindows())
        {
            start.ArgumentList.Add("/c");
            start.ArgumentList.Add(program);
        }
        foreach (var arg in args) start.ArgumentList.Add(arg);

        using var process = Process.Start(start)!;
        var stdout = process.StandardOutput.ReadToEndAsync();
        var stderr = process.StandardError.ReadToEndAsync();
        await process.WaitForExitAsync();

        if (process.ExitCode != 0)
        {
            throw new InvalidOperationException(
                $"`{program} {string.Join(' ', args)}` exited with code {process.ExitCode}:\n{await stdout}\n{await stderr}");
        }
    }

    private class TestAuthHandler(
        IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder
    ) : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
    {
        public const string Scheme = "Test";

        protected override Task<AuthenticateResult> HandleAuthenticateAsync()
        {
            var identity = new ClaimsIdentity(
                [new Claim(ClaimTypes.Name, "test"), new Claim(ClaimTypes.Role, "Admin")],
                Scheme);
            return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(identity), Scheme)));
        }
    }
}

/// <summary>Runs a test once in each Playwright browser.</summary>
public class BrowsersAttribute : DataSourceGeneratorAttribute<string>
{
    protected override IEnumerable<Func<string>> GenerateDataSources(DataGeneratorMetadata dataGeneratorMetadata)
    {
        yield return () => "chromium";
        yield return () => "firefox";
        yield return () => "webkit";
    }
}
