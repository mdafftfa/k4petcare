import Link from '@/lib/link';
import {
    Banknote,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Copy,
    FilePenLine,
    MoreHorizontal,
    Package,
    PackagePlus,
    PackageX,
    Pill,
    RefreshCw,
    Search,
    SearchX,
    ShoppingBag,
    Sparkles,
    Tags,
    Trash2,
    TriangleAlert,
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/admin-ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/admin-ui/dropdown-menu';
import { Input } from '@/admin-ui/input';
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../../components/EmployeeAppShell';
import {
    DEFAULT_INVENTORY_CATEGORIES,
    readInventoryCategories,
    type InventoryCategoryRecord,
} from './inventory-categories';
import {
    INITIAL_PRODUCTS,
    readInventoryProducts,
    saveInventoryProducts,
    type InventoryCategory,
    type InventoryProduct,
} from './inventory-data';

type CategoryFilter = InventoryCategory | 'all';

type StockDraft = {
    stock: number;
    batch: string;
};

type Feedback = { tone: 'success' | 'error'; message: string };

const LOW_STOCK_THRESHOLD = 5;
const MAX_STOCK = 999;
const PAGE_SIZE = 10;

const CATALOG_SOURCE = 'k4petcare-client/components/customer-shop-page.tsx';

const CATEGORY_META: Record<
    InventoryCategory,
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
};

const FIELD_CLASSES =
    'h-10 rounded-lg border-slate-200 bg-white text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';

const numberFormatter = new Intl.NumberFormat('id-ID');

function formatRupiah(value: number) {
    return `Rp ${numberFormatter.format(value)}`;
}

function clampStock(value: number) {
    if (!Number.isFinite(value)) return 0;
    return Math.min(MAX_STOCK, Math.max(0, Math.round(value)));
}

function getStockState(stock: number) {
    if (stock === 0) {
        return {
            label: 'Stok Habis',
            className: 'border-red-200 bg-red-50 text-red-700',
            dot: 'bg-red-500',
        };
    }

    if (stock < LOW_STOCK_THRESHOLD) {
        return {
            label: 'Stok Menipis',
            className: 'border-amber-200 bg-amber-50 text-amber-700',
            dot: 'bg-amber-500',
        };
    }

    return {
        label: 'Stok Aman',
        className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        dot: 'bg-emerald-500',
    };
}

export default function PetshopInventoryTable() {
    const [products, setProducts] =
        useState<InventoryProduct[]>(INITIAL_PRODUCTS);
    const [categories, setCategories] = useState<InventoryCategoryRecord[]>(
        DEFAULT_INVENTORY_CATEGORIES,
    );
    const [category, setCategory] = useState<CategoryFilter>('all');
    const [query, setQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [editingProduct, setEditingProduct] =
        useState<InventoryProduct | null>(null);
    const [deletingProduct, setDeletingProduct] =
        useState<InventoryProduct | null>(null);
    const [draft, setDraft] = useState<StockDraft>({ stock: 0, batch: '' });
    const [formError, setFormError] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<Feedback | null>(null);

    useEffect(() => {
        try {
            setProducts(readInventoryProducts());
        } catch (error) {
            setFeedback({
                tone: 'error',
                message:
                    error instanceof Error
                        ? `Data inventaris lokal tidak dapat dimuat: ${error.message}`
                        : 'Data inventaris lokal tidak dapat dimuat.',
            });
        }

        try {
            setCategories(readInventoryCategories());
        } catch (error) {
            setFeedback({
                tone: 'error',
                message:
                    error instanceof Error
                        ? `Data kategori lokal tidak dapat dimuat: ${error.message}`
                        : 'Data kategori lokal tidak dapat dimuat.',
            });
        }
    }, []);

    const categoryFilters = [
        { id: 'all' as const, label: 'Semua' },
        ...categories.map(({ id, name }) => ({ id, label: name })),
    ];

    const lowStockCount = products.filter(
        (product) => product.stock > 0 && product.stock < LOW_STOCK_THRESHOLD,
    ).length;
    const outOfStockCount = products.filter(
        (product) => product.stock === 0,
    ).length;
    const stockValue = products.reduce(
        (total, product) => total + product.price * product.stock,
        0,
    );

    const categoryCounts = useMemo(() => {
        const counts: Record<string, number> = { all: products.length };
        for (const item of categories) counts[item.id] = 0;

        for (const product of products) {
            counts[product.category] = (counts[product.category] ?? 0) + 1;
        }
        return counts;
    }, [categories, products]);

    const filteredProducts = useMemo(() => {
        const needle = query.trim().toLowerCase();

        return products.filter((product) => {
            if (category !== 'all' && product.category !== category)
                return false;
            if (!needle) return true;

            return [
                product.sku,
                product.batch,
                product.name,
                product.catalogId,
                categories.find((item) => item.id === product.category)?.name ??
                    product.category,
            ]
                .join(' ')
                .toLowerCase()
                .includes(needle);
        });
    }, [products, category, query, categories]);

    const getCategoryDisplay = (categoryId: string) => {
        const categoryRecord = categories.find(
            (item) => item.id === categoryId,
        );
        const builtIn = CATEGORY_META[categoryId];
        return {
            label: categoryRecord?.name ?? categoryId,
            badge:
                builtIn?.badge ?? 'border-slate-200 bg-slate-50 text-slate-700',
            icon: builtIn?.icon ?? Tags,
        };
    };

    const pageCount = Math.max(
        1,
        Math.ceil(filteredProducts.length / PAGE_SIZE),
    );
    const activePage = Math.min(currentPage, pageCount);
    const pageProducts = filteredProducts.slice(
        (activePage - 1) * PAGE_SIZE,
        activePage * PAGE_SIZE,
    );
    const firstVisibleProduct =
        filteredProducts.length === 0 ? 0 : (activePage - 1) * PAGE_SIZE + 1;
    const lastVisibleProduct = Math.min(
        activePage * PAGE_SIZE,
        filteredProducts.length,
    );
    const hasFilter = query.trim() !== '' || category !== 'all';

    useEffect(() => {
        if (!feedback) return;

        const timer = window.setTimeout(() => setFeedback(null), 6000);
        return () => window.clearTimeout(timer);
    }, [feedback]);

    useEffect(() => {
        if (!editingProduct) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setEditingProduct(null);
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [editingProduct]);

    const resetFilters = () => {
        setCategory('all');
        setQuery('');
        setCurrentPage(1);
    };

    const openStockModal = (product: InventoryProduct) => {
        setDraft({ stock: product.stock, batch: product.batch });
        setFormError(null);
        setEditingProduct(product);
    };

    const confirmDeleteProduct = () => {
        if (!deletingProduct) return;

        const updatedProducts = products.filter(
            (product) =>
                product.sku !== deletingProduct.sku ||
                product.batch !== deletingProduct.batch,
        );
        setProducts(updatedProducts);
        setFeedback({
            tone: 'success',
            message: `Produk ${deletingProduct.name} (${deletingProduct.sku}) berhasil dihapus.`,
        });
        setDeletingProduct(null);
    };

    const saveStock = () => {
        if (!editingProduct) return;

        const stock = clampStock(draft.stock);
        const batch = draft.batch.trim();

        if (!batch) {
            setFormError('Kode batch wajib diisi.');
            return;
        }

        const updatedProducts = products.map((product) =>
            product.sku === editingProduct.sku
                ? { ...product, stock, batch }
                : product,
        );
        try {
            saveInventoryProducts(updatedProducts);
        } catch (error) {
            setFormError(
                error instanceof Error
                    ? `Perubahan belum tersimpan: ${error.message}`
                    : 'Perubahan stok belum dapat disimpan.',
            );
            return;
        }
        setProducts(updatedProducts);
        setFeedback({
            tone: 'success',
            message: `Data contoh untuk ${editingProduct.name} (${editingProduct.sku}) diperbarui menjadi ${stock} item · batch ${batch}. Perubahan belum dikirim ke katalog pelanggan.`,
        });
        setEditingProduct(null);
        setFormError(null);
    };

    const copySku = async (product: InventoryProduct) => {
        try {
            await navigator.clipboard.writeText(
                `${product.sku} / ${product.batch}`,
            );
            setFeedback({
                tone: 'success',
                message: `Kode ${product.sku} / ${product.batch} disalin ke papan klip.`,
            });
        } catch {
            setFeedback({
                tone: 'error',
                message: `Gagal menyalin kode. Salin manual: ${product.sku} / ${product.batch}.`,
            });
        }
    };

    const summary = [
        {
            label: 'Total SKU Aktif',
            value: numberFormatter.format(products.length),
            hint: 'Referensi katalog pelanggan',
            icon: Package,
            tone: 'bg-slate-100 text-slate-600',
        },
        {
            label: 'Stok Menipis',
            value: numberFormatter.format(lowStockCount),
            hint: `SKU di bawah ${LOW_STOCK_THRESHOLD} item`,
            icon: TriangleAlert,
            tone: 'bg-amber-50 text-amber-600',
        },
        {
            label: 'Stok Habis',
            value: numberFormatter.format(outOfStockCount),
            hint: 'Perlu restock segera',
            icon: PackageX,
            tone: 'bg-red-50 text-red-600',
        },
        {
            label: 'Nilai Stok Gudang',
            value: formatRupiah(stockValue),
            hint: 'Harga jual × stok tersedia',
            icon: Banknote,
            tone: 'bg-emerald-50 text-emerald-600',
        },
    ];

    return (
        <EmployeeAppShell>
            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Inventaris Produk Petshop
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Kelola stok, harga, dan kode batch produk. Halaman
                            ini menggunakan data contoh; perubahan belum dikirim
                            ke katalog pelanggan.
                        </p>
                    </div>
                </header>

                <section aria-label="Ringkasan inventaris">
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {summary.map((item) => {
                            const Icon = item.icon;

                            return (
                                <Card
                                    key={item.label}
                                    className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm"
                                >
                                    <CardContent>
                                        <div className="flex items-start justify-between gap-3">
                                            <p className="text-sm leading-snug font-medium text-slate-600">
                                                {item.label}
                                            </p>
                                            <span
                                                className={cn(
                                                    'flex size-10 shrink-0 items-center justify-center rounded-2xl',
                                                    item.tone,
                                                )}
                                            >
                                                <Icon
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                        </div>
                                        <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">
                                            {item.value}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {item.hint}
                                        </p>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </section>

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

                <Card className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm">
                    <CardHeader className="gap-3 border-b border-slate-100">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <CardTitle className="text-base font-bold text-slate-900">
                                        Inventaris Produk
                                    </CardTitle>
                                    <Badge
                                        variant="outline"
                                        className="rounded-full border-slate-200 bg-slate-50 px-2 text-[10px] font-semibold text-slate-600 tabular-nums"
                                    >
                                        {filteredProducts.length} dari{' '}
                                        {products.length} SKU
                                    </Badge>
                                </div>
                                <CardDescription className="mt-1 text-xs leading-5">
                                    Tinjau SKU, batch, kategori, stok, dan harga
                                    produk. Perubahan tersimpan pada data lokal
                                    halaman ini.
                                </CardDescription>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
                            <div
                                role="group"
                                aria-label="Filter kategori produk"
                                className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 xl:mx-0 xl:flex-wrap xl:px-0 xl:pb-0"
                            >
                                {categoryFilters.map((filter) => {
                                    const isActive = category === filter.id;

                                    return (
                                        <button
                                            key={filter.id}
                                            type="button"
                                            aria-pressed={isActive}
                                            onClick={() => {
                                                setCategory(filter.id);
                                                setCurrentPage(1);
                                            }}
                                            className={cn(
                                                'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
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
                                                {categoryCounts[filter.id]}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row xl:shrink-0">
                                <div className="relative w-full sm:min-w-0 xl:w-72">
                                    <label
                                        htmlFor="inventory-search"
                                        className="sr-only"
                                    >
                                        Cari produk berdasarkan nama, SKU,
                                        batch, atau kategori
                                    </label>
                                    <Search
                                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <Input
                                        id="inventory-search"
                                        type="search"
                                        value={query}
                                        onChange={(event) => {
                                            setQuery(event.target.value);
                                            setCurrentPage(1);
                                        }}
                                        placeholder="Cari nama produk, SKU, atau batch..."
                                        className={cn(
                                            FIELD_CLASSES,
                                            'pr-9 pl-9',
                                        )}
                                    />
                                    {query ? (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setQuery('');
                                                setCurrentPage(1);
                                            }}
                                            aria-label="Hapus kata kunci pencarian"
                                            className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                                        >
                                            <X
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    ) : null}
                                </div>

                                <Link
                                    href="/employee-portal/superadmin/inventory/new"
                                    className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#10B981] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none sm:w-auto"
                                >
                                    <PackagePlus
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Tambah Produk Baru
                                </Link>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="px-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1080px] border-collapse text-left">
                                <caption className="sr-only">
                                    Inventaris produk petshop K4PetCare beserta
                                    kode SKU dan batch, foto, kategori, stok
                                    tersedia, harga jual, status low-stock, dan
                                    aksi pengelolaan stok.
                                </caption>
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/80">
                                        {[
                                            { label: 'Kode SKU / Batch' },
                                            { label: 'Foto Produk' },
                                            { label: 'Nama Produk' },
                                            { label: 'Kategori' },
                                            { label: 'Stok Tersedia' },
                                            { label: 'Harga Jual (Rp)' },
                                            {
                                                label: 'Low-Stock Badge',
                                                hint: `< ${LOW_STOCK_THRESHOLD} item`,
                                            },
                                        ].map((heading) => (
                                            <th
                                                key={heading.label}
                                                scope="col"
                                                className="px-4 py-2.5 text-[10px] font-semibold tracking-wider whitespace-nowrap text-slate-500 uppercase sm:px-5"
                                            >
                                                {heading.label}
                                                {heading.hint ? (
                                                    <span className="block text-[9px] font-medium tracking-normal text-slate-400 normal-case">
                                                        {heading.hint}
                                                    </span>
                                                ) : null}
                                            </th>
                                        ))}
                                        <th
                                            scope="col"
                                            className="px-4 py-2.5 text-right text-[10px] font-semibold tracking-wider text-slate-500 uppercase sm:px-5"
                                        >
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredProducts.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="px-6 py-14 text-center"
                                            >
                                                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                                    <SearchX
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <p className="mt-3 text-sm font-semibold text-slate-900">
                                                    Tidak ada produk yang cocok
                                                </p>
                                                <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">
                                                    Coba kata kunci lain atau
                                                    tampilkan semua kategori
                                                    produk petshop.
                                                </p>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={resetFilters}
                                                    className="mt-4 h-8 rounded-lg border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                                >
                                                    Reset filter
                                                </Button>
                                            </td>
                                        </tr>
                                    ) : (
                                        pageProducts.map((product, index) => {
                                            const categoryMeta =
                                                getCategoryDisplay(
                                                    product.category,
                                                );
                                            const CategoryIcon =
                                                categoryMeta.icon;
                                            const stockState = getStockState(
                                                product.stock,
                                            );

                                            return (
                                                <tr
                                                    key={`${product.sku}-${product.batch}-${index}`}
                                                    className="transition-colors hover:bg-slate-50/70"
                                                >
                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <span className="block font-mono text-[11px] font-semibold text-slate-700">
                                                            {product.sku}
                                                        </span>
                                                        <span className="block font-mono text-[10px] tracking-wide text-slate-400 uppercase">
                                                            Batch{' '}
                                                            {product.batch}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 sm:px-5">
                                                        <span className="flex size-11 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                                                            {product.image ? (
                                                                <img
                                                                    src={
                                                                        product.image
                                                                    }
                                                                    alt={
                                                                        product.imageAlt
                                                                    }
                                                                    loading="lazy"
                                                                    className="size-full object-cover"
                                                                />
                                                            ) : (
                                                                <Package
                                                                    className="size-4 text-slate-400"
                                                                    aria-label="Foto belum tersedia"
                                                                />
                                                            )}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 sm:px-5">
                                                        <span className="block max-w-64 truncate text-sm font-semibold text-slate-900">
                                                            {product.name}
                                                        </span>
                                                        {product.variant ? (
                                                            <span className="mt-0.5 block text-[11px] text-slate-500">
                                                                Varian:{' '}
                                                                {
                                                                    product.variant
                                                                }
                                                            </span>
                                                        ) : null}
                                                        <span className="block text-[11px] text-slate-500">
                                                            Katalog:{' '}
                                                            <span className="font-mono">
                                                                {
                                                                    product.catalogId
                                                                }
                                                            </span>
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <Badge
                                                            variant="outline"
                                                            className={cn(
                                                                'gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                                                                categoryMeta.badge,
                                                            )}
                                                        >
                                                            <CategoryIcon aria-hidden="true" />
                                                            {categoryMeta.label}
                                                        </Badge>
                                                    </td>

                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <span className="inline-flex items-baseline gap-1">
                                                            <span className="text-sm font-bold text-slate-900 tabular-nums">
                                                                {numberFormatter.format(
                                                                    product.stock,
                                                                )}
                                                            </span>
                                                            <span className="text-[11px] text-slate-500">
                                                                item
                                                            </span>
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <span className="text-sm font-semibold text-slate-900 tabular-nums">
                                                            {formatRupiah(
                                                                product.price,
                                                            )}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <span
                                                            className={cn(
                                                                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                                                                stockState.className,
                                                            )}
                                                        >
                                                            <span
                                                                className={cn(
                                                                    'size-1.5 rounded-full',
                                                                    stockState.dot,
                                                                )}
                                                            />
                                                            {stockState.label}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 text-right whitespace-nowrap sm:px-5">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger
                                                                aria-label={`Aksi untuk ${product.name}, ${product.sku}`}
                                                                className="ml-auto flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none aria-expanded:bg-slate-100"
                                                            >
                                                                <MoreHorizontal
                                                                    className="size-4"
                                                                    aria-hidden="true"
                                                                />
                                                            </DropdownMenuTrigger>

                                                            <DropdownMenuContent
                                                                align="end"
                                                                className="w-52"
                                                            >
                                                                <DropdownMenuItem
                                                                    render={
                                                                        <Link
                                                                            href={`/employee-portal/superadmin/inventory/${encodeURIComponent(product.sku)}/edit`}
                                                                        />
                                                                    }
                                                                >
                                                                    <FilePenLine aria-hidden="true" />
                                                                    Edit Produk
                                                                </DropdownMenuItem>

                                                                <DropdownMenuSeparator />

                                                                <DropdownMenuItem
                                                                    onClick={() =>
                                                                        openStockModal(
                                                                            product,
                                                                        )
                                                                    }
                                                                >
                                                                    <PackagePlus aria-hidden="true" />
                                                                    Edit Stok
                                                                    &amp; Batch
                                                                </DropdownMenuItem>

                                                                <DropdownMenuSeparator />

                                                                <DropdownMenuItem
                                                                    onClick={() =>
                                                                        copySku(
                                                                            product,
                                                                        )
                                                                    }
                                                                >
                                                                    <Copy aria-hidden="true" />
                                                                    Salin SKU /
                                                                    Batch
                                                                </DropdownMenuItem>

                                                                <DropdownMenuSeparator />

                                                                <DropdownMenuItem
                                                                    onClick={() => {
                                                                        setDeletingProduct(
                                                                            product,
                                                                        );
                                                                    }}
                                                                    className="text-red-600 focus:text-red-700"
                                                                >
                                                                    <Trash2 aria-hidden="true" />
                                                                    Hapus Produk
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500 sm:px-5">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <p>
                                    Menampilkan{' '}
                                    <span className="font-semibold text-slate-700 tabular-nums">
                                        {firstVisibleProduct}–
                                        {lastVisibleProduct}
                                    </span>{' '}
                                    dari{' '}
                                    <span className="font-semibold text-slate-700 tabular-nums">
                                        {filteredProducts.length}
                                    </span>{' '}
                                    SKU
                                    {hasFilter ? ' (difilter)' : ''} · nilai
                                    stok{' '}
                                    <span className="font-semibold text-slate-700">
                                        {formatRupiah(stockValue)}
                                    </span>
                                </p>

                                <div className="flex items-center gap-2">
                                    {hasFilter ? (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={resetFilters}
                                            className="h-7 rounded-lg px-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                                        >
                                            <X
                                                className="size-3"
                                                aria-hidden="true"
                                            />
                                            Reset filter
                                        </Button>
                                    ) : null}
                                </div>
                            </div>

                            {pageCount > 1 ? (
                                <nav
                                    aria-label="Navigasi halaman inventaris"
                                    className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3"
                                >
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            setCurrentPage(activePage - 1)
                                        }
                                        disabled={activePage === 1}
                                        className="h-8 gap-1.5 rounded-lg border-slate-200 px-2.5 text-xs font-semibold"
                                    >
                                        <ChevronLeft
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                        Sebelumnya
                                    </Button>
                                    <p
                                        aria-live="polite"
                                        className="text-xs text-slate-500"
                                    >
                                        Halaman{' '}
                                        <span className="font-semibold text-slate-800 tabular-nums">
                                            {activePage}
                                        </span>{' '}
                                        dari{' '}
                                        <span className="font-semibold text-slate-800 tabular-nums">
                                            {pageCount}
                                        </span>
                                    </p>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            setCurrentPage(activePage + 1)
                                        }
                                        disabled={activePage === pageCount}
                                        className="h-8 gap-1.5 rounded-lg border-slate-200 px-2.5 text-xs font-semibold"
                                    >
                                        Berikutnya
                                        <ChevronRight
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                    </Button>
                                </nav>
                            ) : null}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Dialog
                open={deletingProduct !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeletingProduct(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus produk?</DialogTitle>
                        <DialogDescription>
                            {deletingProduct
                                ? `Produk ${deletingProduct.name} (SKU ${deletingProduct.sku}) akan dihapus dari inventaris. Tindakan ini tidak dapat dibatalkan.`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingProduct(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDeleteProduct}
                        >
                            <Trash2 aria-hidden="true" />
                            Hapus Produk
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {editingProduct ? (
                <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-6">
                    <div
                        aria-hidden="true"
                        onClick={() => setEditingProduct(null)}
                        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                    />

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="stock-form-title"
                        className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                    >
                        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
                            <div>
                                <h2
                                    id="stock-form-title"
                                    className="text-base font-bold text-slate-900"
                                >
                                    Edit Stok &amp; Batch
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    {editingProduct.name} ·{' '}
                                    <span className="font-mono">
                                        {editingProduct.sku}
                                    </span>
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setEditingProduct(null)}
                                aria-label="Tutup formulir stok"
                                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                            >
                                <X className="size-4" aria-hidden="true" />
                            </button>
                        </div>

                        <div className="space-y-4 px-5 py-4">
                            <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                                <span className="block size-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                                    <img
                                        src={editingProduct.image}
                                        alt={editingProduct.imageAlt}
                                        className="size-full object-cover"
                                    />
                                </span>
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold text-slate-900">
                                        {editingProduct.name}
                                    </span>
                                    <span className="block text-[11px] text-slate-500">
                                        Harga jual{' '}
                                        {formatRupiah(editingProduct.price)} ·{' '}
                                        {
                                            getCategoryDisplay(
                                                editingProduct.category,
                                            ).label
                                        }
                                    </span>
                                </span>
                            </div>

                            <div>
                                <label
                                    htmlFor="stock-batch"
                                    className="mb-1 block text-xs font-semibold text-slate-700"
                                >
                                    Kode Batch{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    id="stock-batch"
                                    value={draft.batch}
                                    onChange={(event) =>
                                        setDraft((current) => ({
                                            ...current,
                                            batch: event.target.value,
                                        }))
                                    }
                                    placeholder="Contoh: BT-2609-A"
                                    autoComplete="off"
                                    className={cn(
                                        FIELD_CLASSES,
                                        'w-full font-mono uppercase',
                                    )}
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="stock-amount"
                                    className="mb-1 block text-xs font-semibold text-slate-700"
                                >
                                    Stok Tersedia
                                </label>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        aria-label="Kurangi stok"
                                        onClick={() =>
                                            setDraft((current) => ({
                                                ...current,
                                                stock: clampStock(
                                                    current.stock - 1,
                                                ),
                                            }))
                                        }
                                        disabled={draft.stock <= 0}
                                        className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
                                    >
                                        −
                                    </button>

                                    <Input
                                        id="stock-amount"
                                        type="number"
                                        inputMode="numeric"
                                        min={0}
                                        max={MAX_STOCK}
                                        value={draft.stock}
                                        onChange={(event) =>
                                            setDraft((current) => ({
                                                ...current,
                                                stock: clampStock(
                                                    Number(event.target.value),
                                                ),
                                            }))
                                        }
                                        onFocus={(event) =>
                                            event.currentTarget.select()
                                        }
                                        className={cn(
                                            FIELD_CLASSES,
                                            'w-full text-center font-semibold tabular-nums',
                                        )}
                                    />

                                    <button
                                        type="button"
                                        aria-label="Tambah stok"
                                        onClick={() =>
                                            setDraft((current) => ({
                                                ...current,
                                                stock: clampStock(
                                                    current.stock + 1,
                                                ),
                                            }))
                                        }
                                        disabled={draft.stock >= MAX_STOCK}
                                        className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
                                    >
                                        +
                                    </button>
                                </div>

                                <div className="mt-2 flex items-center justify-between gap-2">
                                    {(() => {
                                        const state = getStockState(
                                            draft.stock,
                                        );

                                        return (
                                            <span
                                                className={cn(
                                                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                                                    state.className,
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        'size-1.5 rounded-full',
                                                        state.dot,
                                                    )}
                                                />
                                                {state.label}
                                            </span>
                                        );
                                    })()}
                                    <span className="text-[11px] text-slate-500">
                                        Ambang low-stock {'<'}{' '}
                                        {LOW_STOCK_THRESHOLD} item
                                    </span>
                                </div>
                            </div>

                            {formError ? (
                                <p
                                    role="alert"
                                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700"
                                >
                                    <TriangleAlert
                                        className="mt-0.5 size-3.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    {formError}
                                </p>
                            ) : null}

                            <p className="flex items-start gap-2 rounded-lg border border-sky-100 bg-sky-50/70 px-3 py-2 text-[11px] leading-5 text-sky-900">
                                <RefreshCw
                                    className="mt-0.5 size-3.5 shrink-0"
                                    aria-hidden="true"
                                />
                                Perubahan stok langsung dipakai katalog toko
                                pelanggan agar jumlah yang bisa dibeli selalu
                                akurat.
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingProduct(null)}
                                className="h-9 rounded-lg border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Batal
                            </Button>

                            <Button
                                type="button"
                                onClick={saveStock}
                                className="h-9 gap-2 rounded-lg bg-[#10B981] px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-500/30 transition-colors hover:bg-emerald-600"
                            >
                                <CheckCircle2
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Simpan Stok
                            </Button>
                        </div>
                    </div>
                </div>
            ) : null}
        </EmployeeAppShell>
    );
}
