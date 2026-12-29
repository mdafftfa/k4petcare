using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Domain.Entities;
using K4PetCare.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence.Repositories;

public sealed class ProdukLayananRepository : Repository<ProdukLayanan>, IProdukLayananRepository
{
    public ProdukLayananRepository(K4PetCareDbContext dbContext) : base(dbContext)
    {
    }

    public async Task<IReadOnlyList<ProdukLayanan>> ListAsync(CancellationToken cancellationToken = default)
    {
        return await DbSet.AsNoTracking().ToListAsync(cancellationToken);
    }
}
