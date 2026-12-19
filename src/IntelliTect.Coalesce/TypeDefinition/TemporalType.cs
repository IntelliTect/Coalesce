namespace IntelliTect.Coalesce.TypeDefinition;

/// <summary>
/// The JavaScript Temporal type that represents a date, time or duration type when <c>useTemporal</c> is enabled in coalesce.json.
/// </summary>
public enum TemporalType
{
    PlainDate,
    PlainTime,
    PlainDateTime,
    Instant,
    Duration,
}
