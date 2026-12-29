namespace K4PetCare.Domain.Entities;

public class Transaksi
{
    public int IdTransaksi { get; set; }
    public int IdReservasi { get; set; }
    public int IdPegawai { get; set; }
    public decimal TotalBayar { get; set; }
    public DateTime WaktuBayar { get; set; }

    public Reservasi Reservasi { get; set; } = null!;
    public Pegawai Pegawai { get; set; } = null!;
    public ICollection<DetailTransaksi> DetailTransaksi { get; set; } = new List<DetailTransaksi>();
}
