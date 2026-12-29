using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Domain.Entities;
using K4PetCare.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence.Repositories;

public sealed class PelangganRepository : Repository<Pelanggan>, IPelangganRepository
{
    public PelangganRepository(K4PetCareDbContext dbContext) : base(dbContext)
    {
    }

    public Task<Pelanggan?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        return DbSet.AsNoTracking().FirstOrDefaultAsync(p => p.Email == email, cancellationToken);
    }
}
