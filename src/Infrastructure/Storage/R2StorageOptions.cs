using Microsoft.Extensions.Configuration;

namespace K4PetCare.Infrastructure.Storage;

public sealed class R2StorageOptions
{
    public const int DefaultPresignedUrlExpiryMinutes = 10;
    public const int MaxPresignedUrlExpiryMinutes = 60;

    public string AccountId { get; init; } = string.Empty;

    public string AccessKeyId { get; init; } = string.Empty;

    public string SecretAccessKey { get; init; } = string.Empty;

    public string BucketName { get; init; } = string.Empty;

    public string PublicUrl { get; init; } = string.Empty;

    public string Endpoint { get; init; } = string.Empty;

    public int PresignedUrlExpiryMinutes { get; init; } = DefaultPresignedUrlExpiryMinutes;

    public static R2StorageOptions FromConfiguration(IConfiguration configuration)
    {
        var accountId = Read(configuration, "R2_ACCOUNT_ID", "R2:AccountId");
        var endpoint = Read(configuration, "R2_ENDPOINT", "R2:Endpoint");
        if (string.IsNullOrEmpty(endpoint) && !string.IsNullOrEmpty(accountId))
        {
            endpoint = $"https://{accountId}.r2.cloudflarestorage.com";
        }

        var expiryValue = Read(
            configuration,
            "R2_PRESIGNED_URL_EXPIRY_MINUTES",
            "R2:PresignedUrlExpiryMinutes");
        var expiryMinutes = int.TryParse(expiryValue, out var parsedExpiry)
            ? Math.Clamp(parsedExpiry, 1, MaxPresignedUrlExpiryMinutes)
            : DefaultPresignedUrlExpiryMinutes;

        return new R2StorageOptions
        {
            AccountId = accountId ?? string.Empty,
            AccessKeyId = Read(
                configuration,
                "R2_ACCESS_KEY_ID",
                "R2:AccessKeyId") ?? string.Empty,
            SecretAccessKey = Read(
                configuration,
                "R2_SECRET_ACCESS_KEY",
                "R2:SecretAccessKey") ?? string.Empty,
            BucketName = Read(
                configuration,
                "R2_BUCKET_NAME",
                "R2:BucketName") ?? string.Empty,
            PublicUrl = (Read(
                configuration,
                "R2_PUBLIC_URL",
                "R2:PublicUrl") ?? string.Empty).TrimEnd('/'),
            Endpoint = (endpoint ?? string.Empty).TrimEnd('/'),
            PresignedUrlExpiryMinutes = expiryMinutes,
        };
    }

    public IReadOnlyList<string> GetMissingConfigurationKeys()
    {
        var missing = new List<string>();

        if (string.IsNullOrWhiteSpace(AccessKeyId))
        {
            missing.Add("R2_ACCESS_KEY_ID");
        }

        if (string.IsNullOrWhiteSpace(SecretAccessKey))
        {
            missing.Add("R2_SECRET_ACCESS_KEY");
        }

        if (string.IsNullOrWhiteSpace(BucketName))
        {
            missing.Add("R2_BUCKET_NAME");
        }

        if (string.IsNullOrWhiteSpace(Endpoint))
        {
            missing.Add("R2_ACCOUNT_ID");
        }

        if (string.IsNullOrWhiteSpace(PublicUrl))
        {
            missing.Add("R2_PUBLIC_URL");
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
