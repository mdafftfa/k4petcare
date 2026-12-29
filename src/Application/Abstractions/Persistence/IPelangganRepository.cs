using K4PetCare.Domain.Entities;

namespace K4PetCare.Application.Abstractions.Persistence;

public interface IPelangganRepository : IRepository<Pelanggan>
{
    Task<Pelanggan?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);
}
