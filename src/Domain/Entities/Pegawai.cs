namespace K4PetCare.Domain.Entities;

public class Pegawai
{
    public int IdPegawai { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string NamaLengkap { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;

    public ICollection<Transaksi> Transaksi { get; set; } = new List<Transaksi>();
    public ICollection<RekamMedis> RekamMedis { get; set; } = new List<RekamMedis>();
}
