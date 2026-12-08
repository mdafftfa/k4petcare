import {
    Banknote,
    CheckCircle2,
    ChevronDown,
    House,
    Minus,
    Package,
    Pill,
    Plus,
    ReceiptText,
    Scissors,
    Search,
    SearchX,
    ShoppingBag,
    ShoppingCart,
    Sparkles,
    Stethoscope,
    Tag,
    Trash2,
    TriangleAlert,
    UserRound,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Badge } from '@/admin-ui/badge';
import { Button } from '@/admin-ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../../components/EmployeeAppShell';
import {
    CustomerSelectModal,
    WALK_IN_CUSTOMER,
    type PosCustomer,
} from './components/CustomerSelectModal';
import {
    PaymentSettlementModal,
    type PaymentSettlement,
} from './components/PaymentSettlementModal';

type CatalogKind = 'product' | 'service';
type CatalogCategory = 'food' | 'health' | 'care' | 'accessories' | 'service';
type CategoryFilter = CatalogCategory | 'all';

type CatalogItem = {
    id: string;
    kind: CatalogKind;
    /** Kode SKU produk atau kode layanan. */
    code: string;
    name: string;
    category: CatalogCategory;
    price: number;
    /** `null` berarti stok tidak dibatasi (layanan). */
    stock: number | null;
    unit: string;
    image?: string;
    imageAlt?: string;
    icon?: LucideIcon;
};

type CartLine = {
    id: string;
    qty: number;
};

type AppliedVoucher = {
    code: string;
    label: string;
    percent: number;
};

type Feedback = { tone: 'success' | 'error'; message: string };

const TAX_NOTE = 'Harga sudah termasuk pajak';

const CATEGORY_META: Record<
    CatalogCategory,
    { label: string; badge: string; icon: LucideIcon }
> = {
    food: {
        label: 'Makanan',
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        icon: Package,
    },
    health: {
        label: 'Obat',
        badge: 'border-amber-200 bg-amber-50 text-amber-700',
        icon: Pill,
    },
    care: {
        label: 'Perawatan',
        badge: 'border-violet-200 bg-violet-50 text-violet-700',
        icon: Sparkles,
    },
    accessories: {
        label: 'Aksesori',
        badge: 'border-sky-200 bg-sky-50 text-sky-700',
        icon: ShoppingBag,
    },
    service: {
        label: 'Layanan',
        badge: 'border-slate-200 bg-slate-100 text-slate-600',
        icon: Scissors,
    },
};

const CATEGORY_FILTERS: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: 'Semua' },
    { id: 'food', label: 'Makanan' },
    { id: 'health', label: 'Obat' },
    { id: 'care', label: 'Perawatan' },
    { id: 'accessories', label: 'Aksesori' },
    { id: 'service', label: 'Layanan' },
];

/**
 * Produk petshop: salinan 1:1 katalog `k4petcare-client`
 * (`components/customer-shop-page.tsx`) agar harga dan stok di kasir tidak
 * pernah berbeda dengan yang dilihat pelanggan.
 *
 * TODO(integration): ganti dengan `GET /api/catalog/products`.
 */
const PRODUCTS: CatalogItem[] = [
    {
        id: 'cat-food',
        kind: 'product',
        code: 'K4-PS-001',
        name: 'Royal Canin Adult Cat 1.5kg',
        category: 'food',
        price: 185000,
        stock: 18,
        unit: 'item',
        image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Kucing sedang menikmati makanannya',
    },
    {
        id: 'pet-shampoo',
        kind: 'product',
        code: 'K4-PS-002',
        name: 'Sampo Lembut Oatmeal',
        category: 'care',
        price: 65000,
        stock: 7,
        unit: 'item',
        image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing peliharaan setelah perawatan',
    },
    {
        id: 'rope-toy',
        kind: 'product',
        code: 'K4-PS-003',
        name: 'Mainan Tali Gigitan',
        category: 'accessories',
        price: 42000,
        stock: 24,
        unit: 'item',
        image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing bermain dengan mainan',
    },
    {
        id: 'vitamin',
        kind: 'product',
        code: 'K4-PS-004',
        name: 'Vitamin Harian Anabul',
        category: 'health',
        price: 78000,
        stock: 0,
        unit: 'item',
        image: 'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Produk perawatan untuk hewan peliharaan',
    },
    {
        id: 'dry-food',
        kind: 'product',
        code: 'K4-PS-005',
        name: 'Makanan Anjing Rasa Ayam',
        category: 'food',
        price: 112000,
        stock: 12,
        unit: 'item',
        image: 'https://images.unsplash.com/photo-1582798358481-d199fb7347bb?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing menikmati makanannya',
    },
    {
        id: 'brush',
        kind: 'product',
        code: 'K4-PS-006',
        name: 'Sisir Grooming Anti Kusut',
        category: 'care',
        price: 54000,
        stock: 3,
        unit: 'item',
        image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing berbulu panjang setelah disisir',
    },
    {
        id: 'food-bowl',
        kind: 'product',
        code: 'K4-PS-007',
        name: 'Mangkuk Makan Keramik',
        category: 'accessories',
        price: 96000,
        stock: 9,
        unit: 'item',
        image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Hewan peliharaan di rumah',
    },
    {
        id: 'paw-balm',
        kind: 'product',
        code: 'K4-PS-008',
        name: 'Paw Balm Pelembap Telapak',
        category: 'health',
        price: 50000,
        stock: 15,
        unit: 'item',
        image: 'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Perawatan lembut untuk hewan peliharaan',
    },
];

/**
 * Layanan klinik. Harga Grooming dan Klinik Medis mengikuti riwayat reservasi
 * pelanggan; Pet Hotel dihitung per malam.
 *
 * TODO(integration): sinkronkan dengan master layanan di backend.
 */
const SERVICES: CatalogItem[] = [
    {
        id: 'svc-grooming',
        kind: 'service',
        code: 'K4-SV-001',
        name: 'Grooming Lengkap',
        category: 'service',
        price: 150000,
        stock: null,
        unit: 'sesi',
        icon: Scissors,
    },
    {
        id: 'svc-klinik',
        kind: 'service',
        code: 'K4-SV-002',
        name: 'Klinik Medis',
        category: 'service',
        price: 250000,
        stock: null,
        unit: 'kunjungan',
        icon: Stethoscope,
    },
    {
        id: 'svc-hotel',
        kind: 'service',
        code: 'K4-SV-003',
        name: 'Pet Hotel',
        category: 'service',
        price: 200000,
        stock: null,
        unit: 'malam',
        icon: House,
    },
];

const CATALOG: CatalogItem[] = [...PRODUCTS, ...SERVICES];

const VOUCHERS: Record<string, Omit<AppliedVoucher, 'code'>> = {
    HEMAT10: { label: 'Diskon 10%', percent: 10 },
    ANABUL15: { label: 'Diskon 15%', percent: 15 },
    K4MEMBER25: { label: 'Diskon member 25%', percent: 25 },
};

const SEARCH_CLASSES =
    'h-9 rounded-lg border-slate-200 bg-white pl-8 pr-8 text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';

const numberFormatter = new Intl.NumberFormat('id-ID');

function formatRupiah(value: number) {
    return `Rp ${numberFormatter.format(value)}`;
}

function getStockNote(item: CatalogItem) {
    if (item.stock === null) return `Per ${item.unit}`;
    if (item.stock === 0) return 'Stok habis';
    if (item.stock < 5) return `Sisa ${item.stock} ${item.unit}`;
    return `Stok ${item.stock} ${item.unit}`;
}

export default function CashierPOSInterface() {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<CategoryFilter>('all');
    const [cart, setCart] = useState<CartLine[]>([]);
    const [customer, setCustomer] = useState<PosCustomer>(WALK_IN_CUSTOMER);
    const [customerModalOpen, setCustomerModalOpen] = useState(false);
    const [settlementOpen, setSettlementOpen] = useState(false);
    const [voucherInput, setVoucherInput] = useState('');
    const [voucher, setVoucher] = useState<AppliedVoucher | null>(null);
    const [feedback, setFeedback] = useState<Feedback | null>(null);

    useEffect(() => {
        if (!feedback) return;

        const timer = window.setTimeout(() => setFeedback(null), 5000);
        return () => window.clearTimeout(timer);
    }, [feedback]);

    const itemsById = useMemo(
        () => new Map(CATALOG.map((item) => [item.id, item])),
        [],
    );

    const categoryCounts = useMemo(() => {
        const counts = new Map<CategoryFilter, number>([
            ['all', CATALOG.length],
        ]);

        for (const item of CATALOG) {
            counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
        }

        return counts;
    }, []);

    const filteredItems = useMemo(() => {
        const needle = query.trim().toLowerCase();

        return CATALOG.filter((item) => {
            if (category !== 'all' && item.category !== category) return false;
            if (!needle) return true;

            return `${item.name} ${item.code} ${CATEGORY_META[item.category].label}`
                .toLowerCase()
                .includes(needle);
        });
    }, [category, query]);

    const cartLines = useMemo(
        () =>
            cart.flatMap((line) => {
                const item = itemsById.get(line.id);
                if (!item) return [];

                return [
                    { ...item, qty: line.qty, subtotal: item.price * line.qty },
                ];
            }),
        [cart, itemsById],
    );

    const itemCount = cartLines.reduce((total, line) => total + line.qty, 0);
    const subtotal = cartLines.reduce(
        (total, line) => total + line.subtotal,
        0,
    );
    const discount = voucher
        ? Math.round((subtotal * voucher.percent) / 100)
        : 0;
    const total = Math.max(0, subtotal - discount);
    const customerLabel = customer.name;

    const addToCart = (item: CatalogItem) => {
        const currentQty = cart.find((line) => line.id === item.id)?.qty ?? 0;

        if (item.stock !== null && currentQty >= item.stock) {
            setFeedback({
                tone: 'error',
                message:
                    item.stock === 0
                        ? `${item.name} sedang habis. Pilih produk lain atau catat sebagai pesanan khusus.`
                        : `Stok ${item.name} tersisa ${item.stock} ${item.unit}. Jumlah di keranjang tidak bisa ditambah.`,
            });
            return;
        }

        setCart((current) =>
            current.some((line) => line.id === item.id)
                ? current.map((line) =>
                      line.id === item.id
                          ? { ...line, qty: line.qty + 1 }
                          : line,
                  )
                : [...current, { id: item.id, qty: 1 }],
        );
        setFeedback({
            tone: 'success',
            message: `${item.name} ditambahkan ke keranjang.`,
        });
    };

    const changeQty = (id: string, delta: number) => {
        const item = itemsById.get(id);
        const line = cart.find((entry) => entry.id === id);
        if (!item || !line) return;

        const max = item.stock ?? 99;
        const nextQty = Math.min(max, line.qty + delta);

        if (nextQty <= 0) {
            setCart((current) => current.filter((entry) => entry.id !== id));
            setFeedback({
                tone: 'success',
                message: `${item.name} dihapus dari keranjang.`,
            });
            return;
        }

        if (delta > 0 && nextQty === line.qty) {
            setFeedback({
                tone: 'error',
                message: `Jumlah ${item.name} sudah mencapai batas stok ${max} ${item.unit}.`,
            });
            return;
        }

        setCart((current) =>
            current.map((entry) =>
                entry.id === id ? { ...entry, qty: nextQty } : entry,
            ),
        );
    };

    const removeLine = (id: string) => {
        const item = itemsById.get(id);

        setCart((current) => current.filter((line) => line.id !== id));
        if (item) {
            setFeedback({
                tone: 'success',
                message: `${item.name} dihapus dari keranjang.`,
            });
        }
    };

    const clearCart = () => {
        setCart([]);
        setVoucher(null);
        setVoucherInput('');
        setFeedback({ tone: 'success', message: 'Keranjang dikosongkan.' });
    };

    const applyVoucher = () => {
        const code = voucherInput.trim().toUpperCase();

        if (!code) {
            setFeedback({
                tone: 'error',
                message: 'Masukkan kode voucher terlebih dahulu.',
            });
            return;
        }

        const found = VOUCHERS[code];

        if (!found) {
            setFeedback({
                tone: 'error',
                message: `Kode voucher "${code}" tidak dikenali. Coba HEMAT10, ANABUL15, atau K4MEMBER25.`,
            });
            return;
        }

        setVoucher({ code, ...found });
        setVoucherInput('');
        setFeedback({
            tone: 'success',
            message: `Voucher ${code} diterapkan: ${found.label}.`,
        });
    };

    const removeVoucher = () => {
        setVoucher(null);
        setFeedback({
            tone: 'success',
            message: 'Voucher dilepas dari keranjang.',
        });
    };

    const handleSettlement = (settlement: PaymentSettlement) => {
        setCart([]);
        setVoucher(null);
        setVoucherInput('');
        setFeedback({
            tone: 'success',
            message: `Pembayaran ${formatRupiah(settlement.total)} via ${settlement.methodLabel} untuk ${customerLabel} berhasil.${
                settlement.change > 0
                    ? ` Kembalian ${formatRupiah(settlement.change)}.`
                    : ''
            }${settlement.reference ? ` Kartu ${settlement.reference}.` : ''} Struk INV-POS-2419 dicetak dan keranjang dikosongkan.`,
        });
    };

    return (
        <EmployeeAppShell>
            <div className="space-y-5">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Kasir
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Pilih produk petshop atau layanan klinik pada panel
                            kiri, lalu selesaikan pembayaran pelanggan pada
                            panel kanan.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Badge
                            variant="outline"
                            className="rounded-lg border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                        >
                            <ReceiptText aria-hidden="true" />
                            INV-POS-2419
                        </Badge>
                        <Badge
                            variant="outline"
                            className="rounded-lg border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
                        >
                            <CheckCircle2 aria-hidden="true" />
                            Shift aktif
                        </Badge>
                    </div>
                </header>

                {feedback ? (
                    <div
                        role={feedback.tone === 'error' ? 'alert' : 'status'}
                        className={cn(
                            'flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm',
                            feedback.tone === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-800',
                        )}
                    >
                        {feedback.tone === 'error' ? (
                            <TriangleAlert
                                className="mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                            />
                        ) : (
                            <CheckCircle2
                                className="mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                            />
                        )}
                        <p>{feedback.message}</p>
                    </div>
                ) : null}

                <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
                    {/* ── Pane kiri: katalog ───────────────────────────────────── */}
                    <Card className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm">
                        <CardHeader className="gap-3 border-b border-slate-100">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <CardTitle className="text-base font-bold text-slate-900">
                                            Katalog Produk &amp; Layanan
                                        </CardTitle>
                                        <Badge
                                            variant="outline"
                                            className="rounded-full border-slate-200 bg-slate-50 px-2 text-[10px] font-semibold text-slate-600 tabular-nums"
                                        >
                                            {filteredItems.length} dari{' '}
                                            {CATALOG.length} item
                                        </Badge>
                                    </div>
                                    <CardDescription className="mt-1 text-xs leading-5">
                                        Harga dan stok produk mengikuti katalog
                                        k4petcare-client.
                                    </CardDescription>
                                </div>

                                <div className="relative w-full sm:w-64 sm:shrink-0">
                                    <label
                                        htmlFor="pos-search"
                                        className="sr-only"
                                    >
                                        Cari produk atau layanan
                                    </label>
                                    <Search
                                        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <Input
                                        id="pos-search"
                                        type="search"
                                        value={query}
                                        onChange={(event) =>
                                            setQuery(event.target.value)
                                        }
                                        placeholder="Cari produk, layanan, atau SKU..."
                                        className={SEARCH_CLASSES}
                                    />
                                    {query ? (
                                        <button
                                            type="button"
                                            onClick={() => setQuery('')}
                                            aria-label="Hapus kata kunci pencarian"
                                            className="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                                        >
                                            <X
                                                className="size-3"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    ) : null}
                                </div>
                            </div>

                            <div
                                role="group"
                                aria-label="Filter kategori katalog"
                                className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0"
                            >
                                {CATEGORY_FILTERS.map((filter) => {
                                    const isActive = category === filter.id;

                                    return (
                                        <button
                                            key={filter.id}
                                            type="button"
                                            aria-pressed={isActive}
                                            onClick={() =>
                                                setCategory(filter.id)
                                            }
                                            className={cn(
                                                'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                                                isActive
                                                    ? 'border-transparent bg-[#10B981] text-white shadow-sm shadow-emerald-500/25'
                                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                                            )}
                                        >
                                            {filter.label}
                                            <span
                                                className={cn(
                                                    'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                                                    isActive
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-slate-100 text-slate-500',
                                                )}
                                            >
                                                {categoryCounts.get(
                                                    filter.id,
                                                ) ?? 0}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </CardHeader>

                        <CardContent className="p-3 sm:p-4">
                            {filteredItems.length === 0 ? (
                                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-12 text-center">
                                    <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                        <SearchX
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <p className="mt-3 text-sm font-semibold text-slate-900">
                                        Tidak ada item yang cocok
                                    </p>
                                    <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
                                        Coba kata kunci lain atau tampilkan
                                        semua kategori katalog.
                                    </p>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            setCategory('all');
                                            setQuery('');
                                        }}
                                        className="mt-4 h-8 rounded-lg border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                    >
                                        Reset filter
                                    </Button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-4">
                                    {filteredItems.map((item) => {
                                        const categoryMeta =
                                            CATEGORY_META[item.category];
                                        const ItemIcon =
                                            item.icon ?? categoryMeta.icon;
                                        const soldOut = item.stock === 0;
                                        const inCart =
                                            cart.find(
                                                (line) => line.id === item.id,
                                            )?.qty ?? 0;

                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => addToCart(item)}
                                                disabled={soldOut}
                                                aria-label={`Tambah ${item.name} ke keranjang, ${formatRupiah(item.price)}`}
                                                className={cn(
                                                    'group flex h-full flex-col overflow-hidden rounded-xl border text-left transition-all focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                                                    soldOut
                                                        ? 'cursor-not-allowed border-slate-200/70 bg-slate-50/60 opacity-70'
                                                        : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md',
                                                    inCart > 0 && !soldOut
                                                        ? 'border-emerald-300 ring-1 ring-emerald-500/20'
                                                        : '',
                                                )}
                                            >
                                                <span className="relative block h-24 w-full overflow-hidden bg-slate-100">
                                                    {item.image ? (
                                                        <img
                                                            src={item.image}
                                                            alt={
                                                                item.imageAlt ??
                                                                item.name
                                                            }
                                                            loading="lazy"
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="flex size-full items-center justify-center bg-emerald-50/70 text-emerald-600">
                                                            <ItemIcon
                                                                className="size-7"
                                                                aria-hidden="true"
                                                            />
                                                        </span>
                                                    )}

                                                    <span className="absolute top-1.5 left-1.5">
                                                        <span
                                                            className={cn(
                                                                'inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-bold',
                                                                categoryMeta.badge,
                                                            )}
                                                        >
                                                            <ItemIcon
                                                                className="size-2.5"
                                                                aria-hidden="true"
                                                            />
                                                            {categoryMeta.label}
                                                        </span>
                                                    </span>

                                                    {inCart > 0 ? (
                                                        <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-[#10B981] text-[10px] font-bold text-white shadow-sm">
                                                            {inCart}
                                                        </span>
                                                    ) : null}

                                                    {soldOut ? (
                                                        <span className="absolute inset-0 flex items-center justify-center bg-slate-900/55 text-[10px] font-bold tracking-wide text-white uppercase">
                                                            Stok habis
                                                        </span>
                                                    ) : null}
                                                </span>

                                                <span className="flex flex-1 flex-col gap-1 p-2.5">
                                                    <span className="line-clamp-2 text-xs leading-4 font-semibold text-slate-900">
                                                        {item.name}
                                                    </span>
                                                    <span className="text-[10px] font-medium text-slate-500">
                                                        {getStockNote(item)}
                                                    </span>
                                                    <span className="mt-auto flex items-center justify-between gap-1 pt-1.5">
                                                        <span className="text-sm font-extrabold text-slate-950 tabular-nums">
                                                            {formatRupiah(
                                                                item.price,
                                                            )}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'flex size-6 shrink-0 items-center justify-center rounded-lg transition-colors',
                                                                soldOut
                                                                    ? 'bg-slate-200 text-slate-400'
                                                                    : 'bg-emerald-50 text-emerald-600 group-hover:bg-[#10B981] group-hover:text-white',
                                                            )}
                                                        >
                                                            <Plus
                                                                className="size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        </span>
                                                    </span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* ── Pane kanan: struk keranjang ──────────────────────────── */}
                    <Card className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm lg:sticky lg:top-20">
                        <CardHeader className="gap-1.5 border-b border-slate-100">
                            <div className="flex items-center justify-between gap-2">
                                <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
                                    <ReceiptText
                                        className="size-4 text-emerald-600"
                                        aria-hidden="true"
                                    />
                                    Struk Keranjang
                                </CardTitle>
                                <Badge
                                    variant="outline"
                                    className="rounded-full border-emerald-200 bg-emerald-50 px-2 text-[10px] font-bold text-emerald-700 tabular-nums"
                                >
                                    {itemCount} item
                                </Badge>
                            </div>
                            <CardDescription className="text-[11px] leading-4">
                                INV-POS-2419 · Kasir Bagas Nugroho
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-3 p-3">
                            <div>
                                <label
                                    htmlFor="pos-customer"
                                    className="mb-1 block text-[11px] font-semibold text-slate-700"
                                >
                                    Pelanggan
                                </label>

                                <button
                                    id="pos-customer"
                                    type="button"
                                    onClick={() => setCustomerModalOpen(true)}
                                    aria-haspopup="dialog"
                                    className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-slate-50 focus-visible:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-500/20 focus-visible:outline-none"
                                >
                                    <UserRound
                                        className="size-4 shrink-0 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-semibold text-slate-800">
                                            {customer.name}
                                        </span>
                                        <span className="block truncate text-[10px] text-slate-500">
                                            {customer.whatsapp ||
                                                'Tanpa data pelanggan'}
                                            {customer.pets.length > 0
                                                ? ` · ${customer.pets.length} hewan terdaftar`
                                                : ''}
                                        </span>
                                    </span>
                                    <ChevronDown
                                        className="size-4 shrink-0 text-slate-400"
                                        aria-hidden="true"
                                    />
                                </button>

                                <CustomerSelectModal
                                    open={customerModalOpen}
                                    onOpenChange={setCustomerModalOpen}
                                    onSelect={(selected) =>
                                        setCustomer(selected)
                                    }
                                    selectedCustomerId={customer.id}
                                />
                            </div>

                            <div className="lg:max-h-[38vh] lg:overflow-y-auto">
                                {cartLines.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-3 py-8 text-center">
                                        <span className="flex size-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                            <ShoppingCart
                                                className="size-4.5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <p className="mt-2 text-xs font-semibold text-slate-800">
                                            Keranjang masih kosong
                                        </p>
                                        <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                                            Klik produk atau layanan di panel
                                            kiri untuk memulai transaksi.
                                        </p>
                                    </div>
                                ) : (
                                    <ul className="space-y-1.5">
                                        {cartLines.map((line) => (
                                            <li
                                                key={line.id}
                                                className="rounded-xl border border-slate-200/80 bg-white p-2"
                                            >
                                                <div className="flex items-start gap-2">
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block truncate text-xs font-semibold text-slate-900">
                                                            {line.name}
                                                        </span>
                                                        <span className="block text-[10px] text-slate-500">
                                                            {formatRupiah(
                                                                line.price,
                                                            )}{' '}
                                                            · {line.unit}
                                                        </span>
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeLine(line.id)
                                                        }
                                                        aria-label={`Hapus ${line.name} dari keranjang`}
                                                        className="flex size-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-500/40 focus-visible:outline-none"
                                                    >
                                                        <Trash2
                                                            className="size-3.5"
                                                            aria-hidden="true"
                                                        />
                                                    </button>
                                                </div>

                                                <div className="mt-1.5 flex items-center justify-between gap-2">
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                changeQty(
                                                                    line.id,
                                                                    -1,
                                                                )
                                                            }
                                                            aria-label={`Kurangi jumlah ${line.name}`}
                                                            className="flex size-6 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
                                                        >
                                                            <Minus
                                                                className="size-3"
                                                                aria-hidden="true"
                                                            />
                                                        </button>

                                                        <span
                                                            aria-live="polite"
                                                            aria-label={`Jumlah ${line.name}`}
                                                            className="w-7 text-center text-xs font-bold text-slate-900 tabular-nums"
                                                        >
                                                            {line.qty}
                                                        </span>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                changeQty(
                                                                    line.id,
                                                                    1,
                                                                )
                                                            }
                                                            disabled={
                                                                line.stock !==
                                                                    null &&
                                                                line.qty >=
                                                                    line.stock
                                                            }
                                                            aria-label={`Tambah jumlah ${line.name}`}
                                                            className="flex size-6 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
                                                        >
                                                            <Plus
                                                                className="size-3"
                                                                aria-hidden="true"
                                                            />
                                                        </button>
                                                    </div>

                                                    <span className="text-xs font-bold text-slate-950 tabular-nums">
                                                        {formatRupiah(
                                                            line.subtotal,
                                                        )}
                                                    </span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="pos-voucher"
                                    className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-700"
                                >
                                    <Tag
                                        className="size-3 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    Diskon / Voucher
                                </label>

                                {voucher ? (
                                    <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5">
                                        <span className="min-w-0">
                                            <span className="block font-mono text-[11px] font-bold text-emerald-800">
                                                {voucher.code}
                                            </span>
                                            <span className="block text-[10px] text-emerald-700">
                                                {voucher.label}
                                            </span>
                                        </span>
                                        <button
                                            type="button"
                                            onClick={removeVoucher}
                                            aria-label="Lepas voucher"
                                            className="flex size-6 shrink-0 items-center justify-center rounded-md text-emerald-700 transition-colors hover:bg-emerald-100 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                                        >
                                            <X
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex gap-1.5">
                                        <Input
                                            id="pos-voucher"
                                            value={voucherInput}
                                            onChange={(event) =>
                                                setVoucherInput(
                                                    event.target.value,
                                                )
                                            }
                                            onKeyDown={(event) => {
                                                if (event.key === 'Enter') {
                                                    event.preventDefault();
                                                    applyVoucher();
                                                }
                                            }}
                                            placeholder="Kode voucher"
                                            autoComplete="off"
                                            className="h-9 flex-1 rounded-lg border-slate-200 bg-white font-mono text-xs uppercase placeholder:font-sans placeholder:normal-case focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={applyVoucher}
                                            className="h-9 shrink-0 rounded-lg border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                        >
                                            Terapkan
                                        </Button>
                                    </div>
                                )}

                                <p className="mt-1 text-[10px] leading-4 text-slate-400">
                                    Kode demo: HEMAT10 · ANABUL15 · K4MEMBER25
                                </p>
                            </div>

                            <dl className="space-y-1 border-t border-slate-100 pt-2 text-xs">
                                <div className="flex items-center justify-between gap-2">
                                    <dt className="text-slate-500">Subtotal</dt>
                                    <dd className="font-semibold text-slate-800 tabular-nums">
                                        {formatRupiah(subtotal)}
                                    </dd>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                    <dt className="text-slate-500">
                                        Diskon
                                        {voucher
                                            ? ` (${voucher.percent}%)`
                                            : ''}
                                    </dt>
                                    <dd
                                        className={cn(
                                            'font-semibold tabular-nums',
                                            discount > 0
                                                ? 'text-emerald-600'
                                                : 'text-slate-400',
                                        )}
                                    >
                                        {discount > 0
                                            ? `− ${formatRupiah(discount)}`
                                            : 'Rp 0'}
                                    </dd>
                                </div>

                                <div className="flex items-end justify-between gap-2 border-t border-dashed border-slate-200 pt-1.5">
                                    <dt className="text-sm font-bold text-slate-900">
                                        Total
                                    </dt>
                                    <dd className="text-lg font-extrabold text-slate-950 tabular-nums">
                                        {formatRupiah(total)}
                                    </dd>
                                </div>
                            </dl>

                            <p className="text-[10px] leading-4 text-slate-400">
                                {TAX_NOTE}
                            </p>

                            <Button
                                type="button"
                                onClick={() => setSettlementOpen(true)}
                                disabled={cartLines.length === 0}
                                className="h-11 w-full gap-2 rounded-xl bg-[#10B981] text-sm font-bold text-white shadow-sm shadow-emerald-500/30 transition-colors hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
                            >
                                <Banknote
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Bayar{' '}
                                {cartLines.length > 0
                                    ? formatRupiah(total)
                                    : ''}
                            </Button>

                            {cartLines.length > 0 ? (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={clearCart}
                                    className="h-8 w-full rounded-lg text-[11px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                                >
                                    Kosongkan keranjang
                                </Button>
                            ) : null}
                        </CardContent>
                    </Card>

                    <PaymentSettlementModal
                        open={settlementOpen}
                        onOpenChange={setSettlementOpen}
                        total={total}
                        itemCount={itemCount}
                        customerName={customer.name}
                        onSettle={handleSettlement}
                    />
                </div>
            </div>
        </EmployeeAppShell>
    );
}
