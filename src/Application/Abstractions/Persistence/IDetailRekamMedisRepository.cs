using K4PetCare.Domain.Entities;

namespace K4PetCare.Application.Abstractions.Persistence;

public interface IDetailRekamMedisRepository : IRepository<DetailRekamMedis>
{
    Task<IReadOnlyList<DetailRekamMedis>> ListByRekamMedisAsync(int rekamMedisId, CancellationToken cancellationToken = default);
}
