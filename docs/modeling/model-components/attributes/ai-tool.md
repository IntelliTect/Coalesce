# [AITool]

<Beta />

`IntelliTect.Coalesce.AIToolAttribute`

Enables and configures the generation of [Microsoft.Extensions.AI](https://learn.microsoft.com/en-us/dotnet/ai/microsoft-extensions-ai) tools for CRUD models, data sources, and custom methods. The generated tools can be given to any `IChatClient`, or to an agent from [Microsoft Agent Framework](https://learn.microsoft.com/en-us/agent-framework/).

This attribute can be applied to:
- **[CRUD Models](/modeling/model-types/crud.md)**: Generates selected CRUD operations as tools
- **[Data Sources](/modeling/model-components/data-sources.md)**: Exposes data source operations (get, list) as tools
  - **Data Source Parameters**: Describes the parameter to the model
- **[Methods](/modeling/model-components/methods.md)**: Exposes custom methods, including [service](/modeling/model-types/services.md) methods, as tools
  - **Method Parameters**: Describes the parameter to the model

It generates the same functions as [[SemanticKernel]](/modeling/model-components/attributes/semantic-kernel.md), without a dependency on Semantic Kernel. A type can have both attributes. The tool for a custom method is named after its type and the method, e.g. `person_change_first_name`, because tool names must be unique across all types.

The generated classes need the `IntelliTect.Coalesce.AI` package.

The project template's [AI Chat](/topics/template-features.md#ai-chat) option includes an AI chat assistant that uses these tools.

## Example Usage

Think cautiously before enabling save and delete - LLMs can sometimes behave unpredictably.

```csharp
[AITool("A person represents an employee at AcmeCorp.", DefaultDataSourceEnabled = true, SaveEnabled = true)]
public class Person
{
    public int PersonId { get; set; }
    public string FirstName { get; set; }
    public string Title { get; set; }

    [AITool("Changes a person's first name, and optionally updates their title.")]
    public ItemResult<Person> ChangeFirstName(
      AppDbContext db,
      string firstName,
      [AITool("A new title for the person. Provide null to leave the title unchanged.")]
      string? newTitle = null
    )
    {
        // ...
    }
}

[AITool("Retrieves products available for sale")]
public class ProductDataSource(CrudContext<AppDbContext> context) : StandardDataSource<Product, AppDbContext>(context)
{
    [Coalesce, AITool("Filter by product category")]
    public string Category { get; set; }
}
```

## Properties

<Prop def="public string Description { get; set; }" />

The description of this item that is given to the model. It informs the model about the item's purpose and helps it decide when to use the tool. This is not directly shown to an end user, but an end user *could* construct a prompt to the LLM to expose this.

When describing model classes, the description should begin similar to the form "A TypeName is ..."

<Prop def="public bool DefaultDataSourceEnabled { get; set; }" />

**CRUD models only.** Exposes get and list operations of the model's default data source as tools. To expose other data sources, annotate those data source classes with `[AITool]`.

<Prop def="public bool SaveEnabled { get; set; }" />

**CRUD models only.** Exposes the model's Save operation as a tool, which can create new instances or update existing ones. Respects all other attribute-based security and Behaviors customization. Default is `false`.

<Prop def="public bool DeleteEnabled { get; set; }" />

**CRUD models only.** Exposes the model's Delete operation as a tool. Respects all other attribute-based security and Behaviors customization. Default is `false`.

## Registration

For each type with tools, Coalesce generates a class in `/AITools/Generated`. `AIToolsBase.CreateAIFunctions` creates its tools as `AIFunction`s. The template registers them in Program.cs as keyed services:

```csharp
foreach (var toolsType in Assembly.GetExecutingAssembly().GetTypes()
    .Where(t => t.BaseType?.Name == "AIToolsBase`1"))
{
    foreach (var function in AIToolsBase.CreateAIFunctions(toolsType))
        services.AddKeyedSingleton<AITool>(AIToolsBase.ServiceKey, function);
}
```

Each call resolves its services from `AIFunctionArguments.Services`, so give the agent the current request's `IServiceProvider`:

```csharp
IServiceProvider sp; // Injected
IChatClient chatClient; // Injected

var agent = new ChatClientAgent(chatClient, new ChatClientAgentOptions
{
    ChatOptions = new() { Tools = [.. sp.GetKeyedServices<AITool>(AIToolsBase.ServiceKey)] },
}, services: sp);
```

## Service Scoping Considerations

Each tool call runs in a new service scope, created from `AIFunctionArguments.Services`. This preserves the per-invocation isolation that normally occurs when methods and endpoints are invoked by an HTTP request, and avoids parallel `DbContext` operations or EF `ChangeTracker` state being shared between tool calls.

In a multi-tenant application, configure the tenant within these scopes with the [`CoalesceOptions.OnAIToolExecuting`](/topics/startup.md#coalesceoptions-properties) hook. It is invoked after the scope is created, before the tool runs.
