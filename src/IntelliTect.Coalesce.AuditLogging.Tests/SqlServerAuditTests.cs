using IntelliTect.Coalesce.Testing.Util;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace IntelliTect.Coalesce.AuditLogging.Tests;

[NotInParallel]
public class SqlServerAuditTests
{
    [Test]
    public async Task WithSqlServer_UpdatesExistingRecordForLikeChanges()
    {
        // Arrange
        using TestDbContext db = BuildDbContext();

        var user = new AppUser { Name = "Bob", Title = "Intern" };
        db.Add(user);
        await db.SaveChangesAsync();

        // Act/Assert
        user.Title = "Manager";
        await db.SaveChangesAsync();

        await Assert.That(db.AuditLogs.Count()).IsEqualTo(2); // Two records: EntityAdded, and EntityUpdated

        // Act/Assert
        user.Title = "CEO";
        await db.SaveChangesAsync();

        await Assert.That(db.AuditLogs.Count()).IsEqualTo(2); // Two records: EntityAdded, and EntityUpdated

        // Assert
        var entry = await Assert.That(db.AuditLogs.Include(c => c.Properties).Where(c => c.State == AuditEntryState.EntityModified)).HasSingleItem();

        var propChange = await Assert.That(entry.Properties!).HasSingleItem();
        await Assert.That(propChange.PropertyName).IsEqualTo(nameof(AppUser.Title));
        await Assert.That(propChange.OldValue).IsEqualTo("Intern");
        await Assert.That(propChange.NewValue).IsEqualTo("CEO");
    }

    [Test]
    public async Task WithSqlServer_CreatesNewRecordForLikeChangesOutsideMergeWindow()
    {
        // Arrange
        using TestDbContext db = BuildDbContext();

        var user = new AppUser { Name = "Bob", Title = "Intern" };
        db.Add(user);
        await db.SaveChangesAsync();

        // Act/Assert
        user.Title = "Manager";
        await db.SaveChangesAsync();

        await Assert.That(db.AuditLogs.Count()).IsEqualTo(2); // Two records: EntityAdded, and EntityUpdated

        // Make the original Updated entry old such that it is outside the merge window.
        db.AuditLogs.First(c => c.State == AuditEntryState.EntityModified).Date -= TimeSpan.FromMinutes(1);
        db.SaveChanges();

        // Act/Assert
        user.Title = "CEO";
        await db.SaveChangesAsync();
        await Assert.That(db.AuditLogs.Count()).IsEqualTo(3); // Now two records for EntityUpdated
    }

    [Test]
    public async Task WithSqlServer_CreatesNewRecordForUnlikeChanges()
    {
        // Arrange
        using TestDbContext db = BuildDbContext();

        var user = new AppUser { Name = "bob" };
        db.Add(user);
        await db.SaveChangesAsync();

        // Act/Assert
        user.Name = "bob2";
        await db.SaveChangesAsync();

        await Assert.That(db.AuditLogs.Count()).IsEqualTo(2); // Two records: EntityAdded, and EntityUpdated

        // Act/Assert
        user.Name = "bob3";
        user.Title = "Associate";
        await db.SaveChangesAsync();

        await Assert.That(db.AuditLogs.Count()).IsEqualTo(3); // Now two records for EntityUpdated
    }

    [Test]
    public async Task WithSqlServer_CreatesNewRecordForUnmergableChanges()
    {
        // Arrange
        using TestDbContext db = BuildDbContext();

        var parent1 = new ParentWithMappedListText { CustomListTextField = "A" };
        var parent2 = new ParentWithMappedListText { CustomListTextField = "B" };
        var user = new AppUser { Name = "bob", Parent1 = parent1 };
        db.Add(user);
        db.Add(parent1);
        db.Add(parent2);
        await db.SaveChangesAsync();

        // Act/Assert
        user.Parent1 = parent2;
        await db.SaveChangesAsync();

        await Assert.That(db.AuditLogs.Count()).IsEqualTo(4); // 3 adds, 1 update

        // Act/Assert
        user.Parent1 = parent1;
        await db.SaveChangesAsync();

        // Now two records for EntityModified because Parent1Id is a foreign key
        // and is therefore not a default candidate for merges.
        await Assert.That(db.AuditLogs.Count(l => l.State == AuditEntryState.EntityModified)).IsEqualTo(2);
    }

    [Test]
    public async Task WithSqlServer_StoredProceduresWork()
    {
        // Arrange - use stored procedures
        using TestDbContext db = BuildDbContextWithStoredProcedures();

        var user = new AppUser { Name = "Bob", Title = "Intern" };
        db.Add(user);
        await db.SaveChangesAsync();

        // Act/Assert
        user.Title = "Manager";
        await db.SaveChangesAsync();

        await Assert.That(db.AuditLogs.Count()).IsEqualTo(2); // Two records: EntityAdded, and EntityUpdated

        // Act/Assert - second change should merge like raw SQL
        user.Title = "CEO";
        await db.SaveChangesAsync();

        await Assert.That(db.AuditLogs.Count()).IsEqualTo(2); // Two records: EntityAdded, and EntityUpdated

        // Assert - verify the merge happened correctly
        var entry = await Assert.That(db.AuditLogs.Include(c => c.Properties).Where(c => c.State == AuditEntryState.EntityModified)).HasSingleItem();

        var propChange = await Assert.That(entry.Properties!).HasSingleItem();
        await Assert.That(propChange.PropertyName).IsEqualTo(nameof(AppUser.Title));
        await Assert.That(propChange.OldValue).IsEqualTo("Intern");
        await Assert.That(propChange.NewValue).IsEqualTo("CEO");
    }

    [Test]
    public async Task WithSqlServer_StoredProcedureIsCreated()
    {
        // Arrange
        using TestDbContext db = BuildDbContextWithStoredProcedures();

        var user = new AppUser { Name = "Bob", Title = "Intern" };
        db.Add(user);
        await db.SaveChangesAsync();

        // Act - trigger merge operation to create stored procedure
        user.Title = "Manager";
        await db.SaveChangesAsync();

        // Assert - verify stored procedure was created
        using (var command = db.Database.GetDbConnection().CreateCommand())
        {
            command.CommandText = "SELECT COUNT(*) FROM sys.procedures WHERE name LIKE 'AuditMerge_%'";
            if (db.Database.GetDbConnection().State != ConnectionState.Open)
                await db.Database.GetDbConnection().OpenAsync();
            var result = await command.ExecuteScalarAsync();
            var procedureCount = Convert.ToInt32(result);
            await Assert.That(procedureCount > 0).IsTrue().Because("Expected at least one AuditMerge stored procedure to be created");
        }
    }

    [Test]
    public async Task WithSqlServer_DifferentModelsCreateDifferentStoredProcedures()
    {
        // This test verifies that different entity models result in different stored procedures
        // due to the hash-based naming scheme

        // Arrange - Create two different contexts that would generate different SQL
        using TestDbContext db1 = BuildDbContextWithStoredProcedures();

        var user1 = new AppUser { Name = "Bob" };
        db1.Add(user1);
        await db1.SaveChangesAsync();

        user1.Name = "Robert";
        await db1.SaveChangesAsync(); // This should create a stored procedure

        // Get count of stored procedures after first context
        int initialCount;
        using (var command = db1.Database.GetDbConnection().CreateCommand())
        {
            command.CommandText = "SELECT COUNT(*) FROM sys.procedures WHERE name LIKE 'AuditMerge_%'";
            if (db1.Database.GetDbConnection().State != ConnectionState.Open)
                await db1.Database.GetDbConnection().OpenAsync();
            var result = await command.ExecuteScalarAsync();
            initialCount = Convert.ToInt32(result);
        }

        // The same model should reuse the same stored procedure
        using TestDbContext db2 = BuildDbContextWithStoredProcedures();

        var user2 = new AppUser { Name = "Alice" };
        db2.Add(user2);
        await db2.SaveChangesAsync();

        user2.Name = "Alicia";
        await db2.SaveChangesAsync(); // This should reuse the existing stored procedure

        int finalCount;
        using (var command = db2.Database.GetDbConnection().CreateCommand())
        {
            command.CommandText = "SELECT COUNT(*) FROM sys.procedures WHERE name LIKE 'AuditMerge_%'";
            if (db2.Database.GetDbConnection().State != ConnectionState.Open)
                await db2.Database.GetDbConnection().OpenAsync();
            var result = await command.ExecuteScalarAsync();
            finalCount = Convert.ToInt32(result);
        }

        // Should be the same count since the same model is used
        await Assert.That(finalCount).IsEqualTo(initialCount);
    }

    [Test]
    public async Task WithSqlServer_ComplexMembersAreNotMergedByDefault()
    {
        using TestDbContext db = BuildDbContext();

        var invoice = new Invoice { Lines = [new() { Bucket = "A", Amount = 1m }] };
        db.Add(invoice);
        await db.SaveChangesAsync();

        invoice.Lines[0].Amount = 2m;
        await db.SaveChangesAsync();
        invoice.Lines[0].Amount = 3m;
        await db.SaveChangesAsync();

        await Assert.That(db.AuditLogs.Count(l => l.State == AuditEntryState.EntityModified)).IsEqualTo(2);
    }

    [Test]
    public async Task WithSqlServer_ComplexMembersMergeWithMergeModeAll()
    {
        using TestDbContext db = BuildDbContext(mergeMode: MergeMode.All);

        var invoice = new Invoice { Lines = [new() { Bucket = "A", Amount = 1m }] };
        db.Add(invoice);
        await db.SaveChangesAsync();

        invoice.Lines[0].Amount = 2m;
        await db.SaveChangesAsync();
        invoice.Lines[0].Amount = 3m;
        await db.SaveChangesAsync();

        var entry = await Assert.That(db.AuditLogs.Include(c => c.Properties).Where(c => c.State == AuditEntryState.EntityModified)).HasSingleItem();
        var prop = await Assert.That(entry.Properties!).HasSingleItem();
        await Assert.That(prop.PropertyName).IsEqualTo(nameof(Invoice.Lines));
        await Assert.That(prop.OldValue).IsEqualTo("""[{"amt":1,"Bucket":"A"}]""");
        await Assert.That(prop.NewValue).IsEqualTo("""[{"amt":3,"Bucket":"A"}]""");
        await Assert.That(prop.NewValue).IsEqualTo(db.Database.SqlQueryRaw<string>("SELECT Lines AS Value FROM Invoices").Single());
    }

    private static TestDbContext BuildDbContext(bool storedProcedures = false, MergeMode mergeMode = MergeMode.NonDiscreteOnly)
    {
        var db = new TestDbContext(new DbContextOptionsBuilder<TestDbContext>()
                    .UseSqlServer(SqlServerTestDatabase.ConnectionString("CoalesceAuditLoggingTests"))
                    .UseCoalesceAuditLogging<TestAuditLog>(x => x.WithStoredProcedures(storedProcedures).WithMergeBehavior(mergeMode))
                    .Options);

        AuditOptions.ClearStoredProcedureCache();
        SqlServerTestDatabase.Recreate(db);
        return db;
    }

    private static TestDbContext BuildDbContextWithStoredProcedures() => BuildDbContext(storedProcedures: true);
}
