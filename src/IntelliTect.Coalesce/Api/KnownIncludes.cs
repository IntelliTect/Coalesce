namespace IntelliTect.Coalesce;

/// <summary>
/// Values of the includes string that Coalesce sets or gives a special meaning.
/// </summary>
public static class KnownIncludes
{
    /// <summary>Suppresses the default loading of related data by the standard data source.</summary>
    public const string None = "none";

    /// <summary>Set by the Vue admin table page.</summary>
    public const string AdminList = "admin-list";

    /// <summary>Set by the Vue admin editor page.</summary>
    public const string AdminEditor = "admin-editor";

    /// <summary>Set by generated AI list functions.</summary>
    public const string AIList = "ai-list";

    /// <summary>Set by generated AI get, save and delete functions.</summary>
    public const string AIGet = "ai-get";
}
