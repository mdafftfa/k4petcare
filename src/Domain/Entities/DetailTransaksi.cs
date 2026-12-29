namespace K4PetCare.Domain.Entities;

public class DetailTransaksi
{
    public int IdDetailTransaksi { get; set; }
    public int IdTransaksi { get; set; }
    public int IdItem { get; set; }
    public int Jumlah { get; set; }
    public decimal Subtotal { get; set; }

    public Transaksi Transaksi { get; set; } = null!;
    public ProdukLayanan ProdukLayanan { get; set; } = null!;
}
