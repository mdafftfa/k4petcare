import {
    CustomerShoppingCartDrawer,
    type ShoppingCartLine,
} from '@/components/customer-shopping-cart-drawer';
import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import {
    Check,
    Heart,
    Plus,
    Search,
    ShoppingBag,
    SlidersHorizontal,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const categories = [
    { id: 'all', label: 'Semua produk' },
    { id: 'food', label: 'Makanan' },
    { id: 'care', label: 'Perawatan' },
    { id: 'accessories', label: 'Aksesori' },
    { id: 'health', label: 'Kesehatan' },
] as const;

type ProductCategory = (typeof categories)[number]['id'];

type Product = {
    id: string;
    name: string;
    category: Exclude<ProductCategory, 'all'>;
    categoryLabel: string;
    price: number;
    stock: number;
    stockLabel: string;
    image: string;
    imageAlt: string;
};

const products: Product[] = [
    {
        id: 'cat-food',
        name: 'Royal Canin Adult Cat 1.5kg',
        category: 'food',
        categoryLabel: 'Makanan',
        price: 185000,
        stock: 18,
        stockLabel: 'Tersedia',
        image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Kucing sedang menikmati makanannya',
    },
    {
        id: 'pet-shampoo',
        name: 'Sampo Lembut Oatmeal',
        category: 'care',
        categoryLabel: 'Perawatan',
        price: 65000,
        stock: 7,
        stockLabel: 'Stok menipis',
        image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing peliharaan setelah perawatan',
    },
    {
        id: 'rope-toy',
        name: 'Mainan Tali Gigitan',
        category: 'accessories',
        categoryLabel: 'Aksesori',
        price: 42000,
        stock: 24,
        stockLabel: 'Tersedia',
        image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing bermain dengan mainan',
    },
    {
        id: 'vitamin',
        name: 'Vitamin Harian Anabul',
        category: 'health',
        categoryLabel: 'Kesehatan',
        price: 78000,
        stock: 0,
        stockLabel: 'Stok habis',
        image: 'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Produk perawatan untuk hewan peliharaan',
    },
    {
        id: 'dry-food',
        name: 'Makanan Anjing Rasa Ayam',
        category: 'food',
        categoryLabel: 'Makanan',
        price: 112000,
        stock: 12,
        stockLabel: 'Tersedia',
        image: 'https://images.unsplash.com/photo-1582798358481-d199fb7347bb?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing menikmati makanannya',
    },
    {
        id: 'brush',
        name: 'Sisir Grooming Anti Kusut',
        category: 'care',
        categoryLabel: 'Perawatan',
        price: 54000,
        stock: 3,
        stockLabel: 'Stok menipis',
        image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing berbulu panjang setelah disisir',
    },
    {
        id: 'food-bowl',
        name: 'Mangkuk Makan Keramik',
        category: 'accessories',
        categoryLabel: 'Aksesori',
        price: 96000,
        stock: 9,
        stockLabel: 'Tersedia',
        image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Hewan peliharaan di rumah',
    },
    {
        id: 'paw-balm',
        name: 'Paw Balm Pelembap Telapak',
        category: 'health',
        categoryLabel: 'Kesehatan',
        price: 50000,
        stock: 15,
        stockLabel: 'Tersedia',
        image: 'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Perawatan lembut untuk hewan peliharaan',
    },
];

const initialCart: Record<string, number> = {
    'cat-food': 1,
    'paw-balm': 1,
};

function formatRupiah(price: number) {
    return `Rp ${new Intl.NumberFormat('id-ID').format(price)}`;
}

export function CustomerShopPage() {
    const [category, setCategory] = useState<ProductCategory>('all');
    const [search, setSearch] = useState('');
    const [inStockOnly, setInStockOnly] = useState(false);
    const [cart, setCart] = useState(initialCart);
    const [favorites, setFavorites] = useState<string[]>([]);
    const [cartOpen, setCartOpen] = useState(false);
    const [announcement, setAnnouncement] = useState('');

    const visibleProducts = useMemo(() => {
        const query = search.trim().toLocaleLowerCase('id-ID');

        return products.filter((product) => {
            const matchesCategory =
                category === 'all' || product.category === category;
            const matchesSearch = product.name
                .toLocaleLowerCase('id-ID')
                .includes(query);
            const matchesStock = !inStockOnly || product.stock > 0;

            return matchesCategory && matchesSearch && matchesStock;
        });
    }, [category, inStockOnly, search]);

    const cartItems: ShoppingCartLine[] = products
        .filter((product) => cart[product.id])
        .map((product) => ({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: cart[product.id],
            image: product.image,
            imageAlt: product.imageAlt,
            maxQuantity: product.stock,
        }));

    function addToCart(product: Product) {
        if ((cart[product.id] ?? 0) >= product.stock) {
            setAnnouncement(
                `Stok ${product.name} sudah mencapai batas yang tersedia.`,
            );
            return;
        }

        setCart((current) => ({
            ...current,
            [product.id]: (current[product.id] ?? 0) + 1,
        }));
        setAnnouncement(`${product.name} ditambahkan ke keranjang.`);
    }

    function changeQuantity(product: Product, change: number) {
        setCart((current) => {
            const nextQuantity = Math.min(
                product.stock,
                (current[product.id] ?? 0) + change,
            );
            const next = { ...current };

            if (nextQuantity <= 0) {
                delete next[product.id];
            } else {
                next[product.id] = nextQuantity;
            }

            return next;
        });
    }

    function renderCategoryButtons() {
        return categories.map((item) => {
            const isActive = category === item.id;

            return (
                <button
                    aria-pressed={isActive}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none ${
                        isActive
                            ? 'bg-emerald-50 font-bold text-emerald-900'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                    key={item.id}
                    onClick={() => setCategory(item.id)}
                    type="button"
                >
                    {item.label}
                    {isActive && (
                        <Check
                            className="size-4 text-[#10B981]"
                            aria-hidden="true"
                        />
                    )}
                </button>
            );
        });
    }

    return (
        <div className="min-h-svh bg-[#F8FAFC] text-slate-900">
            <CustomerSidebar activeItem="shop" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-7xl">
                    <header className="mb-7">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-sm font-semibold text-emerald-800">
                                    Pilihan untuk teman berbulu
                                </p>
                                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                                    Toko Petshop
                                </h1>
                                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                                    Kebutuhan harian, perawatan, dan aksesori
                                    pilihan untuk anabul Anda.
                                </p>
                            </div>

                            <CustomerShoppingCartDrawer
                                items={cartItems}
                                onOpenChange={setCartOpen}
                                onQuantityChange={(id, change) => {
                                    const product = products.find(
                                        (item) => item.id === id,
                                    );
                                    if (product)
                                        changeQuantity(product, change);
                                }}
                                open={cartOpen}
                            />
                        </div>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                            <label className="relative block min-w-0 flex-1">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <span className="sr-only">Cari produk</span>
                                <input
                                    className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-11 text-sm text-slate-900 shadow-sm transition outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Cari makanan, sampo, aksesori..."
                                    type="search"
                                    value={search}
                                />
                            </label>
                            <button
                                aria-pressed={inStockOnly}
                                className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none ${
                                    inStockOnly
                                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                                onClick={() =>
                                    setInStockOnly((current) => !current)
                                }
                                type="button"
                            >
                                <SlidersHorizontal
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Stok tersedia
                                <span
                                    className={`size-2 rounded-full ${inStockOnly ? 'bg-[#10B981]' : 'bg-slate-300'}`}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    </header>

                    <div className="mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
                        {categories.map((item) => (
                            <button
                                aria-pressed={category === item.id}
                                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none ${
                                    category === item.id
                                        ? 'border-[#10B981] bg-[#10B981] text-white'
                                        : 'border-slate-200 bg-white text-slate-600'
                                }`}
                                key={item.id}
                                onClick={() => setCategory(item.id)}
                                type="button"
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    <div className="grid items-start gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)]">
                        <aside className="hidden lg:block">
                            <div className="sticky top-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                                <div className="mb-3 flex items-center gap-2 px-2">
                                    <ShoppingBag
                                        className="size-4 text-emerald-700"
                                        aria-hidden="true"
                                    />
                                    <h2 className="text-sm font-extrabold text-slate-900">
                                        Kategori
                                    </h2>
                                </div>
                                <nav
                                    aria-label="Filter kategori produk"
                                    className="space-y-1"
                                >
                                    {renderCategoryButtons()}
                                </nav>
                                <div className="mt-4 border-t border-slate-100 pt-4">
                                    <p className="px-2 text-xs font-bold text-slate-800">
                                        Ketersediaan
                                    </p>
                                    <label className="mt-3 flex cursor-pointer items-center gap-2.5 px-2 text-sm text-slate-600">
                                        <input
                                            checked={inStockOnly}
                                            className="size-4 accent-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            onChange={(event) =>
                                                setInStockOnly(
                                                    event.target.checked,
                                                )
                                            }
                                            type="checkbox"
                                        />
                                        Hanya stok tersedia
                                    </label>
                                </div>
                            </div>
                        </aside>

                        <section aria-labelledby="product-list-title">
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <div>
                                    <h2
                                        className="text-lg font-extrabold tracking-tight text-slate-950"
                                        id="product-list-title"
                                    >
                                        {
                                            categories.find(
                                                (item) => item.id === category,
                                            )?.label
                                        }
                                    </h2>
                                    <p
                                        aria-live="polite"
                                        className="mt-0.5 text-xs text-slate-500"
                                    >
                                        {visibleProducts.length} produk
                                        ditemukan
                                    </p>
                                </div>
                                <span className="text-xs font-semibold text-slate-500 lg:hidden">
                                    {visibleProducts.length} produk
                                </span>
                            </div>

                            {announcement && (
                                <p
                                    aria-live="polite"
                                    className="sr-only"
                                    role="status"
                                >
                                    {announcement}
                                </p>
                            )}

                            {visibleProducts.length > 0 ? (
                                <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
                                    {visibleProducts.map((product) => {
                                        const unavailable = product.stock === 0;

                                        return (
                                            <Card
                                                className="group gap-0 rounded-xl border border-slate-200 bg-white p-0 shadow-sm transition-shadow hover:shadow-md"
                                                key={product.id}
                                            >
                                                <div className="relative aspect-[1.12/1] overflow-hidden bg-slate-100">
                                                    {product.id ===
                                                    'cat-food' ? (
                                                        <Link
                                                            aria-label={`Lihat detail ${product.name}`}
                                                            className="absolute inset-0 rounded-t-xl focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none focus-visible:ring-inset"
                                                            href="/client-portal/shop/royal-canin-adult-cat"
                                                        >
                                                            <img
                                                                alt={
                                                                    product.imageAlt
                                                                }
                                                                className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                                                                    unavailable
                                                                        ? 'grayscale-[35%]'
                                                                        : ''
                                                                }`}
                                                                loading="lazy"
                                                                src={
                                                                    product.image
                                                                }
                                                            />
                                                        </Link>
                                                    ) : (
                                                        <img
                                                            alt={
                                                                product.imageAlt
                                                            }
                                                            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                                                                unavailable
                                                                    ? 'grayscale-[35%]'
                                                                    : ''
                                                            }`}
                                                            loading="lazy"
                                                            src={product.image}
                                                        />
                                                    )}
                                                    <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-slate-700 shadow-sm sm:top-3 sm:left-3 sm:text-xs">
                                                        {product.categoryLabel}
                                                    </span>
                                                    <button
                                                        aria-label={`Simpan ${product.name} ke favorit`}
                                                        aria-pressed={favorites.includes(
                                                            product.id,
                                                        )}
                                                        className={`absolute top-2.5 right-2.5 flex size-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none sm:top-3 sm:right-3 ${
                                                            favorites.includes(
                                                                product.id,
                                                            )
                                                                ? 'text-rose-600'
                                                                : 'text-slate-500 hover:text-rose-600'
                                                        }`}
                                                        onClick={() => {
                                                            const isFavorite =
                                                                favorites.includes(
                                                                    product.id,
                                                                );
                                                            setFavorites(
                                                                (current) =>
                                                                    isFavorite
                                                                        ? current.filter(
                                                                              (
                                                                                  id,
                                                                              ) =>
                                                                                  id !==
                                                                                  product.id,
                                                                          )
                                                                        : [
                                                                              ...current,
                                                                              product.id,
                                                                          ],
                                                            );
                                                            setAnnouncement(
                                                                isFavorite
                                                                    ? `${product.name} dihapus dari favorit.`
                                                                    : `${product.name} ditambahkan ke favorit.`,
                                                            );
                                                        }}
                                                        type="button"
                                                    >
                                                        <Heart
                                                            className="size-4"
                                                            fill={
                                                                favorites.includes(
                                                                    product.id,
                                                                )
                                                                    ? 'currentColor'
                                                                    : 'none'
                                                            }
                                                            aria-hidden="true"
                                                        />
                                                    </button>
                                                </div>

                                                <div className="flex min-h-36 flex-1 flex-col p-3 sm:min-h-40 sm:p-4">
                                                    {product.id ===
                                                    'cat-food' ? (
                                                        <Link
                                                            className="line-clamp-2 min-h-10 text-sm leading-5 font-bold text-slate-900 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none sm:text-[15px]"
                                                            href="/client-portal/shop/royal-canin-adult-cat"
                                                        >
                                                            {product.name}
                                                        </Link>
                                                    ) : (
                                                        <h3 className="line-clamp-2 min-h-10 text-sm leading-5 font-bold text-slate-900 sm:text-[15px]">
                                                            {product.name}
                                                        </h3>
                                                    )}
                                                    <p className="mt-1.5 text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">
                                                        {formatRupiah(
                                                            product.price,
                                                        )}
                                                    </p>
                                                    <p
                                                        className={`mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold sm:text-xs ${
                                                            unavailable
                                                                ? 'text-slate-400'
                                                                : product.stock <
                                                                    8
                                                                  ? 'text-amber-700'
                                                                  : 'text-emerald-700'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`size-1.5 shrink-0 rounded-full ${
                                                                unavailable
                                                                    ? 'bg-slate-300'
                                                                    : product.stock <
                                                                        8
                                                                      ? 'bg-amber-500'
                                                                      : 'bg-[#10B981]'
                                                            }`}
                                                            aria-hidden="true"
                                                        />
                                                        {product.stockLabel}
                                                        {product.stock > 0 && (
                                                            <span className="font-normal text-slate-500">
                                                                ({product.stock}
                                                                )
                                                            </span>
                                                        )}
                                                    </p>
                                                    <button
                                                        className={`mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-bold text-white transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none sm:h-10 sm:text-sm ${
                                                            unavailable
                                                                ? 'cursor-not-allowed bg-slate-300'
                                                                : 'bg-[#10B981] hover:bg-emerald-700'
                                                        }`}
                                                        disabled={unavailable}
                                                        onClick={() =>
                                                            addToCart(product)
                                                        }
                                                        type="button"
                                                    >
                                                        <Plus
                                                            className="size-4"
                                                            aria-hidden="true"
                                                        />
                                                        {unavailable
                                                            ? 'Stok habis'
                                                            : 'Keranjang'}
                                                    </button>
                                                </div>
                                            </Card>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
                                    <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                                        <Search
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <h3 className="mt-4 font-bold text-slate-900">
                                        Produk tidak ditemukan
                                    </h3>
                                    <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                                        Coba kata kunci lain atau pilih kategori
                                        yang berbeda.
                                    </p>
                                    <button
                                        className="mt-4 rounded-lg px-3 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                        onClick={() => {
                                            setCategory('all');
                                            setSearch('');
                                            setInStockOnly(false);
                                        }}
                                        type="button"
                                    >
                                        Hapus filter
                                    </button>
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}
