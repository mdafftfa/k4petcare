using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Domain.Entities;
using K4PetCare.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence.Repositories;

public sealed class PegawaiRepository : Repository<Pegawai>, IPegawaiRepository
{
    public PegawaiRepository(K4PetCareDbContext dbContext) : base(dbContext)
    {
    }

    public Task<Pegawai?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default)
    {
        return DbSet.AsNoTracking().FirstOrDefaultAsync(p => p.Username == username, cancellationToken);
    }
}
