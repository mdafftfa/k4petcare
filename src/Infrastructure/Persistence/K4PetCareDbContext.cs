using K4PetCare.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace K4PetCare.Infrastructure.Persistence;

public class K4PetCareDbContext : DbContext
{
    public K4PetCareDbContext(DbContextOptions<K4PetCareDbContext> options)
        : base(options)
    {
    }

    public DbSet<Pegawai> Pegawai => Set<Pegawai>();
    public DbSet<Pelanggan> Pelanggan => Set<Pelanggan>();
    public DbSet<Hewan> Hewan => Set<Hewan>();
    public DbSet<ProdukLayanan> ProdukLayanan => Set<ProdukLayanan>();
    public DbSet<Reservasi> Reservasi => Set<Reservasi>();
    public DbSet<Transaksi> Transaksi => Set<Transaksi>();
    public DbSet<RekamMedis> RekamMedis => Set<RekamMedis>();
    public DbSet<DetailRekamMedis> DetailRekamMedis => Set<DetailRekamMedis>();
    public DbSet<DetailTransaksi> DetailTransaksi => Set<DetailTransaksi>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Pegawai>(entity =>
        {
            entity.ToTable("pegawai");
            entity.HasKey(e => e.IdPegawai);
            entity.Property(e => e.IdPegawai).HasColumnName("id_pegawai").ValueGeneratedOnAdd();
            entity.Property(e => e.Username).HasColumnName("username").HasMaxLength(100).IsRequired();
            entity.Property(e => e.Password).HasColumnName("password").HasMaxLength(255).IsRequired();
            entity.Property(e => e.NamaLengkap).HasColumnName("nama_lengkap").HasMaxLength(150).IsRequired();
            entity.Property(e => e.Role).HasColumnName("role").HasMaxLength(50).IsRequired();
        });

        modelBuilder.Entity<Pelanggan>(entity =>
        {
            entity.ToTable("pelanggan");
            entity.HasKey(e => e.IdPelanggan);
            entity.Property(e => e.IdPelanggan).HasColumnName("id_pelanggan").ValueGeneratedOnAdd();
            entity.Property(e => e.NamaPelanggan).HasColumnName("nama_pelanggan").HasMaxLength(150).IsRequired();
            entity.Property(e => e.NoHp).HasColumnName("no_hp").HasMaxLength(20).IsRequired();
            entity.Property(e => e.Email).HasColumnName("email").HasMaxLength(150).IsRequired();
            entity.Property(e => e.Password).HasColumnName("password").HasMaxLength(255).IsRequired();
        });

        modelBuilder.Entity<Hewan>(entity =>
        {
            entity.ToTable("hewan");
            entity.HasKey(e => e.IdHewan);
            entity.Property(e => e.IdHewan).HasColumnName("id_hewan").ValueGeneratedOnAdd();
            entity.Property(e => e.IdPelanggan).HasColumnName("id_pelanggan");
            entity.Property(e => e.NamaHewan).HasColumnName("nama_hewan").HasMaxLength(100).IsRequired();
            entity.Property(e => e.Spesies).HasColumnName("spesies").HasMaxLength(100).IsRequired();
            entity.Property(e => e.BeratBadan).HasColumnName("berat_badan").HasPrecision(8, 2);
            entity.Property(e => e.RiwayatPenyakit).HasColumnName("riwayat_penyakit").HasColumnType("text").IsRequired();

            entity.HasOne(e => e.Pelanggan)
                .WithMany(p => p.Hewan)
                .HasForeignKey(e => e.IdPelanggan)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ProdukLayanan>(entity =>
        {
            entity.ToTable("produk_layanan");
            entity.HasKey(e => e.IdItem);
            entity.Property(e => e.IdItem).HasColumnName("id_item").ValueGeneratedOnAdd();
            entity.Property(e => e.NamaItem).HasColumnName("nama_item").HasMaxLength(150).IsRequired();
            entity.Property(e => e.Kategori).HasColumnName("kategori").HasMaxLength(100).IsRequired();
            entity.Property(e => e.Harga).HasColumnName("harga").HasPrecision(12, 2);
            entity.Property(e => e.Stok).HasColumnName("stok");
        });

        modelBuilder.Entity<Reservasi>(entity =>
        {
            entity.ToTable("reservasi");
            entity.HasKey(e => e.IdReservasi);
            entity.Property(e => e.IdReservasi).HasColumnName("id_reservasi").ValueGeneratedOnAdd();
            entity.Property(e => e.IdPelanggan).HasColumnName("id_pelanggan");
            entity.Property(e => e.IdHewan).HasColumnName("id_hewan");
            entity.Property(e => e.TanggalJadwal).HasColumnName("tanggal_jadwal").HasColumnType("timestamp with time zone");
            entity.Property(e => e.LayananTujuan).HasColumnName("layanan_tujuan").HasMaxLength(150).IsRequired();
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(50).IsRequired();

            entity.HasOne(e => e.Pelanggan)
                .WithMany(p => p.Reservasi)
                .HasForeignKey(e => e.IdPelanggan)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Hewan)
                .WithMany(h => h.Reservasi)
                .HasForeignKey(e => e.IdHewan)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Transaksi>(entity =>
        {
            entity.ToTable("transaksi");
            entity.HasKey(e => e.IdTransaksi);
            entity.Property(e => e.IdTransaksi).HasColumnName("id_transaksi").ValueGeneratedOnAdd();
            entity.Property(e => e.IdReservasi).HasColumnName("id_reservasi");
            entity.Property(e => e.IdPegawai).HasColumnName("id_pegawai");
            entity.Property(e => e.TotalBayar).HasColumnName("total_bayar").HasPrecision(12, 2);
            entity.Property(e => e.WaktuBayar).HasColumnName("waktu_bayar").HasColumnType("timestamp with time zone");

            entity.HasOne(e => e.Reservasi)
                .WithMany(r => r.Transaksi)
                .HasForeignKey(e => e.IdReservasi)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Pegawai)
                .WithMany(p => p.Transaksi)
                .HasForeignKey(e => e.IdPegawai)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<RekamMedis>(entity =>
        {
            entity.ToTable("rekam_medis");
            entity.HasKey(e => e.IdRekamMedis);
            entity.Property(e => e.IdRekamMedis).HasColumnName("id_rekam_medis").ValueGeneratedOnAdd();
            entity.Property(e => e.IdReservasi).HasColumnName("id_reservasi");
            entity.Property(e => e.IdHewan).HasColumnName("id_hewan");
            entity.Property(e => e.IdPegawai).HasColumnName("id_pegawai");
            entity.Property(e => e.HasilDiagnosis).HasColumnName("hasil_diagnosis").HasColumnType("text").IsRequired();

            entity.HasOne(e => e.Reservasi)
                .WithMany(r => r.RekamMedis)
                .HasForeignKey(e => e.IdReservasi)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Hewan)
                .WithMany(h => h.RekamMedis)
                .HasForeignKey(e => e.IdHewan)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Pegawai)
                .WithMany(p => p.RekamMedis)
                .HasForeignKey(e => e.IdPegawai)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<DetailRekamMedis>(entity =>
        {
            entity.ToTable("detail_rekam_medis");
            entity.HasKey(e => e.IdDetailRekamMedis);
            entity.Property(e => e.IdDetailRekamMedis).HasColumnName("id_detail_rekam_medis").ValueGeneratedOnAdd();
            entity.Property(e => e.IdRekamMedis).HasColumnName("id_rekam_medis");
            entity.Property(e => e.IdItem).HasColumnName("id_item");
            entity.Property(e => e.Jumlah).HasColumnName("jumlah");
            entity.Property(e => e.AturanPakai).HasColumnName("aturan_pakai").HasColumnType("text").IsRequired();

            entity.HasOne(e => e.RekamMedis)
                .WithMany(r => r.DetailRekamMedis)
                .HasForeignKey(e => e.IdRekamMedis)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.ProdukLayanan)
                .WithMany(p => p.DetailRekamMedis)
                .HasForeignKey(e => e.IdItem)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<DetailTransaksi>(entity =>
        {
            entity.ToTable("detail_transaksi");
            entity.HasKey(e => e.IdDetailTransaksi);
            entity.Property(e => e.IdDetailTransaksi).HasColumnName("id_detail_transaksi").ValueGeneratedOnAdd();
            entity.Property(e => e.IdTransaksi).HasColumnName("id_transaksi");
            entity.Property(e => e.IdItem).HasColumnName("id_item");
            entity.Property(e => e.Jumlah).HasColumnName("jumlah");
            entity.Property(e => e.Subtotal).HasColumnName("subtotal").HasPrecision(12, 2);

            entity.HasOne(e => e.Transaksi)
                .WithMany(t => t.DetailTransaksi)
                .HasForeignKey(e => e.IdTransaksi)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.ProdukLayanan)
                .WithMany(p => p.DetailTransaksi)
                .HasForeignKey(e => e.IdItem)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
