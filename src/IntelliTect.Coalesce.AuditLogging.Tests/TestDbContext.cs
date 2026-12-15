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
