namespace K4PetCare.Domain.Entities;

public class RekamMedis
{
    public int IdRekamMedis { get; set; }
    public int IdReservasi { get; set; }
    public int IdHewan { get; set; }
    public int IdPegawai { get; set; }
    public string HasilDiagnosis { get; set; } = string.Empty;

    public Reservasi Reservasi { get; set; } = null!;
    public Hewan Hewan { get; set; } = null!;
    public Pegawai Pegawai { get; set; } = null!;
    public ICollection<DetailRekamMedis> DetailRekamMedis { get; set; } = new List<DetailRekamMedis>();
}
