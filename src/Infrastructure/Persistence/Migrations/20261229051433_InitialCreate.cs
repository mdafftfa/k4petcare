using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace K4PetCare.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "pegawai",
                columns: table => new
                {
                    id_pegawai = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    username = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    password = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    nama_lengkap = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    role = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_pegawai", x => x.id_pegawai);
                });

            migrationBuilder.CreateTable(
                name: "pelanggan",
                columns: table => new
                {
                    id_pelanggan = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    nama_pelanggan = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    no_hp = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    email = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    password = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_pelanggan", x => x.id_pelanggan);
                });

            migrationBuilder.CreateTable(
                name: "produk_layanan",
                columns: table => new
                {
                    id_item = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    nama_item = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    kategori = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    harga = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                    stok = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_produk_layanan", x => x.id_item);
                });

            migrationBuilder.CreateTable(
                name: "hewan",
                columns: table => new
                {
                    id_hewan = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    id_pelanggan = table.Column<int>(type: "integer", nullable: false),
                    nama_hewan = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    spesies = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    berat_badan = table.Column<decimal>(type: "numeric(8,2)", precision: 8, scale: 2, nullable: false),
                    riwayat_penyakit = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_hewan", x => x.id_hewan);
                    table.ForeignKey(
                        name: "FK_hewan_pelanggan_id_pelanggan",
                        column: x => x.id_pelanggan,
                        principalTable: "pelanggan",
                        principalColumn: "id_pelanggan",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "reservasi",
                columns: table => new
                {
                    id_reservasi = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    id_pelanggan = table.Column<int>(type: "integer", nullable: false),
                    id_hewan = table.Column<int>(type: "integer", nullable: false),
                    tanggal_jadwal = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    layanan_tujuan = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    status = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_reservasi", x => x.id_reservasi);
                    table.ForeignKey(
                        name: "FK_reservasi_hewan_id_hewan",
                        column: x => x.id_hewan,
                        principalTable: "hewan",
                        principalColumn: "id_hewan",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_reservasi_pelanggan_id_pelanggan",
                        column: x => x.id_pelanggan,
                        principalTable: "pelanggan",
                        principalColumn: "id_pelanggan",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "rekam_medis",
                columns: table => new
                {
                    id_rekam_medis = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    id_reservasi = table.Column<int>(type: "integer", nullable: false),
                    id_hewan = table.Column<int>(type: "integer", nullable: false),
                    id_pegawai = table.Column<int>(type: "integer", nullable: false),
                    hasil_diagnosis = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_rekam_medis", x => x.id_rekam_medis);
                    table.ForeignKey(
                        name: "FK_rekam_medis_hewan_id_hewan",
                        column: x => x.id_hewan,
                        principalTable: "hewan",
                        principalColumn: "id_hewan",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_rekam_medis_pegawai_id_pegawai",
                        column: x => x.id_pegawai,
                        principalTable: "pegawai",
                        principalColumn: "id_pegawai",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_rekam_medis_reservasi_id_reservasi",
                        column: x => x.id_reservasi,
                        principalTable: "reservasi",
                        principalColumn: "id_reservasi",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "transaksi",
                columns: table => new
                {
                    id_transaksi = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    id_reservasi = table.Column<int>(type: "integer", nullable: false),
                    id_pegawai = table.Column<int>(type: "integer", nullable: false),
                    total_bayar = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                    waktu_bayar = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_transaksi", x => x.id_transaksi);
                    table.ForeignKey(
                        name: "FK_transaksi_pegawai_id_pegawai",
                        column: x => x.id_pegawai,
                        principalTable: "pegawai",
                        principalColumn: "id_pegawai",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_transaksi_reservasi_id_reservasi",
                        column: x => x.id_reservasi,
                        principalTable: "reservasi",
                        principalColumn: "id_reservasi",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "detail_rekam_medis",
                columns: table => new
                {
                    id_detail_rekam_medis = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    id_rekam_medis = table.Column<int>(type: "integer", nullable: false),
                    id_item = table.Column<int>(type: "integer", nullable: false),
                    jumlah = table.Column<int>(type: "integer", nullable: false),
                    aturan_pakai = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_detail_rekam_medis", x => x.id_detail_rekam_medis);
                    table.ForeignKey(
                        name: "FK_detail_rekam_medis_produk_layanan_id_item",
                        column: x => x.id_item,
                        principalTable: "produk_layanan",
                        principalColumn: "id_item",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_detail_rekam_medis_rekam_medis_id_rekam_medis",
                        column: x => x.id_rekam_medis,
                        principalTable: "rekam_medis",
                        principalColumn: "id_rekam_medis",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "detail_transaksi",
                columns: table => new
                {
                    id_detail_transaksi = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    id_transaksi = table.Column<int>(type: "integer", nullable: false),
                    id_item = table.Column<int>(type: "integer", nullable: false),
                    jumlah = table.Column<int>(type: "integer", nullable: false),
                    subtotal = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_detail_transaksi", x => x.id_detail_transaksi);
                    table.ForeignKey(
                        name: "FK_detail_transaksi_produk_layanan_id_item",
                        column: x => x.id_item,
                        principalTable: "produk_layanan",
                        principalColumn: "id_item",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_detail_transaksi_transaksi_id_transaksi",
                        column: x => x.id_transaksi,
                        principalTable: "transaksi",
                        principalColumn: "id_transaksi",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_detail_rekam_medis_id_item",
                table: "detail_rekam_medis",
                column: "id_item");

            migrationBuilder.CreateIndex(
                name: "IX_detail_rekam_medis_id_rekam_medis",
                table: "detail_rekam_medis",
                column: "id_rekam_medis");

            migrationBuilder.CreateIndex(
                name: "IX_detail_transaksi_id_item",
                table: "detail_transaksi",
                column: "id_item");

            migrationBuilder.CreateIndex(
                name: "IX_detail_transaksi_id_transaksi",
                table: "detail_transaksi",
                column: "id_transaksi");

            migrationBuilder.CreateIndex(
                name: "IX_hewan_id_pelanggan",
                table: "hewan",
                column: "id_pelanggan");

            migrationBuilder.CreateIndex(
                name: "IX_rekam_medis_id_hewan",
                table: "rekam_medis",
                column: "id_hewan");

            migrationBuilder.CreateIndex(
                name: "IX_rekam_medis_id_pegawai",
                table: "rekam_medis",
                column: "id_pegawai");

            migrationBuilder.CreateIndex(
                name: "IX_rekam_medis_id_reservasi",
                table: "rekam_medis",
                column: "id_reservasi");

            migrationBuilder.CreateIndex(
                name: "IX_reservasi_id_hewan",
                table: "reservasi",
                column: "id_hewan");

            migrationBuilder.CreateIndex(
                name: "IX_reservasi_id_pelanggan",
                table: "reservasi",
                column: "id_pelanggan");

            migrationBuilder.CreateIndex(
                name: "IX_transaksi_id_pegawai",
                table: "transaksi",
                column: "id_pegawai");

            migrationBuilder.CreateIndex(
                name: "IX_transaksi_id_reservasi",
                table: "transaksi",
                column: "id_reservasi");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "detail_rekam_medis");

            migrationBuilder.DropTable(
                name: "detail_transaksi");

            migrationBuilder.DropTable(
                name: "rekam_medis");

            migrationBuilder.DropTable(
                name: "produk_layanan");

            migrationBuilder.DropTable(
                name: "transaksi");

            migrationBuilder.DropTable(
                name: "pegawai");

            migrationBuilder.DropTable(
                name: "reservasi");

            migrationBuilder.DropTable(
                name: "hewan");

            migrationBuilder.DropTable(
                name: "pelanggan");
        }
    }
}
