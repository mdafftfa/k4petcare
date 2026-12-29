using K4PetCare.Domain.Entities;

namespace K4PetCare.Application.Abstractions.Persistence;

public interface IDetailTransaksiRepository : IRepository<DetailTransaksi>
{
    Task<IReadOnlyList<DetailTransaksi>> ListByTransaksiAsync(int transaksiId, CancellationToken cancellationToken = default);
}
