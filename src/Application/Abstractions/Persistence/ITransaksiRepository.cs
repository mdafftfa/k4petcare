using K4PetCare.Domain.Entities;

namespace K4PetCare.Application.Abstractions.Persistence;

public interface ITransaksiRepository : IRepository<Transaksi>
{
    Task<IReadOnlyList<Transaksi>> ListByReservasiAsync(int reservasiId, CancellationToken cancellationToken = default);
}
