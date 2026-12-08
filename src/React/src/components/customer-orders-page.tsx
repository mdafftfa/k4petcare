import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import Link from '@/lib/link';
import {
    ArrowUpRight,
    ClipboardList,
    Package,
    PackageCheck,
    Truck,
} from 'lucide-react';
import { useState } from 'react';

type OrderStatus = 'processing' | 'shipped' | 'completed';
type OrderFilter = 'all' | OrderStatus;

type OrderItem = {
    name: string;
    detail: string;
    quantity: number;
    price: number;
    image: string;
    imageAlt: string;
};

type ProductOrder = {
    id: string;
    date: string;
    status: OrderStatus;
    statusLabel: string;
    total: number;
    items: OrderItem[];
};

const orders: ProductOrder[] = [
    {
        id: '#ORD-9912',
        date: '18 Okt 2026',
        status: 'processing',
        statusLabel: 'Sedang Diproses',
        total: 250000,
        items: [
            {
                name: 'Royal Canin Adult Cat 1.5kg',
                detail: 'Makanan kucing dewasa',
                quantity: 1,
                price: 185000,
                image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=400&q=80',
                imageAlt: 'Makanan kucing',
            },
            {
                name: 'Paw Balm Pelembap Telapak',
                detail: 'Perawatan · 50 g',
                quantity: 1,
                price: 50000,
                image: 'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=400&q=80',
                imageAlt: 'Paw balm untuk perawatan telapak hewan',
            },
        ],
    },
    {
        id: '#ORD-9884',
        date: '16 Okt 2026',
        status: 'processing',
        statusLabel: 'Sedang Diproses',
        total: 127000,
        items: [
            {
                name: 'Sampo Lembut Oatmeal',
                detail: 'Perawatan · 250 ml',
                quantity: 1,
                price: 65000,
                image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=400&q=80',
                imageAlt: 'Anjing peliharaan setelah perawatan',
            },
            {
                name: 'Mainan Tali Gigitan',
                detail: 'Aksesori · ukuran medium',
                quantity: 1,
                price: 42000,
                image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?auto=format&fit=crop&w=400&q=80',
                imageAlt: 'Anjing bermain dengan mainan',
            },
        ],
    },
    {
        id: '#ORD-9741',
        date: '12 Okt 2026',
        status: 'shipped',
        statusLabel: 'Dalam Pengiriman',
        total: 127000,
        items: [
            {
                name: 'Sampo Lembut Oatmeal',
                detail: 'Perawatan · 250 ml',
                quantity: 1,
                price: 65000,
                image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=400&q=80',
                imageAlt: 'Anjing peliharaan setelah perawatan',
            },
            {
                name: 'Mainan Tali Gigitan',
                detail: 'Aksesori · ukuran medium',
                quantity: 1,
                price: 42000,
                image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?auto=format&fit=crop&w=400&q=80',
                imageAlt: 'Anjing bermain dengan mainan',
            },
        ],
    },
    {
        id: '#ORD-9510',
        date: '28 Sep 2026',
        status: 'completed',
        statusLabel: 'Selesai',
        total: 185000,
        items: [
            {
                name: 'Royal Canin Adult Cat 1.5kg',
                detail: 'Makanan kucing dewasa',
                quantity: 1,
                price: 185000,
                image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=400&q=80',
                imageAlt: 'Makanan kucing',
            },
        ],
    },
];

const filters: { id: OrderFilter; label: string }[] = [
    { id: 'all', label: 'Semua' },
    { id: 'processing', label: 'Diproses' },
    { id: 'shipped', label: 'Dikirim' },
    { id: 'completed', label: 'Selesai' },
];

const statusStyles: Record<OrderStatus, string> = {
    processing: 'bg-blue-100 text-blue-800',
    shipped: 'bg-violet-100 text-violet-800',
    completed: 'bg-emerald-100 text-emerald-800',
};

const statusIcons: Record<OrderStatus, typeof Package> = {
    processing: Package,
    shipped: Truck,
    completed: PackageCheck,
};

function formatRupiah(price: number) {
    return `Rp ${new Intl.NumberFormat('id-ID').format(price)}`;
}

export function CustomerOrdersPage() {
    const [activeFilter, setActiveFilter] = useState<OrderFilter>('all');
    const [selectedOrder, setSelectedOrder] = useState<ProductOrder | null>(
        null,
    );

    const filteredOrders =
        activeFilter === 'all'
            ? orders
            : orders.filter((order) => order.status === activeFilter);

    return (
        <div className="min-h-svh bg-[#F8FAFC] text-slate-900">
            <CustomerSidebar activeItem="orders" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-5xl">
                    <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-sm font-semibold text-emerald-800">
                                Pesanan kebutuhan anabul Anda
                            </p>
                            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                                Daftar Pesanan Produk Saya
                            </h1>
                            <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                                Lihat status pesanan dan rincian produk yang
                                telah dibeli.
                            </p>
                        </div>
                        <Link
                            className="inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-emerald-300 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                            href="/client-portal/shop"
                        >
                            Lanjut belanja
                            <ArrowUpRight
                                className="size-4"
                                aria-hidden="true"
                            />
                        </Link>
                    </header>

                    <div
                        aria-label="Filter status pesanan"
                        className="mb-5 flex w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 sm:w-fit"
                        role="tablist"
                    >
                        {filters.map((filter) => {
                            const selected = activeFilter === filter.id;
                            const count =
                                filter.id === 'all'
                                    ? orders.length
                                    : orders.filter(
                                          (order) => order.status === filter.id,
                                      ).length;

                            return (
                                <button
                                    aria-controls="orders-panel"
                                    aria-selected={selected}
                                    className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none sm:px-3.5 sm:text-sm ${
                                        selected
                                            ? 'bg-[#1E293B] text-white'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                    id={`orders-tab-${filter.id}`}
                                    key={filter.id}
                                    onClick={() => setActiveFilter(filter.id)}
                                    role="tab"
                                    type="button"
                                >
                                    {filter.label}
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                                            selected
                                                ? 'bg-white/15 text-white'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <section
                        aria-labelledby={`orders-tab-${activeFilter}`}
                        className="space-y-4"
                        id="orders-panel"
                        role="tabpanel"
                        tabIndex={0}
                    >
                        {filteredOrders.length > 0 ? (
                            filteredOrders.map((order) => {
                                const StatusIcon = statusIcons[order.status];
                                const productCount = order.items.reduce(
                                    (count, item) => count + item.quantity,
                                    0,
                                );

                                return (
                                    <Card
                                        className="gap-0 rounded-xl border border-slate-200 bg-white p-0 shadow-sm"
                                        key={order.id}
                                    >
                                        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                                            <div className="flex items-center gap-3">
                                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                                                    <ClipboardList
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <div>
                                                    <p className="text-[11px] font-semibold text-slate-500">
                                                        ID Pesanan
                                                    </p>
                                                    <p className="text-sm font-extrabold tracking-tight text-slate-950">
                                                        {order.id}
                                                    </p>
                                                </div>
                                                <span
                                                    aria-hidden="true"
                                                    className="hidden h-8 w-px bg-slate-200 sm:block"
                                                />
                                                <p className="hidden text-xs text-slate-500 sm:block">
                                                    {order.date}
                                                </p>
                                            </div>
                                            <span
                                                className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[order.status]}`}
                                            >
                                                <StatusIcon
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                {order.statusLabel}
                                            </span>
                                        </div>

                                        <div className="px-4 py-4 sm:px-5">
                                            <ul className="space-y-3">
                                                {order.items.map((item) => (
                                                    <li
                                                        className="flex items-center gap-3"
                                                        key={item.name}
                                                    >
                                                        <img
                                                            alt={item.imageAlt}
                                                            className="size-14 shrink-0 rounded-lg border border-slate-100 bg-slate-50 object-cover"
                                                            loading="lazy"
                                                            src={item.image}
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-sm font-bold text-slate-900">
                                                                {item.name}
                                                            </p>
                                                            <p className="mt-0.5 text-xs text-slate-500">
                                                                {item.detail} ·{' '}
                                                                {item.quantity}{' '}
                                                                item
                                                            </p>
                                                        </div>
                                                        <p className="shrink-0 text-xs font-semibold text-slate-700 sm:text-sm">
                                                            {formatRupiah(
                                                                item.price *
                                                                    item.quantity,
                                                            )}
                                                        </p>
                                                    </li>
                                                ))}
                                            </ul>

                                            {order.items.length > 2 && (
                                                <p className="mt-3 text-xs font-medium text-slate-500">
                                                    + {order.items.length - 2}{' '}
                                                    produk lainnya
                                                </p>
                                            )}

                                            <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                                                <p className="text-xs text-slate-500">
                                                    {productCount} item
                                                    <span className="px-1.5 text-slate-300">
                                                        |
                                                    </span>
                                                    Total pesanan
                                                    <span className="ml-2 text-sm font-extrabold text-slate-950">
                                                        {formatRupiah(
                                                            order.total,
                                                        )}
                                                    </span>
                                                </p>
                                                <button
                                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-bold text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                                    onClick={() =>
                                                        setSelectedOrder(order)
                                                    }
                                                    type="button"
                                                >
                                                    Lihat Detail
                                                    <ArrowUpRight
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })
                        ) : (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
                                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                                    <ClipboardList
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <h2 className="mt-4 font-bold text-slate-900">
                                    Belum ada pesanan di status ini
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Pesanan akan muncul di sini saat statusnya
                                    diperbarui.
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </main>

            <Dialog
                onOpenChange={(open) => {
                    if (!open) setSelectedOrder(null);
                }}
                open={selectedOrder !== null}
            >
                <DialogContent className="max-h-[min(90svh,48rem)] gap-0 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 sm:max-w-lg">
                    {selectedOrder && (
                        <>
                            <DialogHeader className="border-b border-slate-100 px-5 py-5 pr-14 sm:px-6">
                                <DialogTitle className="text-lg font-extrabold text-slate-950">
                                    Detail Pesanan {selectedOrder.id}
                                </DialogTitle>
                                <DialogDescription className="text-sm text-slate-500">
                                    Dibuat pada {selectedOrder.date}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-5 p-5 sm:p-6">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[selectedOrder.status]}`}
                                    >
                                        {(() => {
                                            const StatusIcon =
                                                statusIcons[
                                                    selectedOrder.status
                                                ];
                                            return (
                                                <StatusIcon
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            );
                                        })()}
                                        {selectedOrder.statusLabel}
                                    </span>
                                    <span className="text-sm font-extrabold text-slate-950">
                                        {formatRupiah(selectedOrder.total)}
                                    </span>
                                </div>

                                <div>
                                    <h3 className="text-xs font-bold text-slate-700">
                                        Rincian produk
                                    </h3>
                                    <ul className="mt-2 divide-y divide-slate-100">
                                        {selectedOrder.items.map((item) => (
                                            <li
                                                className="flex gap-3 py-3"
                                                key={item.name}
                                            >
                                                <img
                                                    alt={item.imageAlt}
                                                    className="size-12 shrink-0 rounded-lg border border-slate-100 object-cover"
                                                    loading="lazy"
                                                    src={item.image}
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-bold text-slate-900">
                                                        {item.name}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                        {item.detail} ·{' '}
                                                        {item.quantity} item
                                                    </p>
                                                </div>
                                                <p className="shrink-0 text-xs font-semibold text-slate-800">
                                                    {formatRupiah(
                                                        item.price *
                                                            item.quantity,
                                                    )}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-4">
                                    <span className="text-sm font-bold text-slate-700">
                                        Total pesanan
                                    </span>
                                    <span className="text-lg font-extrabold text-slate-950">
                                        {formatRupiah(selectedOrder.total)}
                                    </span>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
