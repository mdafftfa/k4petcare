using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Domain.Entities;
using K4PetCare.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence.Repositories;

public sealed class HewanRepository : Repository<Hewan>, IHewanRepository
{
    public HewanRepository(K4PetCareDbContext dbContext) : base(dbContext)
    {
    }

    public async Task<IReadOnlyList<Hewan>> ListByPelangganAsync(
        int pelangganId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet.AsNoTracking()
            .Where(h => h.IdPelanggan == pelangganId)
            .ToListAsync(cancellationToken);
    }
}
