using Microsoft.Extensions.Configuration;
using Npgsql;

namespace K4PetCare.Infrastructure.Persistence;

internal static class DatabaseConnectionString
{
    public static string FromConfiguration(IConfiguration configuration)
    {
        var portValue = configuration["DB_PORT"];
        var port = int.TryParse(portValue, out var parsedPort) ? parsedPort : 5432;

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = Require(configuration, "DB_HOST"),
            Port = port,
            Database = Require(configuration, "DB_DATABASE"),
            Username = Require(configuration, "DB_USERNAME"),
            Password = Require(configuration, "DB_PASSWORD"),
            SslMode = SslMode.Require,
        };

        return builder.ConnectionString;
    }

    private static string Require(IConfiguration configuration, string key)
    {
        var value = configuration[key];
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new InvalidOperationException(
                $"Konfigurasi database '{key}' belum diatur. Tambahkan ke .env di root project atau environment variable.");
        }

        return value;
    }
}
