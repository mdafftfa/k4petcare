using K4PetCare.Domain.Entities;

namespace K4PetCare.Application.Abstractions.Persistence;

public interface IPegawaiRepository : IRepository<Pegawai>
{
    Task<Pegawai?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default);
}
