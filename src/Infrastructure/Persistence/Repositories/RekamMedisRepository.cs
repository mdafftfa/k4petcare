using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Domain.Entities;
using K4PetCare.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence.Repositories;

public sealed class RekamMedisRepository : Repository<RekamMedis>, IRekamMedisRepository
{
    public RekamMedisRepository(K4PetCareDbContext dbContext) : base(dbContext)
    {
    }

    public async Task<IReadOnlyList<RekamMedis>> ListByHewanAsync(
        int hewanId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet.AsNoTracking()
            .Where(r => r.IdHewan == hewanId)
            .ToListAsync(cancellationToken);
    }
}
