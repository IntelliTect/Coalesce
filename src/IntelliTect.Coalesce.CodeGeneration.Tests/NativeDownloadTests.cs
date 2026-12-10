using IntelliTect.Coalesce.Api.Controllers;
using IntelliTect.Coalesce.Models;
using IntelliTect.Coalesce.Testing.TargetClasses.TestDbContext;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ApplicationParts;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Net.Http.Headers;
using System.Net;
using System.Reflection;
using System.Text.Json;
using TypeInfo = System.Reflection.TypeInfo;

namespace IntelliTect.Coalesce.CodeGeneration.Tests;

[Route("download")]
[ServiceFilter(typeof(IApiActionFilter))]
public class NativeDownloadTestController(CrudContext<AppDbContext> context) : BaseApiController(context)
{
    [HttpGet("file")]
    public ActionResult GetFile() => File(new Models.File([1, 2, 3]) { Name = "a.bin" });

    [HttpGet("fail")]
    public ItemResult<IFile> Fail() => "No file.";

    [HttpGet("throw")]
    public ItemResult<IFile> Throw() => throw new InvalidOperationException("Boom.");

    [HttpGet("long-message")]
    public ItemResult<IFile> LongMessage() => new string('文', 2000);
}

public class NativeDownloadTests
{
    [Test]
    public async Task File_WithToken_SetsCookieAndForcesAttachment()
    {
        var res = await GetClient().GetAsync("/download/file?__downloadToken=abc-123");

        await Assert.That(res.StatusCode).IsEqualTo(HttpStatusCode.OK);
        await Assert.That(res.Content.Headers.ContentDisposition?.DispositionType).IsEqualTo("attachment");

        var cookie = GetDownloadCookie(res, "abc-123");
        await Assert.That(cookie).IsNotNull();
        await Assert.That(cookie.HttpOnly).IsFalse();
        await Assert.That(cookie.Path.Value).IsEqualTo("/");
        await Assert.That(cookie.SameSite).IsEqualTo(Microsoft.Net.Http.Headers.SameSiteMode.Strict);

        var value = ParseValue(cookie);
        await Assert.That(value.GetProperty("status").GetInt32()).IsEqualTo(200);
        await Assert.That(value.GetProperty("message").ValueKind).IsEqualTo(JsonValueKind.Null);
        await Assert.That(value.GetProperty("file").GetBoolean()).IsTrue();
    }

    [Test]
    public async Task File_WithoutToken_IsUnchanged()
    {
        var res = await GetClient().GetAsync("/download/file");

        await Assert.That(res.Content.Headers.ContentDisposition?.DispositionType).IsEqualTo("inline");
        await Assert.That(res.Headers.Contains(HeaderNames.SetCookie)).IsFalse();
    }

    [Test]
    [Arguments("a;b")]
    [Arguments("a=b")]
    [Arguments("")]
    public async Task InvalidToken_IsIgnored(string token)
    {
        var res = await GetClient().GetAsync("/download/file?__downloadToken=" + Uri.EscapeDataString(token));

        await Assert.That(res.Headers.Contains(HeaderNames.SetCookie)).IsFalse();
    }

    [Test]
    public async Task FailedResult_CookieHasStatusAndMessage()
    {
        var res = await GetClient().GetAsync("/download/fail?__downloadToken=abc");

        await Assert.That(res.StatusCode).IsEqualTo(HttpStatusCode.BadRequest);
        var value = ParseValue(GetDownloadCookie(res, "abc"));
        await Assert.That(value.GetProperty("status").GetInt32()).IsEqualTo(400);
        await Assert.That(value.GetProperty("message").GetString()).IsEqualTo("No file.");
        await Assert.That(value.GetProperty("file").GetBoolean()).IsFalse();
    }

    [Test]
    public async Task LongMessage_IsTruncatedToFitCookie()
    {
        var res = await GetClient().GetAsync("/download/long-message?__downloadToken=abc");

        var cookie = GetDownloadCookie(res, "abc");
        await Assert.That(cookie.Value.Length).IsLessThanOrEqualTo(3500);
        var message = ParseValue(cookie).GetProperty("message").GetString();
        await Assert.That(message).IsNotEmpty();
        await Assert.That(message!.All(c => c == '文')).IsTrue();
    }

    [Test]
    public async Task Exception_CookieHasStatusAndMessage()
    {
        var res = await GetClient().GetAsync("/download/throw?__downloadToken=abc");

        await Assert.That(res.StatusCode).IsEqualTo(HttpStatusCode.InternalServerError);
        var value = ParseValue(GetDownloadCookie(res, "abc"));
        await Assert.That(value.GetProperty("status").GetInt32()).IsEqualTo(500);
        await Assert.That(value.GetProperty("message").GetString()).IsNotNull();
    }

    private static SetCookieHeaderValue GetDownloadCookie(HttpResponseMessage res, string token)
    {
        if (!res.Headers.TryGetValues(HeaderNames.SetCookie, out var values)) return null;
        return SetCookieHeaderValue.ParseList(values.ToList())
            .SingleOrDefault(c => c.Name == "coalesce-download-" + token);
    }

    private static JsonElement ParseValue(SetCookieHeaderValue cookie)
        => JsonDocument.Parse(Uri.UnescapeDataString(cookie.Value.Value)).RootElement;

    private static HttpClient GetClient()
    {
        var builder = WebApplication.CreateBuilder();
        builder.WebHost.UseTestServer();
        builder.Services.AddDbContext<AppDbContext>(db => db.UseInMemoryDatabase(Guid.NewGuid().ToString()));
        builder.Services.AddCoalesce<AppDbContext>();
        builder.Services.AddMvc()
            .ConfigureApplicationPartManager(apm => apm.ApplicationParts.Add(new TypesPart(typeof(NativeDownloadTestController))));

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
