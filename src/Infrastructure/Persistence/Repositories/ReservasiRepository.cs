using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Domain.Entities;
using K4PetCare.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence.Repositories;

public sealed class ReservasiRepository : Repository<Reservasi>, IReservasiRepository
{
    public ReservasiRepository(K4PetCareDbContext dbContext) : base(dbContext)
    {
    }

    public async Task<IReadOnlyList<Reservasi>> ListByPelangganAsync(
        int pelangganId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet.AsNoTracking()
            .Where(r => r.IdPelanggan == pelangganId)
            .ToListAsync(cancellationToken);
    }
}
