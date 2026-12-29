using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Domain.Entities;
using K4PetCare.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence.Repositories;

public sealed class DetailTransaksiRepository : Repository<DetailTransaksi>, IDetailTransaksiRepository
{
    public DetailTransaksiRepository(K4PetCareDbContext dbContext) : base(dbContext)
    {
    }

    public async Task<IReadOnlyList<DetailTransaksi>> ListByTransaksiAsync(
        int transaksiId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet.AsNoTracking()
            .Where(d => d.IdTransaksi == transaksiId)
            .ToListAsync(cancellationToken);
    }
}
