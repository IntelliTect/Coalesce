using IntelliTect.Coalesce.Api;
using Microsoft.Agents.AI;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.DependencyInjection;
using System.ClientModel;
using System.Security.Cryptography;
using System.Text.Json;

#pragma warning disable MEAI001 // SummarizingChatReducer is for evaluation purposes only and is subject to change or removal in future updates.

namespace Coalesce.Starter.Vue.Data.Services;

[Coalesce, Service]
public class AIAgentService(
    IServiceProvider sp,
    IChatClient chatClient,
    IDataProtectionProvider dpp,
    ILogger<AIAgentService> logger)
{
    public record ChatResponse(string response, string history);

    /// <summary>
    /// A chat agent that directly uses all generated AI tools.
    /// </summary>
    [Coalesce]
    public async Task<ChatResponse> ChatAgent(
        string? history,
        string prompt,
        CancellationToken cancellationToken
    )
    {
        // Optional: Create different agents with different sets of tools, prompts, etc.
        return await RunChatAgentAsync([.. sp.GetKeyedServices<AITool>(AIToolsBase.ServiceKey)], history, prompt, cancellationToken);
    }

    private async Task<ChatResponse> RunChatAgentAsync(IList<AITool> tools, string? history, string prompt, CancellationToken cancellationToken)
    {
        // Define the agent
        ChatClientAgent agent = new(chatClient, new ChatClientAgentOptions
        {
            ChatOptions = new()
            {
                Instructions = $"""
                The current date is {DateTimeOffset.Now}.
                Be concise in your responses, not overly wordy. Do not format with markdown.
                When listing data, gather subsequent pages using the page parameter. If you don't do this, state so in your response.
                """,
                Tools = tools,
                // gpt-6 models only allow function calling on Chat Completions with reasoning off.
                Reasoning = new() { Effort = ReasoningEffort.None },
            },
            ChatHistoryProvider = new InMemoryChatHistoryProvider(new()
            {
                ChatReducer = new SummarizingChatReducer(chatClient, targetCount: 4, threshold: 8),
            }),
        }, services: sp);

        // Chat history is protected to prevent tampering
        var protector = dpp.CreateProtector(nameof(AIAgentService));
        AgentSession? session = null;
        if (!string.IsNullOrWhiteSpace(history))
        {
            try
            {
                session = await agent.DeserializeSessionAsync(JsonElement.Parse(protector.Unprotect(history)), cancellationToken: cancellationToken);
            }
            catch (Exception ex) when (ex is CryptographicException or JsonException or ArgumentException)
            {
                logger.LogWarning(ex, "Chat history could not be restored; starting a new session.");
            }
        }
        session ??= await agent.CreateSessionAsync(cancellationToken);

        string result;
        string newHistory;
        try
        {
            AgentResponse response = await agent.RunAsync(prompt, session, cancellationToken: cancellationToken);
            result = response.Text;
            var serializedSession = await agent.SerializeSessionAsync(session, cancellationToken: cancellationToken);
            newHistory = protector.Protect(serializedSession.GetRawText());
        }
        catch (ClientResultException ex) when (ex.Status == (int)System.Net.HttpStatusCode.TooManyRequests)
        {
            logger.LogWarning(ex, "Unable to complete chat completion request.");
            result = "Chat services are currently busy, or your request is too complicated.";
            // Keep the history from before the request, which may have just been populated with an overwhelming number of tokens.
            newHistory = history ?? "";
        }

        return new(result, newHistory);
    }
}
