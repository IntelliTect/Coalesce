using Microsoft.Playwright;
using System.Diagnostics;
using System.Text.RegularExpressions;
using static Microsoft.Playwright.Assertions;

namespace IntelliTect.Coalesce.UiTests;

[Explicit]
[ClassDataSource<UiTestHost>(Shared = SharedType.PerTestSession)]
public class NativeDownloadUiTests(UiTestHost host)
{
    private static readonly Regex Loading = new("v-btn--loading");

    [Test, Browsers]
    public Task AdminMethod_Get_DownloadsFile(string browser)
        => host.WithPageAsync(browser, page => AssertAdminDownloadAsync(page, "downloadAttachment_VaryString"));

    [Test, Browsers]
    public Task AdminMethod_Post_DownloadsFile(string browser)
        => host.WithPageAsync(browser, page => AssertAdminDownloadAsync(page, "downloadAttachment"));

    [Test, Browsers]
    public Task AdminMethod_Slow_LoadsUntilFileStarts(string browser) => host.WithPageAsync(browser, async page =>
    {
        var (method, button) = await OpenAdminMethodAsync(page, "downloadAttachmentSlow");

        await AssertLoadsUntilDownloadAsync(page, button);
        await Expect(method.GetByText("Download started.")).ToBeVisibleAsync();
        await AssertNoDownloadCookiesAsync(page);
    });

    [Test, Browsers]
    public Task AdminMethod_Failure_ShowsMessage(string browser) => host.WithPageAsync(browser, async page =>
    {
        var downloaded = false;
        page.Download += (_, _) => downloaded = true;
        var (method, button) = await OpenAdminMethodAsync(page, "downloadAttachmentFails");

        await button.ClickAsync();

        await Expect(method.GetByText("Attachment unavailable.")).ToBeVisibleAsync();
        await Expect(button).Not.ToHaveClassAsync(Loading);
        // Give a download that follows the error time to arrive.
        await Task.Delay(TimeSpan.FromSeconds(1));
        await Assert.That(downloaded).IsFalse();
        await AssertNoDownloadCookiesAsync(page);
    });

    [Test, Browsers]
    public Task CustomPage_LoadsUntilFileStarts(string browser) => host.WithPageAsync(browser, async page =>
    {
        await page.GotoAsync("/native-download");
        var button = page.GetByRole(AriaRole.Button, new() { Name = "Download", Exact = true });

        await AssertLoadsUntilDownloadAsync(page, button);
        await Expect(page.GetByText("Download started.")).ToBeVisibleAsync();
        await AssertNoDownloadCookiesAsync(page);
    });

    [Test, Browsers]
    public Task CustomPage_FailureWithoutCookie_ShowsMessageFromResponse(string browser) => host.WithPageAsync(browser, async page =>
    {
        // Stands in for a failure outside Coalesce's controllers, which don't set the download cookie.
        await page.RouteAsync("**/downloadAttachmentSlow**", route => route.FulfillAsync(new()
        {
            Status = 400,
            ContentType = "application/json",
            Body = """{"wasSuccessful":false,"message":"Rejected upstream."}""",
        }));
        await page.GotoAsync("/native-download");
        var button = page.GetByRole(AriaRole.Button, new() { Name = "Download", Exact = true });

        await button.ClickAsync();

        await Expect(page.GetByText("Rejected upstream.")).ToBeVisibleAsync();
        await Expect(button).Not.ToHaveClassAsync(Loading);
    });

    private static async Task AssertAdminDownloadAsync(IPage page, string methodName)
    {
        var (method, button) = await OpenAdminMethodAsync(page, methodName);

        var download = await page.RunAndWaitForDownloadAsync(() => button.ClickAsync());

        await AssertFileAsync(download);
        await Expect(method.GetByText("Download started.")).ToBeVisibleAsync();
        await Expect(button).Not.ToHaveClassAsync(Loading);
        await AssertNoDownloadCookiesAsync(page);
    }

    private static async Task AssertLoadsUntilDownloadAsync(IPage page, ILocator button)
    {
        var downloadTask = page.WaitForDownloadAsync();
        var stopwatch = Stopwatch.StartNew();
        await button.ClickAsync();

        await Expect(button).ToHaveClassAsync(Loading);
        await Task.Delay(TimeSpan.FromSeconds(1));
        await Expect(button).ToHaveClassAsync(Loading);

        var download = await downloadTask;
        await Expect(button).Not.ToHaveClassAsync(Loading);
        // The server waits 2 seconds before responding.
        await Assert.That(stopwatch.Elapsed).IsGreaterThan(TimeSpan.FromSeconds(1.9));
        await AssertFileAsync(download);
    }

    private static async Task<(ILocator Method, ILocator Button)> OpenAdminMethodAsync(IPage page, string methodName)
    {
        await page.GotoAsync("/admin/ComplexModel/item/1");
        var method = page.Locator($".method-{methodName}");
        await method.Locator(".v-expansion-panel-title").ClickAsync();

        // Until the panel finishes opening, Vuetify clips it with inline styles, and clicks can miss its buttons.
        var content = method.Locator(".v-expansion-panel-text");
        await Expect(content).ToBeVisibleAsync();
        await page.WaitForFunctionAsync("el => !el.style.height && !el.style.overflow", await content.ElementHandleAsync());

        return (method, method.GetByRole(AriaRole.Button, new() { Name = "Download", Exact = true }));
    }

    private static async Task AssertFileAsync(IDownload download)
    {
        await Assert.That(download.SuggestedFilename).IsEqualTo("attachment.txt");
        await Assert.That(await File.ReadAllTextAsync((await download.PathAsync())!)).IsEqualTo("hello");
    }

    private static async Task AssertNoDownloadCookiesAsync(IPage page)
    {
        var cookies = await page.Context.CookiesAsync();
        await Assert.That(cookies.Where(c => c.Name.StartsWith("coalesce-download-"))).IsEmpty();
    }
}
