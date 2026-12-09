using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace IntelliTect.Coalesce.Testing.Util;

/// <summary>Real SQL Server databases for tests.</summary>
public static class SqlServerTestDatabase
{
    // Set in CI to a SQL Server container. When unset, LocalDB is used and tests skip if it is unavailable.
    private static readonly string ServerConnectionString = Environment.GetEnvironmentVariable("COALESCE_TEST_SQLSERVER");

    /// <summary>A connection string for <paramref name="databaseName"/>, suffixed with the runtime's major version.</summary>
    public static string ConnectionString(string databaseName) => new SqlConnectionStringBuilder(
        ServerConnectionString ?? "Server=(localdb)\\MSSQLLocalDB;Trusted_Connection=True;Timeout=5")
    {
        // Test runs for each target framework execute concurrently.
        InitialCatalog = $"{databaseName}Net{Environment.Version.Major}"
    }.ConnectionString;

    /// <summary>Drops and recreates the database of <paramref name="db"/>, skipping the test if LocalDB is unavailable.</summary>
    public static void Recreate(DbContext db)
    {
        try
        {
            db.Database.EnsureDeleted();
            db.Database.EnsureCreated();
        }
        catch (Exception ex) when (ServerConnectionString is null && IsLocalDbUnavailable(ex))
        {
            TUnit.Core.Skip.Test(ex.Message);
        }
    }

    private static bool IsLocalDbUnavailable(Exception ex) => ex switch
    {
        SqlException sql => sql.Number == 53
            || sql.Message.Contains("Could not open a connection to SQL Server")
            || sql.Message.Contains("The server was not found or was not accessible"),
        PlatformNotSupportedException => ex.Message.Contains("LocalDB is not supported on this platform"),
        _ => false
    };
}
