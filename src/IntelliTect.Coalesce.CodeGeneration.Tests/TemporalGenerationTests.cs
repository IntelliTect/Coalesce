using IntelliTect.Coalesce.CodeGeneration.Generation;
using IntelliTect.Coalesce.Testing;

namespace IntelliTect.Coalesce.CodeGeneration.Tests;

public class TemporalVueSuiteFixture : VueSuiteFixture
{
    protected override bool UseTemporal => true;
}

[ClassDataSource<TemporalVueSuiteFixture>(Shared = SharedType.PerTestSession)]
public class TemporalGenerationTests(TemporalVueSuiteFixture fixture) : CodeGenTestBase
{
    private string ReadOutput(string fileName)
        => File.ReadAllText(Path.Combine(fixture.Suite.EffectiveOutputPath, "src", fileName));

    [Test]
    public async Task ModelsUseTemporalTypes()
    {
        var models = ReadOutput("models.g.ts");

        await Assert.That(models).Contains("dateTimeOffset: Temporal.Instant | null");
        await Assert.That(models).Contains("dateTime: Temporal.PlainDateTime | null");
        await Assert.That(models).Contains("systemDateOnly: Temporal.PlainDate | null");
        await Assert.That(models).Contains("systemTimeOnly: Temporal.PlainTime | null");
        await Assert.That(models).Contains("dateOnlyViaAttribute: Temporal.PlainDateTime | null");
        await Assert.That(models).DoesNotContain(": Date | null");
    }

    [Test]
    public async Task MetadataUsesTemporalDiscriminators()
    {
        // Indentation-insensitive, so the expectations don't depend on the builder's nesting.
        var metadata = string.Join("\n", ReadOutput("metadata.g.ts").Split('\n').Select(l => l.Trim()));

        await Assert.That(metadata).Contains("""
            name: "systemDateOnly",
            displayName: "System Date Only",
            type: "plainDate",
            role: "value",
            """.ReplaceLineEndings("\n"));
        await Assert.That(metadata).Contains("""
            name: "dateOnlyViaAttribute",
            displayName: "Date Only Via Attribute",
            type: "plainDateTime",
            dateKind: "date",
            role: "value",
            """.ReplaceLineEndings("\n"));
        await Assert.That(metadata).Contains("type: \"instant\"");
        await Assert.That(metadata).Contains("type: \"plainTime\"");
        await Assert.That(metadata).DoesNotContain("type: \"date\"");
        await Assert.That(metadata).DoesNotContain("noOffset");
    }

    [Test]
    public async Task VueOutputTypescriptCompiles()
    {
        var outputPath = fixture.Suite.EffectiveOutputPath.Replace("\\", "/");

        var tsConfig =
        $$"""
        {
          "compilerOptions": {
            "target": "ES2022",
            "lib": ["ES2022", "DOM", "DOM.Iterable", "ESNext.Temporal"],
            "module": "preserve",
            "moduleResolution": "bundler",
            "strict": true,
            "verbatimModuleSyntax": true,
            "paths": {
              "coalesce-vue/lib/*": [ "../../node_modules/coalesce-vue/src/*" ],
            },
            "types": ["vue-router"]
          },
          "include": [
            "src/**/*.ts",
          ],
        }
        """;
        var tsConfigPath = $"{outputPath}/tsconfig.json";
        File.WriteAllText(tsConfigPath, tsConfig);

        await AssertTypescriptProjectCompiles(
            tsConfigPath: tsConfigPath,
            workingDirectory: outputPath,
            tsVersion: "6"
        );
    }
}
