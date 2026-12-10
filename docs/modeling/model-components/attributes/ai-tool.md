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

It replaces `[SemanticKernel]`, generating the same functions without a dependency on Semantic Kernel. A type can have both attributes. The tool for a custom method is named after its type and the method, e.g. `person_change_first_name`, because tool names must be unique across all types.

The generated code uses Microsoft.Extensions.AI, which your project must reference, for example through Microsoft Agent Framework.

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

<Prop def="public bool RequireApproval { get; set; }" />

On a method, requires the user's approval before its tool runs. On a CRUD model, applies to its save and delete tools. See [Approval](#approval). Default is `false`.

<Prop def="public bool ReadOnly { get; set; }
public bool Destructive { get; set; }
public bool Idempotent { get; set; }
public bool OpenWorld { get; set; }" />

**Methods only.** [Hints](#tool-hints) about what the method's tool does. A hint that isn't set is left out. Setting them on a model or data source class is a validation error, as is `RequireApproval` on a data source.

## Tool Hints

Each generated `AIFunction` carries hints about what its tool does in its `AdditionalProperties`, under the keys of the [MCP tool annotations](https://modelcontextprotocol.io/specification/2025-06-18/server/tools): `AIToolsBase.ReadOnlyHintKey`, `DestructiveHintKey`, `IdempotentHintKey` and `OpenWorldHintKey`.

| Tool | readOnly | destructive | idempotent | openWorld |
|-|-|-|-|-|
| get, list | `true` | | `true` | |
| save | `false` | `true`, or `false` if editing is denied | `false` | |
| delete | `false` | `true` | `true` | |
| method | from `[AITool]` | from `[AITool]` | from `[AITool]` | from `[AITool]` |

`openWorld` is left out for CRUD and data source tools, because data sources and behaviors can call external systems.

Microsoft.Extensions.AI doesn't use these hints itself. An MCP server can pass them on to its clients:

```csharp
McpServerTool.Create(function, new McpServerToolCreateOptions
{
    ReadOnly = function.AdditionalProperties.GetValueOrDefault(AIToolsBase.ReadOnlyHintKey) as bool?,
    Destructive = function.AdditionalProperties.GetValueOrDefault(AIToolsBase.DestructiveHintKey) as bool?,
    Idempotent = function.AdditionalProperties.GetValueOrDefault(AIToolsBase.IdempotentHintKey) as bool?,
    OpenWorld = function.AdditionalProperties.GetValueOrDefault(AIToolsBase.OpenWorldHintKey) as bool?,
});
```

An MCP server doesn't ask for [approval](#approval): it runs an `ApprovalRequiredAIFunction` like any other tool. Leave those tools out of the server, or rely on the MCP client to confirm calls to destructive tools.

## Includes String

The list tools load data with the [includes string](/concepts/includes.md) `ai-list` (`AIToolsBase.ListIncludes`), and the get, save and delete tools with `ai-get` (`AIToolsBase.GetIncludes`). For example, this leaves a large property out of list results:

```csharp
[DtoExcludes(AIToolsBase.ListIncludes)]
public string Biography { get; set; }
```

The list tool's description names the properties that its results leave out and the get tool returns, and its `fields` parameter doesn't offer them. Tool results leave out properties whose value is null.

## Approval

Tools that require approval are wrapped in `ApprovalRequiredAIFunction`. When the model calls one, `FunctionInvokingChatClient`, which Agent Framework's `ChatClientAgent` uses, returns a `ToolApprovalRequestContent` instead of running the tool. The app must show it to the user and send back their response. See [tool approval](https://learn.microsoft.com/en-us/agent-framework/agents/tools/tool-approval) in the Agent Framework documentation. Approval only happens through `FunctionInvokingChatClient`; invoking the function directly, or through an MCP server, runs it without asking.

The template's AI chat doesn't handle approval requests.

## Registration

For each type with tools, Coalesce generates a class in `/AITools/Generated` whose static `CreateAIFunctions()` creates its tools as `AIFunction`s. `AddCoalesceAITools` registers the tools of all of these classes in an assembly as keyed `AITool` services:

```csharp
// Program.cs
services.AddCoalesceAITools(Assembly.GetExecutingAssembly());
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
