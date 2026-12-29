namespace K4PetCare.Domain.Entities;

public class Pelanggan
{
    public int IdPelanggan { get; set; }
    public string NamaPelanggan { get; set; } = string.Empty;
    public string NoHp { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;

    public ICollection<Hewan> Hewan { get; set; } = new List<Hewan>();
    public ICollection<Reservasi> Reservasi { get; set; } = new List<Reservasi>();
}
