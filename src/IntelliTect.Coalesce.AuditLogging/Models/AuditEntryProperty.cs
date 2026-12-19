using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata;

namespace IntelliTect.Coalesce.AuditLogging;

public class AuditEntryProperty
{
    /// <summary>
    /// The change tracking entry of the audited member: a <see cref="Microsoft.EntityFrameworkCore.ChangeTracking.PropertyEntry"/>,
    /// <see cref="ComplexPropertyEntry"/>, or <see cref="ComplexCollectionEntry"/>.
    /// </summary>
    public MemberEntry MemberEntry { get; init; } = null!;

    /// <summary>
    /// The entry of the audited scalar property, or <see langword="null"/> if the member is a complex property or complex collection.
    /// </summary>
    public PropertyEntry? PropertyEntry
    {
        get => MemberEntry as PropertyEntry;
        init => MemberEntry = value!;
    }

    public required AuditEntry Parent { get; init; }

    public string PropertyName => MemberEntry.Metadata.Name;

    public bool IsKey => MemberEntry.Metadata is IProperty p && p.IsKey();

    public object? NewValue { get; set; }
    public string? NewValueDescription { get; set; }

    public string? NewValueFormatted => Parent.State == AuditEntryState.EntityDeleted
        ? null
        : Parent.Parent.Configuration.GetFormattedValue(MemberEntry, NewValue);

    public object? OldValue { get; set; }
    public string? OldValueDescription { get; set; }

    public string? OldValueFormatted => Parent.State == AuditEntryState.EntityAdded
        ? null
        : Parent.Parent.Configuration.GetFormattedValue(MemberEntry, OldValue);
}
