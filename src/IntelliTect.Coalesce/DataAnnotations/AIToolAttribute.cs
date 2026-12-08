using System;

namespace IntelliTect.Coalesce;

/// <summary>
/// Configures the generation of Microsoft.Extensions.AI tools for entities, data sources, data source parameters, and methods.
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method | AttributeTargets.Property | AttributeTargets.Parameter, AllowMultiple = false, Inherited = false)]
public sealed class AIToolAttribute : Attribute, IAIFunctionAttribute
{
    public AIToolAttribute()
    {
    }

    public AIToolAttribute(string description)
    {
        Description = description;
    }

    /// <summary>The description of this item that is given to the model.</summary>
    public string? Description { get; set; }

    /// <summary>Model classes only. Exposes the model's Save operation as a tool, subject to its security and Behaviors.</summary>
    public bool SaveEnabled { get; set; }

    /// <summary>Model classes only. Exposes the model's Delete operation as a tool, subject to its security and Behaviors.</summary>
    public bool DeleteEnabled { get; set; }

    /// <summary>Model classes only. Exposes get and list operations of the model's default data source as tools.</summary>
    public bool DefaultDataSourceEnabled { get; set; }

    /// <summary>
    /// On a method, requires the user's approval before its tool runs. On a model class, applies to its save and delete tools.
    /// </summary>
    public bool RequireApproval { get; set; }

    /// <summary>Methods only. Hints that the tool doesn't change any data (MCP <c>readOnlyHint</c>).</summary>
    public bool ReadOnly { get => _readOnly.GetValueOrDefault(); set => _readOnly = value; }
    public bool ReadOnlyHasValue => _readOnly.HasValue;
    private bool? _readOnly;

    /// <summary>Methods only. Hints that the tool may change or delete existing data, rather than only add data (MCP <c>destructiveHint</c>).</summary>
    public bool Destructive { get => _destructive.GetValueOrDefault(); set => _destructive = value; }
    public bool DestructiveHasValue => _destructive.HasValue;
    private bool? _destructive;

    /// <summary>Methods only. Hints that calling the tool again with the same arguments has no further effect (MCP <c>idempotentHint</c>).</summary>
    public bool Idempotent { get => _idempotent.GetValueOrDefault(); set => _idempotent = value; }
    public bool IdempotentHasValue => _idempotent.HasValue;
    private bool? _idempotent;

    /// <summary>Methods only. Hints that the tool interacts with external systems, not only the application's own data (MCP <c>openWorldHint</c>).</summary>
    public bool OpenWorld { get => _openWorld.GetValueOrDefault(); set => _openWorld = value; }
    public bool OpenWorldHasValue => _openWorld.HasValue;
    private bool? _openWorld;
}
