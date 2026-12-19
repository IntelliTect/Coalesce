using IntelliTect.Coalesce.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IntelliTect.Coalesce.AuditLogging.Tests;

internal class TestDbContext : DbContext, IAuditLogDbContext<TestAuditLog>
{
    public TestDbContext(DbContextOptions options) : base(options)
    {
    }

    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<ParentWithMappedListText> ParentWithMappedListTexts => Set<ParentWithMappedListText>();
    public DbSet<ParentWithUnMappedListText> ParentWithUnMappedListTexts => Set<ParentWithUnMappedListText>();

    public DbSet<TestAuditLog> AuditLogs => Set<TestAuditLog>();
    public DbSet<AuditLogProperty> AuditLogProperties => Set<AuditLogProperty>();

    public DbSet<OneToOneParent> OneToOneParent => Set<OneToOneParent>();
    public DbSet<OneToOneChild> OneToOneChild => Set<OneToOneChild>();

    public DbSet<Invoice> Invoices => Set<Invoice>();

    public bool SuppressAudit { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Invoice>(b =>
        {
            b.ComplexCollection(x => x.Lines, cb =>
            {
                cb.ToJson();
                cb.Property(l => l.Amount).HasJsonPropertyName("amt");
            });
            b.ComplexProperty(x => x.Shipping, cb => cb.ToJson());
            b.ComplexProperty(x => x.Billing);
            b.ComplexProperty(x => x.Remit, cb => cb.ToJson());
            b.ComplexProperty(x => x.Discount, cb => cb.ComplexProperty(d => d.Approval, a => a.HasDiscriminator()));
            b.ComplexProperty(x => x.JsonDiscount, cb => cb.ToJson());
            b.ComplexProperty(x => x.Terms, cb => cb.ToJson());
            b.ComplexProperty(x => x.Totals, cb =>
            {
                cb.Property(t => t.Count).HasColumnName("Totals_Count");
                cb.Property(t => t.Doubled).HasComputedColumnSql("[Totals_Count] * 2");
                cb.Property(t => t.NameLength).HasComputedColumnSql(Database.IsSqlServer() ? "cast(coalesce(len([Name]), 0) as int)" : "coalesce(length([Name]), 0)");
            });
            b.ComplexCollection(x => x.Charges, cb =>
            {
                cb.ToJson();
                cb.Property(c => c.KindText).HasConversion<string>();
            });
        });
    }
}

class AppUser
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string? Name { get; set; }
    public string? Title { get; set; }

    public string? Parent1Id { get; set; }
    public ParentWithMappedListText? Parent1 { get; set; }

    public string? Parent2Id { get; set; }
    public ParentWithUnMappedListText? Parent2 { get; set; }

    public DateTimeOffset? NullableValueType { get; set; }

    public bool BoolProp { get; set; }

    public SecurityPermissionLevels[]? EnumArray { get; set; }
}

class ParentWithMappedListText
{
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [ListText]
    public string CustomListTextField { get; set; } = null!;
}

class ParentWithUnMappedListText
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    
    public string? Name { get; set; }

    [ListText]
    public string CustomListTextField => "Name:" + Name;
}

class OneToOneParent
{
    [Key]
    public int ParentId { get; set; }

    public string? Name { get; set; }

    [InverseProperty("Parent")]
    public OneToOneChild? Child { get; set; }
}

class OneToOneChild
{
    [Key, DatabaseGenerated(DatabaseGeneratedOption.None)]
    public int ParentId { get; set; }

    public string? Name { get; set; }

    [ForeignKey(nameof(ParentId))]
    [InverseProperty("Child")]
    public OneToOneParent? Parent { get; set; }
}

class Invoice
{
    public int Id { get; set; }
    public string? Name { get; set; }

    public List<InvoiceLine> Lines { get; set; } = [];

    public InvoiceAddress Shipping { get; set; } = new();

    public InvoiceAddress Billing { get; set; } = new();

    public InvoiceAddress? Remit { get; set; }

    public InvoiceDiscount? Discount { get; set; }

    public InvoiceDiscount? JsonDiscount { get; set; }

    public InvoiceTerms Terms { get; set; } = new();

    public InvoiceTotals Totals { get; set; } = new();

    public List<InvoiceCharge> Charges { get; set; } = [];
}

class InvoiceTotals
{
    public int Count { get; set; }
    public int Doubled { get; set; }
    public int NameLength { get; set; }
}

class InvoiceTerms
{
    public string? Note { get; set; }
    public List<InvoiceLine> Adjustments { get; set; } = [];
}

enum ChargeKind
{
    Fee,
    Credit,
}

class InvoiceCharge
{
    public ChargeKind Kind { get; set; }
    public ChargeKind KindText { get; set; }
    public DateTimeOffset On { get; set; }
}

class InvoiceDiscount
{
    public decimal Percent { get; set; }
    public string? Reason { get; set; }
    public InvoiceApproval? Approval { get; set; }
}

class InvoiceApproval
{
    public string? By { get; set; }
}

class InvoiceLine
{
    public string? Bucket { get; set; }
    public decimal Amount { get; set; }
}

class InvoiceAddress
{
    public string? City { get; set; }
}

internal class TestAuditLog : DefaultAuditLog
{
    public string? UserId { get; set; }
    public AppUser? User { get; set; }

    public string? CustomField1 { get; set; }
    public string? CustomField2 { get; set; }
}
