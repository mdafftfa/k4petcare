using K4PetCare.Domain.Entities;

namespace K4PetCare.Application.Abstractions.Persistence;

public interface IRekamMedisRepository : IRepository<RekamMedis>
{
    Task<IReadOnlyList<RekamMedis>> ListByHewanAsync(int hewanId, CancellationToken cancellationToken = default);
}
