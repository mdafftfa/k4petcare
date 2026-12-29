using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Domain.Entities;
using K4PetCare.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence.Repositories;

public sealed class DetailRekamMedisRepository : Repository<DetailRekamMedis>, IDetailRekamMedisRepository
{
    public DetailRekamMedisRepository(K4PetCareDbContext dbContext) : base(dbContext)
    {
    }

    public async Task<IReadOnlyList<DetailRekamMedis>> ListByRekamMedisAsync(
        int rekamMedisId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet.AsNoTracking()
            .Where(d => d.IdRekamMedis == rekamMedisId)
            .ToListAsync(cancellationToken);
    }
}
