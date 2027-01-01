using System.Collections.Frozen;

namespace K4PetCare.Application.Abstractions.Storage;

public static class UploadPolicy
{
    public const int MaxFileNameLength = 255;
    public const long MaxImageSizeBytes = 10 * 1024 * 1024;

    public static FrozenDictionary<string, string> ImageExtensions { get; } =
        new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            ["image/jpeg"] = ".jpg",
            ["image/png"] = ".png",
            ["image/webp"] = ".webp",
        }.ToFrozenDictionary(StringComparer.OrdinalIgnoreCase);

    public static FrozenSet<string> AllowedFolders { get; } =
        new[]
        {
            "grooming",
            "employee-avatars",
            "products",
            "pets",
        }.ToFrozenSet(StringComparer.Ordinal);

    public static bool TryGetImageExtension(string? contentType, out string extension)
    {
        if (contentType is null)
        {
            extension = string.Empty;
            return false;
        }

        return ImageExtensions.TryGetValue(contentType.Trim(), out extension!);
    }

    public static string? NormalizeFolder(string? folder)
    {
        if (string.IsNullOrWhiteSpace(folder))
        {
            return null;
        }

        var normalized = folder.Trim().ToLowerInvariant();
        return AllowedFolders.Contains(normalized) ? normalized : null;
    }
}
