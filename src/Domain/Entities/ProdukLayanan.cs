namespace K4PetCare.Domain.Entities;

public class ProdukLayanan
{
    public int IdItem { get; set; }
    public string NamaItem { get; set; } = string.Empty;
    public string Kategori { get; set; } = string.Empty;
    public decimal Harga { get; set; }
    public int Stok { get; set; }

    public ICollection<DetailRekamMedis> DetailRekamMedis { get; set; } = new List<DetailRekamMedis>();
    public ICollection<DetailTransaksi> DetailTransaksi { get; set; } = new List<DetailTransaksi>();
}
