using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Playwright;
using static Microsoft.Playwright.Assertions;

namespace IntelliTect.Coalesce.UiTests;

/// <summary>
/// The app at /temporal uses test targets generated with <c>"useTemporal": true</c>,
/// and loads a Temporal polyfill for browsers without Temporal.
/// </summary>
[Explicit]
[ClassDataSource<UiTestHost>(Shared = SharedType.PerTestSession)]
public class TemporalUiTests(UiTestHost host)
{
    private const string TimeZone = "America/Denver";

    // Each browser gets its own rows, since the browsers run at the same time.
    private static int RowId(string browser) => browser switch
    {
        "chromium" => 101,
        "firefox" => 102,
        _ => 103,
    };

    [Test, Browsers]
    public Task AdminEditor_EditsAndSavesEachTemporalType(string browser) => host.WithPageAsync(browser, async page =>
    {
        var id = RowId(browser);
        await SeedAsync(new ComplexModel
        {
            ComplexModelId = id,
            Name = "temporal",
            SingleTestId = 1,
            StringEnum = StringSerializedEnum.FirstValue,
            // Autosave skips a model that fails validation.
            NonNullNonZeroInt = 1,
            SystemDateOnly = new DateOnly(2024, 1, 3),
            SystemTimeOnly = new TimeOnly(8, 20),
            DateTime = new DateTime(2024, 1, 3, 8, 20, 0),
            // 8:20 AM in America/Denver.
            DateTimeOffset = new DateTimeOffset(2024, 1, 3, 15, 20, 0, TimeSpan.Zero),
        });

        await page.GotoAsync($"/temporal/admin/ComplexModel/item/{id}");
        await Expect(Field(page, "systemDateOnly")).ToHaveValueAsync("1/3/2024");
        await Expect(Field(page, "systemTimeOnly")).ToHaveValueAsync("8:20 AM");
        await Expect(Field(page, "dateTime")).ToHaveValueAsync("1/3/2024 8:20 AM");
        await Expect(Field(page, "dateTimeOffset")).ToHaveValueAsync("1/3/2024 8:20 AM");

        await TypeAsync(page, "systemDateOnly", "2/14/2025");
        await TypeAsync(page, "systemTimeOnly", "4:45 PM");
        await TypeAsync(page, "dateTime", "2/14/2025 1:15 PM");
        // After the change to daylight saving time, so the saved offset has to change from -07:00 to -06:00.
        await TypeAsync(page, "dateTimeOffset", "6/14/2025 9:30 AM");

        await WaitForAsync(() => FindAsync(id), m =>
            m.SystemDateOnly == new DateOnly(2025, 2, 14)
            && m.SystemTimeOnly == new TimeOnly(16, 45)
            && m.DateTime == new DateTime(2025, 2, 14, 13, 15, 0)
            && m.DateTimeOffset == new DateTimeOffset(2025, 6, 14, 9, 30, 0, TimeSpan.FromHours(-6)));

        var saved = await FindAsync(id);
        await Assert.That(saved.DateTimeOffset.Offset).IsEqualTo(TimeSpan.FromHours(-6));

        await page.ReloadAsync();
        await Expect(Field(page, "systemDateOnly")).ToHaveValueAsync("2/14/2025");
        await Expect(Field(page, "systemTimeOnly")).ToHaveValueAsync("4:45 PM");
        await Expect(Field(page, "dateTime")).ToHaveValueAsync("2/14/2025 1:15 PM");
        await Expect(Field(page, "dateTimeOffset")).ToHaveValueAsync("6/14/2025 9:30 AM");
    }, TimeZone);

    [Test, Browsers]
    public Task AdminEditor_KeepsAWallClockTimeInTheDstGap(string browser) => host.WithPageAsync(browser, async page =>
    {
        var id = RowId(browser) + 200;
        await SeedAsync(new ComplexModel
        {
            ComplexModelId = id,
            Name = "dst gap",
            SingleTestId = 1,
            StringEnum = StringSerializedEnum.FirstValue,
            NonNullNonZeroInt = 1,
            DateTime = new DateTime(2024, 3, 9, 12, 0, 0),
        });

        await page.GotoAsync($"/temporal/admin/ComplexModel/item/{id}");
        await Expect(Field(page, "dateTime")).ToHaveValueAsync("3/9/2024 12:00 PM");

        // 2:30 AM on 2024-03-10 doesn't exist in America/Denver. The 24-hour form goes through the fallback parser.
        await TypeAsync(page, "dateTime", "3/10/2024 02:30");

        await WaitForAsync(() => FindAsync(id), m => m.DateTime == new DateTime(2024, 3, 10, 2, 30, 0));

        await page.ReloadAsync();
        await Expect(Field(page, "dateTime")).ToHaveValueAsync("3/10/2024 2:30 AM");
    }, TimeZone);

    [Test, Browsers]
    public Task AdminEditor_EditsAndSavesADuration(string browser) => host.WithPageAsync(browser, async page =>
    {
        var id = RowId(browser) + 300;
        await SeedAsync(new ComplexModel
        {
            ComplexModelId = id,
            Name = "duration",
            SingleTestId = 1,
            StringEnum = StringSerializedEnum.FirstValue,
            NonNullNonZeroInt = 1,
            Duration = new TimeSpan(1, 30, 0),
        });

        await page.GotoAsync($"/temporal/admin/ComplexModel/item/{id}");
        await Expect(Field(page, "duration")).ToHaveValueAsync("01:30:00");

        await TypeAsync(page, "duration", "4:30");

        await WaitForAsync(() => FindAsync(id), m => m.Duration == new TimeSpan(4, 30, 0));

        await page.ReloadAsync();
        await Expect(Field(page, "duration")).ToHaveValueAsync("04:30:00");

        await page.GotoAsync($"/temporal/admin/ComplexModel?filter.complexModelId={id}");
        await Expect(page.Locator("td.prop-duration")).ToHaveTextAsync(["4 hr, 30 min"]);
    }, TimeZone);

    [Test, Browsers]
    public Task AdminEditor_LoadsByPlainDateKey(string browser) => host.WithPageAsync(browser, async page =>
    {
        var key = new DateOnly(2030, 1, RowId(browser) - 100);
        await SeedAsync(new DateOnlyPk { DateOnlyPkId = key, Name = "keyed by " + browser });

        await page.GotoAsync($"/temporal/admin/DateOnlyPk/item/{key:yyyy-MM-dd}");

        await Expect(Field(page, "name")).ToHaveValueAsync("keyed by " + browser);
    }, TimeZone);

    [Test, Browsers]
    public Task AdminTable_FiltersByTemporalProp(string browser) => host.WithPageAsync(browser, async page =>
    {
        var id = RowId(browser) + 100;
        var name = "filtered " + browser;
        await SeedAsync(new ComplexModel
        {
            ComplexModelId = id,
            Name = name,
            SingleTestId = 1,
            StringEnum = StringSerializedEnum.FirstValue,
            SystemDateOnly = new DateOnly(2031, 5, RowId(browser) - 100),
        });

        await page.GotoAsync($"/temporal/admin/ComplexModel?filter.systemDateOnly=2031-05-0{RowId(browser) - 100}");

        await Expect(page.Locator("td.prop-name")).ToHaveTextAsync([name]);
    }, TimeZone);

    private static ILocator Field(IPage page, string prop) => page.Locator($".prop-{prop} input:not([type=hidden])").First;

    private static async Task TypeAsync(IPage page, string prop, string text)
    {
        var field = Field(page, prop);
        await field.FillAsync(text);
        await field.PressAsync("Tab");
    }

    private async Task SeedAsync(object entity)
    {
        using var scope = host.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        db.Add(entity);
        await db.SaveChangesAsync();
    }

    private async Task<ComplexModel> FindAsync(int id)
    {
        using var scope = host.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        return await db.ComplexModels.AsNoTracking().SingleAsync(m => m.ComplexModelId == id);
    }

    private static async Task WaitForAsync<T>(Func<Task<T>> get, Func<T, bool> done)
    {
        var deadline = DateTime.UtcNow.AddSeconds(10);
        T value;
        while (!done(value = await get()))
        {
            if (DateTime.UtcNow > deadline)
            {
                throw new TimeoutException($"The saved values never matched. Last values: {System.Text.Json.JsonSerializer.Serialize(value)}");
            }
            await Task.Delay(100);
        }
    }
}
