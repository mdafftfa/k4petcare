using Microsoft.Extensions.Configuration;

namespace K4PetCare.Infrastructure.Persistence.Seeders;

public static class DatabaseSeeder
{
    /// <summary>
    /// Menjalankan semua seeder yang terdaftar secara berurutan.
    /// Tambahkan seeder baru ke method ini agar otomatis ikut berjalan.
    /// </summary>
    public static async Task RunAllAsync(
        K4PetCareDbContext dbContext,
        IConfiguration configuration,
        CancellationToken cancellationToken = default)
    {
        var adminUsername = configuration["ADMIN_USERNAME"];
        var adminPassword = configuration["ADMIN_PASSWORD"];
        var adminFullName = configuration["ADMIN_FULL_NAME"];

        if (string.IsNullOrWhiteSpace(adminPassword))
        {
            Console.Error.WriteLine(
                "ADMIN_PASSWORD belum diatur. Tambahkan ADMIN_PASSWORD ke .env atau environment variable.");
            Environment.ExitCode = 1;
            return;
        }

        var username = string.IsNullOrWhiteSpace(adminUsername) ? "admin" : adminUsername;
        var created = await AdminSeeder.SeedAsync(
            dbContext,
            username,
            adminPassword,
            string.IsNullOrWhiteSpace(adminFullName) ? "Administrator" : adminFullName,
            cancellationToken);

        Console.WriteLine(created
            ? $"Akun admin '{username}' berhasil dibuat."
            : $"Akun admin '{username}' sudah ada. Tidak ada perubahan.");
    }
}
