using Microsoft.Extensions.Configuration;

namespace K4PetCare.Web.Configuration;

public static class EnvFileConfiguration
{
    public static void AddEnvFile(this ConfigurationManager configuration, string contentRootPath)
    {
        var envPath = ResolveEnvPath(contentRootPath);
        if (envPath is null)
        {
            return;
        }

        var values = new Dictionary<string, string?>();
        foreach (var rawLine in File.ReadLines(envPath))
        {
            var line = rawLine.Trim();
            if (line.Length == 0 || line.StartsWith('#'))
            {
                continue;
            }

            var separatorIndex = line.IndexOf('=');
            if (separatorIndex <= 0)
            {
                continue;
            }

            var key = line[..separatorIndex].Trim();
            var value = line[(separatorIndex + 1)..].Trim();
            if (value.Length >= 2 &&
                ((value[0] == '"' && value[^1] == '"') ||
                 (value[0] == '\'' && value[^1] == '\'')))
            {
                value = value[1..^1];
            }

            if (key.Length == 0 ||
                Environment.GetEnvironmentVariable(key) is not null ||
                configuration[key] is not null)
            {
                continue;
            }

            values[key] = value;
        }

        if (values.Count > 0)
        {
            configuration.AddInMemoryCollection(values);
        }
    }

    private static string? ResolveEnvPath(string contentRootPath)
    {
        var candidates = new[]
        {
            Path.GetFullPath(Path.Combine(contentRootPath, "..", "..", ".env")),
            Path.Combine(Directory.GetCurrentDirectory(), ".env"),
            Path.Combine(contentRootPath, ".env"),
            Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "../../../.env")),
            Path.Combine(Directory.GetCurrentDirectory(), "src", "Web", ".env"),
        };

        return candidates.FirstOrDefault(File.Exists);
    }
}
