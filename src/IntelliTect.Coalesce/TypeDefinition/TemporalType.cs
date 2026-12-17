namespace IntelliTect.Coalesce.TypeDefinition;

/// <summary>
/// The JavaScript Temporal type that represents a date or time type when <c>useTemporal</c> is enabled in coalesce.json.
/// </summary>
public enum TemporalType
{
    PlainDate,
    PlainTime,
    PlainDateTime,
    Instant,
}
