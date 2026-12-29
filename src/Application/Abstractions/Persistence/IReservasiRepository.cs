using K4PetCare.Domain.Entities;

namespace K4PetCare.Application.Abstractions.Persistence;

public interface IReservasiRepository : IRepository<Reservasi>
{
    Task<IReadOnlyList<Reservasi>> ListByPelangganAsync(int pelangganId, CancellationToken cancellationToken = default);
}
