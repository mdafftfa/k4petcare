using System.Text.Json;

namespace K4PetCare.Web.Services;

public sealed record EmployeeProfileData(
    string Role,
    string Name,
    string Email,
    string Phone,
    string EmployeeId,
    string JobTitle,
    string? AvatarUrl);

public static class EmployeeProfileStore
{
    private const string SessionKey = "k4petcare.employee.profile";

    public static EmployeeProfileData GetDefault(string role)
    {
        return role switch
        {
            "cashier" => new EmployeeProfileData(
                role,
                "Bagas Nugroho",
                "bagas.nugroho@k4petcare.id",
                "0857-8899-1020",
                "K4-KS-007",
                "Kasir",
                null),
            "doctor" => new EmployeeProfileData(
                role,
                "drh. Ayu Lestari",
                "ayu.lestari@k4petcare.id",
                "0813-2211-4455",
                "K4-DR-003",
                "Dokter Hewan",
                null),
            "groomer" => new EmployeeProfileData(
                role,
                "Sinta Maharani",
                "sinta.maharani@k4petcare.id",
                "0821-4455-7788",
                "K4-GR-011",
                "Groomer",
                null),
            _ => new EmployeeProfileData(
                "admin",
                "Rani Puspita",
                "rani.puspita@k4petcare.id",
                "0812-3456-7890",
                "K4-AD-014",
                "Admin",
                null),
        };
    }

    public static EmployeeProfileData? Get(HttpContext context)
    {
        var raw = context.Session.GetString(SessionKey);
        if (string.IsNullOrWhiteSpace(raw))
        {
            return null;
        }

        try
        {
            return JsonSerializer.Deserialize<EmployeeProfileData>(raw);
        }
        catch (JsonException)
        {
            return null;
        }
    }

    public static EmployeeProfileData GetOrDefault(HttpContext context, string role)
    {
        return Get(context) ?? GetDefault(role);
    }

    public static void Save(HttpContext context, EmployeeProfileData profile)
    {
        context.Session.SetString(SessionKey, JsonSerializer.Serialize(profile));
    }

    public static object? GetShared(HttpContext context)
    {
        var profile = Get(context);
        return profile is null
            ? null
            : new Dictionary<string, object?>
            {
                ["role"] = profile.Role,
                ["name"] = profile.Name,
                ["email"] = profile.Email,
                ["phone"] = profile.Phone,
                ["employeeId"] = profile.EmployeeId,
                ["jobTitle"] = profile.JobTitle,
                ["avatarUrl"] = profile.AvatarUrl,
            };
    }
}
