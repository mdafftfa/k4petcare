namespace K4PetCare.Domain.Entities;

public class DetailRekamMedis
{
    public int IdDetailRekamMedis { get; set; }
    public int IdRekamMedis { get; set; }
    public int IdItem { get; set; }
    public int Jumlah { get; set; }
    public string AturanPakai { get; set; } = string.Empty;

    public RekamMedis RekamMedis { get; set; } = null!;
    public ProdukLayanan ProdukLayanan { get; set; } = null!;
}
