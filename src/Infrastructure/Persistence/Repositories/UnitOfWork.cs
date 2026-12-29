using K4PetCare.Application.Abstractions.Persistence;

namespace K4PetCare.Infrastructure.Persistence.Repositories;

public sealed class UnitOfWork : IUnitOfWork
{
    private readonly K4PetCareDbContext _dbContext;

    public UnitOfWork(K4PetCareDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return _dbContext.SaveChangesAsync(cancellationToken);
    }
}
