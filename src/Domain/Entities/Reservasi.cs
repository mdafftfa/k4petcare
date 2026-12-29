namespace K4PetCare.Domain.Entities;

public class Reservasi
{
    public int IdReservasi { get; set; }
    public int IdPelanggan { get; set; }
    public int IdHewan { get; set; }
    public DateTime TanggalJadwal { get; set; }
    public string LayananTujuan { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;

    public Pelanggan Pelanggan { get; set; } = null!;
    public Hewan Hewan { get; set; } = null!;
    public ICollection<Transaksi> Transaksi { get; set; } = new List<Transaksi>();
    public ICollection<RekamMedis> RekamMedis { get; set; } = new List<RekamMedis>();
}
