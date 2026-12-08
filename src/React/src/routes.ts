// Daftar route halaman yang tersedia di aplikasi K4PetCare

export const routes = [
    {
        path: '/',
        name: 'Beranda',
        description: 'Halaman utama aplikasi K4PetCare',
    },
    {
        path: '/login',
        name: 'Login',
        description: 'Halaman login untuk masuk ke akun',
    },
    {
        path: '/register',
        name: 'Register',
        description: 'Halaman registrasi untuk membuat akun baru',
    },
    {
        path: '/client-portal/dashboard',
        name: 'Dashboard Pelanggan',
        description: 'Ringkasan akun, hewan, reservasi, dan pesanan pelanggan',
    },
    {
        path: '/client-portal/pets',
        name: 'Hewan Saya',
        description: 'Profil dan catatan medis hewan peliharaan pelanggan',
    },
    {
        path: '/client-portal/shop',
        name: 'Toko / Katalog Produk Petshop',
        description:
            'Cari dan pilih makanan, perawatan, kesehatan, serta aksesori hewan',
    },
    {
        path: '/client-portal/shop/royal-canin-adult-cat',
        name: 'Detail Royal Canin Adult Cat',
        description:
            'Detail produk, nutrisi, rating, dan pemesanan Royal Canin Adult Cat 1.5kg',
    },
    {
        path: '/client-portal/checkout/address',
        name: 'Checkout - Alamat & Pengiriman',
        description:
            'Pilih alamat pengiriman, metode kurir, dan tinjau ringkasan belanja',
    },
    {
        path: '/client-portal/checkout/payment',
        name: 'Checkout - Pembayaran Midtrans',
        description:
            'Pilih kanal pembayaran Midtrans dan selesaikan tagihan pesanan',
    },
    {
        path: '/client-portal/checkout/status',
        name: 'Status Pembayaran Midtrans',
        description:
            'Lihat status pembayaran dan instruksi Virtual Account atau QRIS',
    },
    {
        path: '/client-portal/orders',
        name: 'Daftar Pesanan Produk Saya',
        description:
            'Filter status pesanan produk dan lihat rincian pembelian pelanggan',
    },
    {
        path: '/client-portal/settings',
        name: 'Pengaturan Akun Saya',
        description: 'Pengaturan profil dan kata sandi pelanggan',
    },
    {
        path: '/client-portal/reservations',
        name: 'Daftar Reservasi Saya',
        description:
            'Daftar reservasi aktif dan riwayat layanan yang sudah selesai',
    },
    {
        path: '/client-portal/tracking',
        name: 'Live Tracking Grooming',
        description: 'Pantau perkembangan grooming Mimi secara langsung',
    },
    {
        path: '/client-portal/tracking/medical',
        name: 'Live Tracking Klinik Medis',
        description: 'Pantau pemeriksaan dokter hewan untuk Milo',
    },
    {
        path: '/client-portal/tracking/boarding',
        name: 'Live Tracking Penitipan',
        description:
            'Pantau aktivitas harian dan kondisi kamar Mimi selama menginap',
    },
    {
        path: '/client-portal/tracking/completed',
        name: 'Live Tracking Selesai',
        description:
            'Ringkasan grooming Mimi yang telah selesai dan ulasan layanan',
    },
    {
        path: '/client-portal/reservations/new',
        name: 'Buat Reservasi',
        description: 'Wizard reservasi layanan hewan peliharaan',
    },
    {
        path: '/client-portal/reservations/new/pet',
        name: 'Pilih Hewan Reservasi',
        description:
            'Pilih hewan dan tambahkan catatan untuk reservasi layanan',
    },
    {
        path: '/client-portal/pets/mimi',
        name: 'Rekam Medis Mimi',
        description:
            'Detail profil dan riwayat perawatan medis serta grooming Mimi',
    },
];

export default routes;
