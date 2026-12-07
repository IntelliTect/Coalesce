namespace IntelliTect.Coalesce;

/// <summary>
/// The options of the attributes that configure generated AI functions.
/// </summary>
public interface IAIFunctionAttribute
{
    /// <summary>The description of the item that is given to the model.</summary>
    string? Description { get; }

    /// <summary>Model classes only. Exposes the model's Save operation.</summary>
    bool SaveEnabled { get; }

    /// <summary>Model classes only. Exposes the model's Delete operation.</summary>
    bool DeleteEnabled { get; }

    /// <summary>Model classes only. Exposes get and list operations of the model's default data source.</summary>
    bool DefaultDataSourceEnabled { get; }
}
