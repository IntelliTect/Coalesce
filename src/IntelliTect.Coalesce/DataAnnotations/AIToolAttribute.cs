using System;

namespace IntelliTect.Coalesce;

/// <summary>
/// Configures the generation of Microsoft.Extensions.AI tools for entities, data sources, data source parameters, and methods.
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method | AttributeTargets.Property | AttributeTargets.Parameter, AllowMultiple = false, Inherited = false)]
public sealed class AIToolAttribute : Attribute
{
    public AIToolAttribute()
    {
    }

    public AIToolAttribute(string description)
    {
        Description = description;
    }

    /// <summary>
    /// The description of this item that is given to the model.
    /// </summary>
    public string? Description { get; set; }

    /// <summary>
    /// Model classes only. Exposes the model's Save operation as a tool.
    /// Respects all other attribute-based security and Behaviors customization.
    /// </summary>
    public bool SaveEnabled { get; set; }

    /// <summary>
    /// Model classes only. Exposes the model's Delete operation as a tool.
    /// Respects all other attribute-based security and Behaviors customization.
    /// </summary>
    public bool DeleteEnabled { get; set; }

    /// <summary>
    /// Model classes only. Exposes get and list operations of the model's default data source as tools.
    /// To expose other data sources, annotate those data source classes with <see cref="AIToolAttribute" />.
    /// </summary>
    public bool DefaultDataSourceEnabled { get; set; }
}
