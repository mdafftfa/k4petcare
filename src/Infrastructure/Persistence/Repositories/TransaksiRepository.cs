using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Domain.Entities;
using K4PetCare.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence.Repositories;

public sealed class TransaksiRepository : Repository<Transaksi>, ITransaksiRepository
{
    public TransaksiRepository(K4PetCareDbContext dbContext) : base(dbContext)
    {
    }

    public async Task<IReadOnlyList<Transaksi>> ListByReservasiAsync(
        int reservasiId,
        CancellationToken cancellationToken = default)
    {
        return await DbSet.AsNoTracking()
            .Where(t => t.IdReservasi == reservasiId)
            .ToListAsync(cancellationToken);
    }
}
