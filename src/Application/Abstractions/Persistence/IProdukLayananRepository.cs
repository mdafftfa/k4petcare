using K4PetCare.Domain.Entities;

namespace K4PetCare.Application.Abstractions.Persistence;

public interface IProdukLayananRepository : IRepository<ProdukLayanan>
{
    Task<IReadOnlyList<ProdukLayanan>> ListAsync(CancellationToken cancellationToken = default);
}
