using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace IntelliTect.Coalesce.AuditLogging.Tests;

[NotInParallel]
public class ComplexPropertyAuditTests : IDisposable
{
    public SqliteConnection SqliteConn { get; }

    public ComplexPropertyAuditTests()
    {
        SqliteConn = new SqliteConnection("Data Source=:memory:");
        SqliteConn.Open();
    }

    public void Dispose()
    {
        SqliteConn?.Dispose();
    }

    private static Invoice NewInvoice() => new()
    {
        Id = 1,
        Name = "Inv",
        Lines = [new() { Bucket = "A", Amount = 1.5m }, new() { Bucket = "B", Amount = 2m }],
        Shipping = new() { City = "Spokane" },
        Billing = new() { City = "Seattle" },
    };

    [Test]
    public async Task Added_IncludesComplexMembersAsStoredJson()
    {
        using var db = BuildDbContext();

        db.Add(NewInvoice());
        db.SaveChanges();

        var log = await Assert.That(db.AuditLogs.Include(l => l.Properties)).HasSingleItem();
        await Assert.That(log.State).IsEqualTo(AuditEntryState.EntityAdded);

        var lines = log.Properties!.Single(p => p.PropertyName == nameof(Invoice.Lines));
        await Assert.That(lines.OldValue).IsNull();
        await Assert.That(lines.NewValue).IsEqualTo(ReadColumn(nameof(Invoice.Lines)));
        await Assert.That(lines.NewValue).IsEqualTo("""[{"amt":"1.5","Bucket":"A"},{"amt":"2.0","Bucket":"B"}]""");

        var shipping = log.Properties!.Single(p => p.PropertyName == nameof(Invoice.Shipping));
        await Assert.That(shipping.NewValue).IsEqualTo(ReadColumn(nameof(Invoice.Shipping)));

        var billing = log.Properties!.Single(p => p.PropertyName == nameof(Invoice.Billing));
        await Assert.That(billing.NewValue).IsEqualTo("""{"City":"Seattle"}""");
    }

    [Test]
    [Arguments(false, 0)]
    [Arguments(true, 1)]
    public async Task Added_EmptyCollectionFollowsIncludeAddedDefaultValues(bool include, int expectedCount)
    {
        using var db = BuildDbContext(c => c.IncludeAddedDefaultValues(include));

        db.Add(new Invoice { Id = 1, Name = "Inv" });
        db.SaveChanges();

        var lines = db.AuditLogProperties.Where(p => p.PropertyName == nameof(Invoice.Lines)).ToList();
        await Assert.That(lines.Count).IsEqualTo(expectedCount);
        if (include) await Assert.That(lines[0].NewValue).IsEqualTo("[]");
    }

    [Test]
    public async Task Modified_EditItemInPlace()
    {
        using var db = BuildDbContext();
        var invoice = NewInvoice();
        db.Add(invoice);
        db.SaveChanges();

        invoice.Lines[0].Amount = 5m;
        db.SaveChanges();

        var log = await Assert.That(db.AuditLogs.Include(l => l.Properties).Where(l => l.State == AuditEntryState.EntityModified)).HasSingleItem();
        var prop = await Assert.That(log.Properties!).HasSingleItem();
        await Assert.That(prop.PropertyName).IsEqualTo(nameof(Invoice.Lines));
        await Assert.That(prop.OldValue).IsEqualTo("""[{"amt":"1.5","Bucket":"A"},{"amt":"2.0","Bucket":"B"}]""");
        await Assert.That(prop.NewValue).IsEqualTo("""[{"amt":"5.0","Bucket":"A"},{"amt":"2.0","Bucket":"B"}]""");
        await Assert.That(prop.NewValue).IsEqualTo(ReadColumn(nameof(Invoice.Lines)));
    }

    [Test]
    public async Task Modified_EditItemInPlace_FromFreshContext()
    {
        using (var setup = BuildDbContext())
        {
            setup.Add(NewInvoice());
            setup.SaveChanges();
        }

        using var db = BuildDbContext();
        var invoice = db.Invoices.Single();
        invoice.Lines[1].Bucket = "C";
        db.SaveChanges();

        var prop = await Assert.That(db.AuditLogs.Include(l => l.Properties).Where(l => l.State == AuditEntryState.EntityModified).SelectMany(l => l.Properties!)).HasSingleItem();
        await Assert.That(prop.OldValue).IsEqualTo("""[{"amt":"1.5","Bucket":"A"},{"amt":"2.0","Bucket":"B"}]""");
        await Assert.That(prop.NewValue).IsEqualTo("""[{"amt":"1.5","Bucket":"A"},{"amt":"2.0","Bucket":"C"}]""");
    }

    [Test]
    public async Task Modified_AddAndRemoveItems()
    {
        using var db = BuildDbContext();
        var invoice = NewInvoice();
        db.Add(invoice);
        db.SaveChanges();

        invoice.Lines.Add(new() { Bucket = "C", Amount = 3m });
        db.SaveChanges();

        invoice.Lines.RemoveAt(0);
        db.SaveChanges();

        var props = db.AuditLogs
            .Include(l => l.Properties)
            .Where(l => l.State == AuditEntryState.EntityModified)
            .OrderBy(l => l.Id)
            .AsEnumerable()
            .Select(l => l.Properties!.Single())
            .ToList();

        await Assert.That(props.Count).IsEqualTo(2);
        await Assert.That(props[0].OldValue).IsEqualTo("""[{"amt":"1.5","Bucket":"A"},{"amt":"2.0","Bucket":"B"}]""");
        await Assert.That(props[0].NewValue).IsEqualTo("""[{"amt":"1.5","Bucket":"A"},{"amt":"2.0","Bucket":"B"},{"amt":"3.0","Bucket":"C"}]""");
        await Assert.That(props[1].OldValue).IsEqualTo(props[0].NewValue);
        await Assert.That(props[1].NewValue).IsEqualTo("""[{"amt":"2.0","Bucket":"B"},{"amt":"3.0","Bucket":"C"}]""");
    }

    [Test]
    public async Task Modified_SingleComplexProperty()
    {
        using var db = BuildDbContext();
        var invoice = NewInvoice();
        db.Add(invoice);
        db.SaveChanges();

        invoice.Shipping.City = "Boise";
        invoice.Billing = new() { City = "Portland" };
        db.SaveChanges();

        var log = await Assert.That(db.AuditLogs.Include(l => l.Properties).Where(l => l.State == AuditEntryState.EntityModified)).HasSingleItem();
        await Assert.That(log.Properties!.Select(p => p.PropertyName)).IsEquivalentTo([nameof(Invoice.Shipping), nameof(Invoice.Billing)]);

        var shipping = log.Properties!.Single(p => p.PropertyName == nameof(Invoice.Shipping));
        await Assert.That(shipping.OldValue).IsEqualTo("""{"City":"Spokane"}""");
        await Assert.That(shipping.NewValue).IsEqualTo("""{"City":"Boise"}""");

        var billing = log.Properties!.Single(p => p.PropertyName == nameof(Invoice.Billing));
        await Assert.That(billing.OldValue).IsEqualTo("""{"City":"Seattle"}""");
        await Assert.That(billing.NewValue).IsEqualTo("""{"City":"Portland"}""");
    }

    [Test]
    public async Task Modified_UnchangedComplexMembersAreOmitted()
    {
        using var db = BuildDbContext();
        var invoice = NewInvoice();
        db.Add(invoice);
        db.SaveChanges();

        invoice.Name = "Abc";
        // Equal contents in new instances
        invoice.Lines = [new() { Bucket = "A", Amount = 1.5m }, new() { Bucket = "B", Amount = 2m }];
        invoice.Shipping = new() { City = "Spokane" };
        db.SaveChanges();

        var log = await Assert.That(db.AuditLogs.Include(l => l.Properties).Where(l => l.State == AuditEntryState.EntityModified)).HasSingleItem();
        var prop = await Assert.That(log.Properties!).HasSingleItem();
        await Assert.That(prop.PropertyName).IsEqualTo(nameof(Invoice.Name));
    }

    [Test]
    public async Task Deleted_IncludesComplexMembers()
    {
        using var db = BuildDbContext();
        var invoice = NewInvoice();
        db.Add(invoice);
        db.SaveChanges();

        // Edited in place before the delete; the log has the stored values.
        invoice.Lines[0].Amount = 9m;
        db.Remove(invoice);
        db.SaveChanges();

        var log = await Assert.That(db.AuditLogs.Include(l => l.Properties).Where(l => l.State == AuditEntryState.EntityDeleted)).HasSingleItem();

        var lines = log.Properties!.Single(p => p.PropertyName == nameof(Invoice.Lines));
        await Assert.That(lines.OldValue).IsEqualTo("""[{"amt":"1.5","Bucket":"A"},{"amt":"2.0","Bucket":"B"}]""");
        await Assert.That(lines.NewValue).IsNull();

        var shipping = log.Properties!.Single(p => p.PropertyName == nameof(Invoice.Shipping));
        await Assert.That(shipping.OldValue).IsEqualTo("""{"City":"Spokane"}""");

        var billing = log.Properties!.Single(p => p.PropertyName == nameof(Invoice.Billing));
        await Assert.That(billing.OldValue).IsEqualTo("""{"City":"Seattle"}""");
    }

    [Test]
    public async Task Nullable_NullIsOmittedOnAdd()
    {
        using var db = BuildDbContext();

        db.Add(NewInvoice());
        db.SaveChanges();

        await Assert.That(db.AuditLogProperties.Where(p => p.PropertyName == nameof(Invoice.Remit) || p.PropertyName == nameof(Invoice.Discount))).IsEmpty();
    }

    [Test]
    public async Task Nullable_NullToValueAndBack()
    {
        using var db = BuildDbContext();
        var invoice = NewInvoice();
        db.Add(invoice);
        db.SaveChanges();

        invoice.Remit = new() { City = "Boise" };
        invoice.Discount = new() { Percent = 10m, Reason = "Loyal" };
        db.SaveChanges();

        invoice.Remit = null;
        invoice.Discount = null;
        db.SaveChanges();

        var logs = db.AuditLogs
            .Include(l => l.Properties)
            .Where(l => l.State == AuditEntryState.EntityModified)
            .OrderBy(l => l.Id)
            .ToList();
        await Assert.That(logs.Count).IsEqualTo(2);

        var remit1 = logs[0].Properties!.Single(p => p.PropertyName == nameof(Invoice.Remit));
        await Assert.That(remit1.OldValue).IsNull();
        await Assert.That(remit1.NewValue).IsEqualTo("""{"City":"Boise"}""");
        var discount1 = logs[0].Properties!.Single(p => p.PropertyName == nameof(Invoice.Discount));
        await Assert.That(discount1.OldValue).IsNull();
        await Assert.That(discount1.NewValue).IsEqualTo("""{"Percent":"10.0","Reason":"Loyal","Approval":null}""");

        var remit2 = logs[1].Properties!.Single(p => p.PropertyName == nameof(Invoice.Remit));
        await Assert.That(remit2.OldValue).IsEqualTo("""{"City":"Boise"}""");
        await Assert.That(remit2.NewValue).IsNull();
        var discount2 = logs[1].Properties!.Single(p => p.PropertyName == nameof(Invoice.Discount));
        await Assert.That(discount2.OldValue).IsEqualTo("""{"Percent":"10.0","Reason":"Loyal","Approval":null}""");
        await Assert.That(discount2.NewValue).IsNull();
    }

    [Test]
    public async Task Nullable_InstanceWithAllNullMembersIsNotNull()
    {
        using (var setup = BuildDbContext())
        {
            var invoice = NewInvoice();
            invoice.Remit = new() { City = null };
            setup.Add(invoice);
            setup.SaveChanges();
        }

        using var db = BuildDbContext();
        var loaded = db.Invoices.Single();
        await Assert.That(loaded.Remit).IsNotNull();

        loaded.Remit!.City = "Boise";
        db.SaveChanges();

        var prop = await Assert.That(db.AuditLogs.Include(l => l.Properties).Where(l => l.State == AuditEntryState.EntityModified).SelectMany(l => l.Properties!)).HasSingleItem();
        await Assert.That(prop.PropertyName).IsEqualTo(nameof(Invoice.Remit));
        await Assert.That(prop.OldValue).IsEqualTo("""{"City":null}""");
        await Assert.That(prop.NewValue).IsEqualTo("""{"City":"Boise"}""");
    }

    [Test]
    public async Task Nullable_DeletedWithNullAndNonNull()
    {
        using (var setup = BuildDbContext())
        {
            var invoice = NewInvoice();
            invoice.Discount = new() { Percent = 5m };
            setup.Add(invoice);
            setup.SaveChanges();
        }

        using var db = BuildDbContext();
        db.Remove(db.Invoices.Single());
        db.SaveChanges();

        var log = await Assert.That(db.AuditLogs.Include(l => l.Properties).Where(l => l.State == AuditEntryState.EntityDeleted)).HasSingleItem();
        await Assert.That(log.Properties!.Where(p => p.PropertyName == nameof(Invoice.Remit))).IsEmpty();
        var discount = log.Properties!.Single(p => p.PropertyName == nameof(Invoice.Discount));
        await Assert.That(discount.OldValue).IsEqualTo("""{"Percent":"5.0","Reason":null,"Approval":null}""");
    }

    [Test]
    [Arguments(nameof(Invoice.Discount))]
    [Arguments(nameof(Invoice.JsonDiscount))]
    public async Task Nullable_Nested(string member)
    {
        InvoiceDiscount Get(Invoice i) => member == nameof(Invoice.Discount) ? i.Discount! : i.JsonDiscount!;

        using (var setup = BuildDbContext())
        {
            var invoice = NewInvoice();
            invoice.Discount = new() { Percent = 5m };
            invoice.JsonDiscount = new() { Percent = 5m };
            setup.Add(invoice);
            setup.SaveChanges();
        }

        using var db = BuildDbContext();
        var loaded = db.Invoices.Single();
        await Assert.That(Get(loaded).Approval).IsNull();

        // null -> instance with all-null members
        Get(loaded).Approval = new() { By = null };
        db.SaveChanges();
        // all-null members -> value
        Get(loaded).Approval!.By = "Ann";
        db.SaveChanges();
        // value -> null
        Get(loaded).Approval = null;
        db.SaveChanges();

        var props = db.AuditLogs
            .Include(l => l.Properties)
            .Where(l => l.State == AuditEntryState.EntityModified)
            .OrderBy(l => l.Id)
            .AsEnumerable()
            .Select(l => l.Properties!.Single(p => p.PropertyName == member))
            .ToList();

        const string none = """{"Percent":"5.0","Reason":null,"Approval":null}""";
        const string empty = """{"Percent":"5.0","Reason":null,"Approval":{"By":null}}""";
        const string ann = """{"Percent":"5.0","Reason":null,"Approval":{"By":"Ann"}}""";

        await Assert.That(props.Select(p => $"{p.OldValue} -> {p.NewValue}")).IsEquivalentTo(
            [$"{none} -> {empty}", $"{empty} -> {ann}", $"{ann} -> {none}"],
            TUnit.Assertions.Enums.CollectionOrdering.Matching);

        if (member == nameof(Invoice.JsonDiscount))
        {
            await Assert.That(props[1].NewValue).IsNotNull();
            await Assert.That(props[2].NewValue).IsEqualTo(ReadColumn(nameof(Invoice.JsonDiscount)));
        }
    }

    [Test]
    public async Task Modified_CollectionNestedInComplexProperty()
    {
        using (var setup = BuildDbContext())
        {
            var invoice = NewInvoice();
            invoice.Terms = new() { Note = "n", Adjustments = [new() { Bucket = "X", Amount = 1m }] };
            setup.Add(invoice);
            setup.SaveChanges();
        }

        using var db = BuildDbContext();
        var loaded = db.Invoices.Single();
        loaded.Terms.Adjustments[0].Amount = 2m;
        db.SaveChanges();

        var prop = await Assert.That(db.AuditLogs.Include(l => l.Properties).Where(l => l.State == AuditEntryState.EntityModified).SelectMany(l => l.Properties!)).HasSingleItem();
        await Assert.That(prop.PropertyName).IsEqualTo(nameof(Invoice.Terms));
        await Assert.That(prop.OldValue).IsEqualTo("""{"Note":"n","Adjustments":[{"Amount":"1.0","Bucket":"X"}]}""");
        await Assert.That(prop.NewValue).IsEqualTo(ReadColumn(nameof(Invoice.Terms)));
    }

    [Test]
    public async Task EnumAndConvertedValuesMatchStoredJson()
    {
        using var db = BuildDbContext();
        var invoice = NewInvoice();
        invoice.Charges = [new() { Kind = ChargeKind.Credit, KindText = ChargeKind.Credit, On = new DateTimeOffset(2026, 1, 2, 3, 4, 5, TimeSpan.FromHours(-8)) }];
        db.Add(invoice);
        db.SaveChanges();

        var added = db.AuditLogProperties.Single(p => p.PropertyName == nameof(Invoice.Charges));
        await Assert.That(added.NewValue).IsEqualTo(ReadColumn(nameof(Invoice.Charges)));
        await Assert.That(added.NewValue).Contains("\"KindText\":\"Credit\"");

        var addedJson = added.NewValue;
        invoice.Charges[0].KindText = ChargeKind.Fee;
        db.SaveChanges();

        var modified = await Assert.That(db.AuditLogs.Include(l => l.Properties).Where(l => l.State == AuditEntryState.EntityModified).SelectMany(l => l.Properties!)).HasSingleItem();
        await Assert.That(modified.OldValue).IsEqualTo(addedJson);
        await Assert.That(modified.NewValue).IsEqualTo(ReadColumn(nameof(Invoice.Charges)));
    }

    [Test]
    public async Task StoreGeneratedValues_AreLoggedAfterSave()
    {
        using var db = BuildDbContext();
        var invoice = NewInvoice();
        invoice.Totals.Count = 1;
        db.Add(invoice);
        db.SaveChanges();

        var added = db.AuditLogProperties.Single(p => p.PropertyName == nameof(Invoice.Totals));
        await Assert.That(added.NewValue).IsEqualTo("""{"Count":1,"Doubled":2,"NameLength":3}""");

        // Edited member and its computed sibling
        invoice.Totals.Count = 5;
        db.SaveChanges();

        // Only a computed value changes
        invoice.Name = "Invoice";
        db.SaveChanges();

        // No change to Totals at all
        invoice.Lines[0].Amount = 9m;
        db.SaveChanges();

        var props = db.AuditLogs
            .Include(l => l.Properties)
            .Where(l => l.State == AuditEntryState.EntityModified)
            .OrderBy(l => l.Id)
            .AsEnumerable()
            .Select(l => l.Properties!.SingleOrDefault(p => p.PropertyName == nameof(Invoice.Totals)))
            .ToList();

        await Assert.That(props.Count).IsEqualTo(3);
        await Assert.That(props[0]!.OldValue).IsEqualTo("""{"Count":1,"Doubled":2,"NameLength":3}""");
        await Assert.That(props[0]!.NewValue).IsEqualTo("""{"Count":5,"Doubled":10,"NameLength":3}""");
        await Assert.That(props[1]!.OldValue).IsEqualTo("""{"Count":5,"Doubled":10,"NameLength":3}""");
        await Assert.That(props[1]!.NewValue).IsEqualTo("""{"Count":5,"Doubled":10,"NameLength":7}""");
        await Assert.That(props[2]).IsNull();
    }

    [Test]
    public async Task ExcludeProperty_AppliesToComplexMembers()
    {
        using var db = BuildDbContext(c => c.ExcludeProperty<Invoice>(x => new { x.Lines, x.Billing }));
        var invoice = NewInvoice();
        db.Add(invoice);
        db.SaveChanges();

        invoice.Lines[0].Amount = 5m;
        invoice.Billing.City = "Portland";
        db.SaveChanges();

        await Assert.That(db.AuditLogProperties.Where(p => p.PropertyName == nameof(Invoice.Lines) || p.PropertyName == nameof(Invoice.Billing))).IsEmpty();
        await Assert.That(db.AuditLogProperties.Where(p => p.PropertyName == nameof(Invoice.Shipping))).IsNotEmpty();
        await Assert.That(db.AuditLogs.Count(l => l.State == AuditEntryState.EntityModified)).IsEqualTo(0);
    }

    [Test]
    public async Task IncludeProperty_AppliesToComplexMembers()
    {
        using var db = BuildDbContext(c => c
            .ExcludeProperty()
            .IncludeProperty<Invoice>(x => x.Lines));

        db.Add(NewInvoice());
        db.SaveChanges();

        var prop = await Assert.That(db.AuditLogProperties).HasSingleItem();
        await Assert.That(prop.PropertyName).IsEqualTo(nameof(Invoice.Lines));
    }

    [Test]
    public async Task ExcludeType_AppliesToEntitiesWithComplexMembers()
    {
        using var db = BuildDbContext(c => c.Exclude<Invoice>());
        var invoice = NewInvoice();
        db.Add(invoice);
        db.SaveChanges();

        invoice.Lines[0].Amount = 5m;
        db.SaveChanges();

        await Assert.That(db.AuditLogs).IsEmpty();
    }

    [Test]
    public async Task Format_ReceivesJson()
    {
        List<object> received = [];
        using var db = BuildDbContext(c => c
            .Format<Invoice>(x => x.Lines, v => { received.Add(v); return $"len {((string)v).Length}"; })
            .FormatType<InvoiceAddress>(v => "should not be used"));

        var invoice = NewInvoice();
        db.Add(invoice);
        db.SaveChanges();

        invoice.Lines[0].Amount = 15m;
        db.SaveChanges();

        var prop = await Assert.That(db.AuditLogProperties.Where(p => p.PropertyName == nameof(Invoice.Lines) && p.OldValue != null)).HasSingleItem();
        await Assert.That(prop.OldValue).IsEqualTo("len 55");
        await Assert.That(prop.NewValue).IsEqualTo("len 56");
        await Assert.That(received).Contains("""[{"amt":"15.0","Bucket":"A"},{"amt":"2.0","Bucket":"B"}]""");

        await Assert.That(db.AuditLogProperties.Single(p => p.PropertyName == nameof(Invoice.Shipping)).NewValue).IsEqualTo("""{"City":"Spokane"}""");
    }

    private string? ReadColumn(string column)
    {
        using var cmd = SqliteConn.CreateCommand();
        cmd.CommandText = $"SELECT \"{column}\" FROM \"Invoices\"";
        return cmd.ExecuteScalar() as string;
    }

    private TestDbContext BuildDbContext(Action<AuditConfiguration>? setup = null)
    {
        var db = new TestDbContext(new DbContextOptionsBuilder<TestDbContext>()
            .UseSqlite(SqliteConn)
            .UseCoalesceAuditLogging<TestAuditLog>(x => x
                .ConfigureAudit(static (c, s) => s?.Invoke(c), setup)
            ).Options);

        db.Database.EnsureCreated();

        return db;
    }
}
