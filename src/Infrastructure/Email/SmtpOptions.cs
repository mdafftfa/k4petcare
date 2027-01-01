using Microsoft.Extensions.Configuration;

namespace K4PetCare.Infrastructure.Email;

public sealed class SmtpOptions
{
    public const int DefaultPort = 587;
    private const string DefaultFromName = "K4PetCare";

    public string Host { get; init; } = string.Empty;

    public int Port { get; init; } = DefaultPort;

    public string Username { get; init; } = string.Empty;

    public string Password { get; init; } = string.Empty;

    public string FromEmail { get; init; } = string.Empty;

    public string FromName { get; init; } = DefaultFromName;

    public static SmtpOptions FromConfiguration(IConfiguration configuration)
    {
        var portValue = Read(configuration, "SMTP_PORT", "SMTP:Port");
        var port = int.TryParse(portValue, out var parsedPort) &&
                   parsedPort is > 0 and <= 65535
            ? parsedPort
            : DefaultPort;

        return new SmtpOptions
        {
            Host = Read(configuration, "SMTP_HOST", "SMTP:Host") ?? string.Empty,
            Port = port,
            Username = Read(configuration, "SMTP_USERNAME", "SMTP:Username") ?? string.Empty,
            Password = Read(configuration, "SMTP_PASSWORD", "SMTP:Password") ?? string.Empty,
            FromEmail = Read(configuration, "SMTP_FROM_EMAIL", "SMTP:FromEmail") ?? string.Empty,
            FromName = Read(configuration, "SMTP_FROM_NAME", "SMTP:FromName") ?? DefaultFromName,
        };
    }

    public IReadOnlyList<string> GetMissingConfigurationKeys()
    {
        var missing = new List<string>();

        if (string.IsNullOrWhiteSpace(Host))
        {
            missing.Add("SMTP_HOST");
        }

        if (string.IsNullOrWhiteSpace(Username))
        {
            missing.Add("SMTP_USERNAME");
        }

        if (string.IsNullOrWhiteSpace(Password))
        {
            missing.Add("SMTP_PASSWORD");
        }

        if (string.IsNullOrWhiteSpace(FromEmail))
        {
            missing.Add("SMTP_FROM_EMAIL");
        }

        return missing;
    }

    private static string? Read(IConfiguration configuration, params string[] keys)
    {
        foreach (var key in keys)
        {
            var value = configuration[key];
            if (!string.IsNullOrWhiteSpace(value))
            {
                return value.Trim();
            }
        }

        return null;
    }
}
