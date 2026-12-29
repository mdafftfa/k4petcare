namespace K4PetCare.Domain.Entities;

public class Hewan
{
    public int IdHewan { get; set; }
    public int IdPelanggan { get; set; }
    public string NamaHewan { get; set; } = string.Empty;
    public string Spesies { get; set; } = string.Empty;
    public decimal BeratBadan { get; set; }
    public string RiwayatPenyakit { get; set; } = string.Empty;

    public Pelanggan Pelanggan { get; set; } = null!;
    public ICollection<Reservasi> Reservasi { get; set; } = new List<Reservasi>();
    public ICollection<RekamMedis> RekamMedis { get; set; } = new List<RekamMedis>();
}
