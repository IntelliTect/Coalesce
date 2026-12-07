namespace IntelliTect.Coalesce.Analyzer.Tests;

public class Coalesce0007_InvalidAIFunctionAttributeUsageTests : CSharpAnalyzerVerifier<AttributeUsageAnalyzer>
{
    [Test]
    public async Task SemanticKernelOnService_ReportsWarning()
    {
        await VerifyAnalyzerAsync("""
            [Coalesce, Service, {|COA0007:SemanticKernel("x")|}]
            public class PersonService
            {
            }
            """);
    }

    [Test]
    public async Task AIToolOnService_ReportsWarning()
    {
        await VerifyAnalyzerAsync("""
            [Coalesce, Service, {|COA0007:AITool("x")|}]
            public class PersonService
            {
            }
            """);
    }

    [Test]
    public async Task AIToolOnServiceMethod_NoWarning()
    {
        await VerifyAnalyzerAsync("""
            [Coalesce, Service]
            public class PersonService
            {
                [Coalesce, AITool("x")]
                public void DoSomething() { }
            }
            """);
    }
}
