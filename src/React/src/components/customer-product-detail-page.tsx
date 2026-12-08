import {
    CustomerShoppingCartDrawer,
    type ShoppingCartLine,
} from '@/components/customer-shopping-cart-drawer';
import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import {
    ArrowLeft,
    Check,
    ChevronRight,
    Heart,
    Minus,
    Plus,
    Star,
    Truck,
} from 'lucide-react';
import { useState } from 'react';

const productImages = [
    {
        src: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=1200&q=90',
        alt: 'Makanan kucing kering tersaji di mangkuk',
        label: 'Makanan',
    },
    {
        src: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=1200&q=90',
        alt: 'Kucing dewasa menikmati waktu makan',
        label: 'Untuk kucing dewasa',
    },
    {
        src: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1200&q=90',
        alt: 'Potret kucing peliharaan',
        label: 'Kebutuhan harian',
    },
];

const productName = 'Royal Canin Adult Cat 1.5kg';
const productPrice = 185000;
const availableStock = 20;
const pawBalmImage =
    'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=400&q=80';

function formatRupiah(price: number) {
    return `Rp ${new Intl.NumberFormat('id-ID').format(price)}`;
}

export function CustomerProductDetailPage() {
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [cart, setCart] = useState<Record<string, number>>({
        'cat-food': 1,
        'paw-balm': 1,
    });
    const [cartOpen, setCartOpen] = useState(false);
    const [announcement, setAnnouncement] = useState('');
    const [favorite, setFavorite] = useState(false);

    const cartItems: ShoppingCartLine[] = [
        {
            id: 'cat-food',
            name: productName,
            price: productPrice,
            quantity: cart['cat-food'] ?? 0,
            image: productImages[0].src,
            imageAlt: productImages[0].alt,
            maxQuantity: availableStock,
        },
        {
            id: 'paw-balm',
            name: 'Paw Balm Pelembap Telapak',
            price: 50000,
            quantity: cart['paw-balm'] ?? 0,
            image: pawBalmImage,
            imageAlt: 'Paw balm untuk perawatan telapak hewan',
            maxQuantity: 15,
        },
    ].filter((item) => item.quantity > 0);

    function addProductToCart(action: 'cart' | 'buy') {
        setCart((current) => ({
            ...current,
            'cat-food': Math.min(
                availableStock,
                (current['cat-food'] ?? 0) + quantity,
            ),
        }));
        setAnnouncement(
            action === 'buy'
                ? `${quantity} ${productName} siap dilanjutkan ke checkout.`
                : `${quantity} ${productName} ditambahkan ke keranjang.`,
        );
        setCartOpen(true);
    }

    function changeCartQuantity(id: string, change: number) {
        const item = cartItems.find((cartItem) => cartItem.id === id);
        if (!item) return;

        setCart((current) => {
            const nextQuantity = Math.min(
                item.maxQuantity,
                item.quantity + change,
            );
            const next = { ...current };

            if (nextQuantity <= 0) {
                delete next[id];
            } else {
                next[id] = nextQuantity;
            }

            return next;
        });
    }

    return (
        <div className="min-h-svh bg-[#F8FAFC] text-slate-900">
            <CustomerSidebar activeItem="shop" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-5 flex items-center justify-between gap-4">
                        <Link
                            className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 transition-colors hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                            href="/client-portal/shop"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Kembali ke toko
                        </Link>
                        <CustomerShoppingCartDrawer
                            items={cartItems}
                            onOpenChange={setCartOpen}
                            onQuantityChange={changeCartQuantity}
                            open={cartOpen}
                        />
                    </div>

                    <nav
                        aria-label="Breadcrumb"
                        className="mb-6 flex items-center gap-1.5 text-xs text-slate-500"
                    >
                        <Link
                            className="hover:text-emerald-800"
                            href="/client-portal/shop"
                        >
                            Toko
                        </Link>
                        <ChevronRight className="size-3.5" aria-hidden="true" />
                        <span className="font-medium text-slate-700">
                            Makanan kucing
                        </span>
                        <ChevronRight className="size-3.5" aria-hidden="true" />
                        <span
                            aria-current="page"
                            className="max-w-40 truncate text-slate-500 sm:max-w-none"
                        >
                            Royal Canin Adult Cat
                        </span>
                    </nav>

                    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.04fr)_minmax(24rem,0.96fr)] lg:gap-7">
                        <section
                            aria-label="Galeri foto produk"
                            className="min-w-0"
                        >
                            <Card className="gap-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
                                <div className="relative aspect-[1.18/1] overflow-hidden rounded-xl bg-slate-100 sm:aspect-[1.2/0.92]">
                                    <img
                                        alt={productImages[selectedImage].alt}
                                        className="h-full w-full object-cover"
                                        src={productImages[selectedImage].src}
                                    />
                                    <span className="absolute bottom-3 left-3 rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm">
                                        {productImages[selectedImage].label}
                                    </span>
                                    <button
                                        aria-label={
                                            favorite
                                                ? 'Hapus dari favorit'
                                                : 'Tambahkan ke favorit'
                                        }
                                        aria-pressed={favorite}
                                        className={`absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none ${
                                            favorite
                                                ? 'text-rose-600'
                                                : 'text-slate-600'
                                        }`}
                                        onClick={() =>
                                            setFavorite((current) => !current)
                                        }
                                        type="button"
                                    >
                                        <Heart
                                            className="size-5"
                                            fill={
                                                favorite
                                                    ? 'currentColor'
                                                    : 'none'
                                            }
                                            aria-hidden="true"
                                        />
                                    </button>
                                </div>

                                <div
                                    aria-label="Pilih foto produk"
                                    className="mt-3 grid grid-cols-3 gap-2.5"
                                >
                                    {productImages.map((image, index) => (
                                        <button
                                            aria-label={`Tampilkan foto: ${image.label}`}
                                            aria-pressed={
                                                selectedImage === index
                                            }
                                            className={`relative aspect-[1.45/1] overflow-hidden rounded-lg border-2 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none ${
                                                selectedImage === index
                                                    ? 'border-[#10B981]'
                                                    : 'border-transparent hover:border-slate-300'
                                            }`}
                                            key={image.src}
                                            onClick={() =>
                                                setSelectedImage(index)
                                            }
                                            type="button"
                                        >
                                            <img
                                                alt=""
                                                className="h-full w-full object-cover"
                                                loading="lazy"
                                                src={image.src}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </Card>
                        </section>

                        <Card className="gap-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                                    Makanan kucing
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                                    <span
                                        className="size-2 rounded-full bg-[#10B981]"
                                        aria-hidden="true"
                                    />
                                    Tersedia
                                </span>
                            </div>

                            <h1 className="mt-4 text-2xl leading-tight font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                                {productName}
                            </h1>

                            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                                    <Star
                                        className="size-4 fill-amber-400 text-amber-400"
                                        aria-hidden="true"
                                    />
                                    4.9
                                </span>
                                <span className="text-sm text-slate-500">
                                    128 ulasan
                                </span>
                                <span
                                    aria-hidden="true"
                                    className="text-slate-300"
                                >
                                    |
                                </span>
                                <span className="text-sm text-slate-500">
                                    Terjual 340+
                                </span>
                            </div>

                            <div className="mt-5 border-y border-slate-100 py-5">
                                <p className="text-xs font-medium text-slate-500">
                                    Harga produk
                                </p>
                                <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950">
                                    {formatRupiah(productPrice)}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Berat bersih 1,5 kg
                                </p>
                            </div>

                            <section
                                aria-labelledby="nutrition-heading"
                                className="py-5"
                            >
                                <h2
                                    className="text-sm font-extrabold text-slate-900"
                                    id="nutrition-heading"
                                >
                                    Nutrisi seimbang untuk kucing dewasa
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                    Formula lengkap untuk kucing usia 1–7 tahun.
                                    Mengandung protein untuk membantu menjaga
                                    massa otot, serat dan prebiotik untuk
                                    mendukung pencernaan, serta nutrisi yang
                                    membantu menjaga kesehatan kulit dan bulu.
                                </p>
                                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                                    {[
                                        'Protein untuk massa otot',
                                        'Serat dan prebiotik',
                                        'Vitamin dan mineral',
                                        'Nutrisi kulit dan bulu',
                                    ].map((benefit) => (
                                        <li
                                            className="flex items-start gap-2 text-xs leading-5 font-medium text-slate-600"
                                            key={benefit}
                                        >
                                            <Check
                                                className="mt-0.5 size-3.5 shrink-0 text-[#10B981]"
                                                aria-hidden="true"
                                            />
                                            {benefit}
                                        </li>
                                    ))}
                                </ul>
                            </section>

                            <div className="border-t border-slate-100 pt-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">
                                            Jumlah
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            Stok tersedia: {availableStock}
                                        </p>
                                    </div>
                                    <div
                                        aria-label={`Jumlah produk: ${quantity}`}
                                        className="flex h-10 items-center rounded-lg border border-slate-200"
                                    >
                                        <button
                                            aria-label="Kurangi jumlah"
                                            className="flex size-10 items-center justify-center rounded-l-lg text-slate-600 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none focus-visible:ring-inset disabled:cursor-not-allowed disabled:text-slate-300"
                                            disabled={quantity <= 1}
                                            onClick={() =>
                                                setQuantity((current) =>
                                                    Math.max(1, current - 1),
                                                )
                                            }
                                            type="button"
                                        >
                                            <Minus
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </button>
                                        <output className="w-10 text-center text-sm font-bold text-slate-900">
                                            {quantity}
                                        </output>
                                        <button
                                            aria-label="Tambah jumlah"
                                            className="flex size-10 items-center justify-center rounded-r-lg text-slate-600 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none focus-visible:ring-inset disabled:cursor-not-allowed disabled:text-slate-300"
                                            disabled={
                                                quantity >= availableStock
                                            }
                                            onClick={() =>
                                                setQuantity((current) =>
                                                    Math.min(
                                                        availableStock,
                                                        current + 1,
                                                    ),
                                                )
                                            }
                                            type="button"
                                        >
                                            <Plus
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-4 grid gap-2.5 sm:grid-cols-[0.9fr_1.1fr]">
                                    <button
                                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-white px-4 text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        onClick={() => addProductToCart('cart')}
                                        type="button"
                                    >
                                        <Plus
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Keranjang
                                    </button>
                                    <button
                                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        onClick={() => addProductToCart('buy')}
                                        type="button"
                                    >
                                        Beli Sekarang
                                    </button>
                                </div>
                            </div>

                            <div className="mt-5 flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
                                <Truck
                                    className="mt-0.5 size-4 shrink-0 text-slate-600"
                                    aria-hidden="true"
                                />
                                <p className="text-xs leading-5 text-slate-600">
                                    <span className="font-bold text-slate-800">
                                        Pengiriman dari klinik
                                    </span>
                                    <br />
                                    Pesanan diproses pada hari kerja.
                                    Ketersediaan produk dikonfirmasi saat
                                    pesanan dibuat.
                                </p>
                            </div>
                        </Card>
                    </div>

                    {announcement && (
                        <p
                            aria-live="polite"
                            className="fixed bottom-5 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-center text-sm font-semibold text-emerald-900 shadow-lg lg:left-[calc(50%+8rem)]"
                            role="status"
                        >
                            {announcement}
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
}
