using K4PetCare.Domain.Entities;

namespace K4PetCare.Application.Abstractions.Persistence;

public interface IHewanRepository : IRepository<Hewan>
{
    Task<IReadOnlyList<Hewan>> ListByPelangganAsync(int pelangganId, CancellationToken cancellationToken = default);
}
