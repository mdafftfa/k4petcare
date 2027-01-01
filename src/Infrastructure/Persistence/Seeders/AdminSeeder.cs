using K4PetCare.Domain.Entities;
using K4PetCare.Infrastructure.Security;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence.Seeders;

public static class AdminSeeder
{
    /// <summary>
    /// Menambahkan akun admin ke tabel pegawai jika username belum ada.
    /// Mengembalikan true jika akun baru dibuat, false jika akun sudah ada.
    /// </summary>
    public static async Task<bool> SeedAsync(
        K4PetCareDbContext dbContext,
        string username,
        string password,
        string namaLengkap,
        CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(username);
        ArgumentException.ThrowIfNullOrWhiteSpace(password);
        ArgumentException.ThrowIfNullOrWhiteSpace(namaLengkap);

        var normalizedUsername = username.Trim();
        var exists = await dbContext.Pegawai
            .AsNoTracking()
            .AnyAsync(p => p.Username == normalizedUsername, cancellationToken);

        if (exists)
        {
            return false;
        }

        dbContext.Pegawai.Add(new Pegawai
        {
            Username = normalizedUsername,
            Password = PasswordHasher.Hash(password),
            NamaLengkap = namaLengkap.Trim(),
            Role = "admin",
        });

        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }
}
