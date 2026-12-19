using IntelliTect.Coalesce.Testing;

namespace IntelliTect.Coalesce.CodeGeneration.Tests;

/// <summary>Generated TypeScript for <c>NodaTimeValues</c> in the test target classes.</summary>
public abstract class NodaTimeGenerationTests(VueSuiteFixture fixture) : CodeGenTestBase
{
    private string ReadOutput(string fileName)
        => File.ReadAllText(Path.Combine(fixture.Suite.EffectiveOutputPath, "src", fileName));

    protected string Model()
    {
        var models = ReadOutput("models.g.ts");
        var start = models.IndexOf("export interface NodaTimeValues ");
        return models[start..models.IndexOf('}', start)];
    }

    /// <summary>The metadata of one property of NodaTimeValues, indentation-insensitive.</summary>
    protected string PropMetadata(string name)
    {
        var metadata = string.Join("\n", ReadOutput("metadata.g.ts").Split('\n').Select(l => l.Trim()));
        var type = metadata.IndexOf("export const NodaTimeValues = ");
        var start = metadata.IndexOf($"{name}: {{\nname: \"{name}\",", type);
        return metadata[start..metadata.IndexOf("\n},", start)];
    }
}

[ClassDataSource<VueSuiteFixture>(Shared = SharedType.PerTestSession)]
public class NodaTimeDateGenerationTests(VueSuiteFixture fixture) : NodaTimeGenerationTests(fixture)
{
    [Test]
    public async Task ModelTypes()
    {
        var model = Model();

        await Assert.That(model).Contains("instant: Date | null");
        await Assert.That(model).Contains("localDateTime: Date | null");
        await Assert.That(model).Contains("localDate: Date | null");
        await Assert.That(model).Contains("localTime: Date | null");
        await Assert.That(model).Contains("offsetDateTime: unknown | null");
        await Assert.That(model).Contains("zonedDateTime: unknown | null");
        await Assert.That(model).Contains("period: unknown | null");
    }

    [Test]
    public async Task Metadata()
    {
        await Assert.That(PropMetadata("instant")).Contains("type: \"date\",\ndateKind: \"datetime\",\nutc: true,");
        await Assert.That(PropMetadata("instant")).DoesNotContain("noOffset");
        await Assert.That(PropMetadata("localDateTime")).Contains("type: \"date\",\ndateKind: \"datetime\",\nnoOffset: true,");
        await Assert.That(PropMetadata("localDate")).Contains("type: \"date\",\ndateKind: \"date\",\nnoOffset: true,");
        await Assert.That(PropMetadata("localTime")).Contains("type: \"date\",\ndateKind: \"time\",\nnoOffset: true,");
        await Assert.That(PropMetadata("localDateTimeDateOnly")).Contains("dateKind: \"date\",\nnoOffset: true,\nserializeAs: \"datetime\",");
        await Assert.That(PropMetadata("zonedDateTime")).Contains("type: \"unknown\",");
        await Assert.That(PropMetadata("period")).Contains("type: \"unknown\",");
        await Assert.That(PropMetadata("offsetDateTime")).Contains("type: \"unknown\",");
    }
}

[ClassDataSource<TemporalVueSuiteFixture>(Shared = SharedType.PerTestSession)]
public class NodaTimeTemporalGenerationTests(TemporalVueSuiteFixture fixture) : NodaTimeGenerationTests(fixture)
{
    [Test]
    public async Task ModelTypes()
    {
        var model = Model();

        await Assert.That(model).Contains("instant: Temporal.Instant | null");
        await Assert.That(model).Contains("localDateTime: Temporal.PlainDateTime | null");
        await Assert.That(model).Contains("localDate: Temporal.PlainDate | null");
        await Assert.That(model).Contains("localTime: Temporal.PlainTime | null");
        await Assert.That(model).Contains("offsetDateTime: unknown | null");
        await Assert.That(model).Contains("zonedDateTime: unknown | null");
        await Assert.That(model).Contains("period: unknown | null");
    }

    [Test]
    public async Task Metadata()
    {
        await Assert.That(PropMetadata("instant")).Contains("type: \"instant\",\nutc: true,");
        await Assert.That(PropMetadata("localDateTime")).Contains("type: \"plainDateTime\",");
        await Assert.That(PropMetadata("localDate")).Contains("type: \"plainDate\",");
        await Assert.That(PropMetadata("localTime")).Contains("type: \"plainTime\",");
        await Assert.That(PropMetadata("localDateTimeDateOnly")).Contains("type: \"plainDateTime\",\ndateKind: \"date\",");
        await Assert.That(PropMetadata("offsetDateTime")).Contains("type: \"unknown\",");
        await Assert.That(PropMetadata("zonedDateTime")).Contains("type: \"unknown\",");
        await Assert.That(PropMetadata("period")).Contains("type: \"unknown\",");
    }
}
