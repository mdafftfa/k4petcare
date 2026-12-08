import {
    Award,
    Banknote,
    CalendarDays,
    ChartColumn,
    CreditCard,
    Globe,
    Landmark,
    Printer,
    QrCode,
    ReceiptText,
    SearchX,
    ShoppingBag,
    Smartphone,
    Store,
    TriangleAlert,
    Wallet,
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/admin-ui/select';
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../../components/EmployeeAppShell';
import {
    ReceiptPrintModal,
    type ReceiptData,
} from './components/ReceiptPrintModal';

type PaymentMethod = 'cash' | 'qris' | 'card' | 'ewallet' | 'va';
type TransactionSource = 'pos' | 'online';
type MethodFilter = PaymentMethod | 'all';

type ReceiptItem = {
    name: string;
    qty: number;
    price: number;
};

type Transaction = {
    id: string;
    source: TransactionSource;
    /** Tanggal transaksi format `YYYY-MM-DD`. */
    date: string;
    /** Jam transaksi format `HH:MM`. */
    time: string;
    customer: string;
    pet: string | null;
    cashier: string;
    method: PaymentMethod;
    items: ReceiptItem[];
    /** Uang tunai yang diterima kasir; kosong untuk pembayaran non-tunai. */
    paid?: number;
};

type MethodMeta = {
    label: string;
    short: string;
    icon: LucideIcon;
    badge: string;
};

const METHOD_META: Record<PaymentMethod, MethodMeta> = {
    cash: {
        label: 'Tunai',
        short: 'Tunai',
        icon: Banknote,
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    },
    qris: {
        label: 'QRIS',
        short: 'QRIS',
        icon: QrCode,
        badge: 'border-sky-200 bg-sky-50 text-sky-700',
    },
    card: {
        label: 'Debit/Kredit',
        short: 'Kartu',
        icon: CreditCard,
        badge: 'border-violet-200 bg-violet-50 text-violet-700',
    },
    ewallet: {
        label: 'E-Wallet',
        short: 'E-Wallet',
        icon: Smartphone,
        badge: 'border-amber-200 bg-amber-50 text-amber-700',
    },
    va: {
        label: 'Virtual Account',
        short: 'VA',
        icon: Landmark,
        badge: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    },
};

const METHOD_OPTIONS: { value: MethodFilter; label: string }[] = [
    { value: 'all', label: 'Semua metode' },
    { value: 'cash', label: METHOD_META.cash.label },
    { value: 'qris', label: METHOD_META.qris.label },
    { value: 'card', label: METHOD_META.card.label },
    { value: 'ewallet', label: METHOD_META.ewallet.label },
    { value: 'va', label: METHOD_META.va.label },
];

const SOURCE_META: Record<
    TransactionSource,
    { label: string; icon: LucideIcon; badge: string }
> = {
    pos: {
        label: 'POS Kasir',
        icon: Store,
        badge: 'border-slate-200 bg-slate-100 text-slate-600',
    },
    online: {
        label: 'Online',
        icon: Globe,
        badge: 'border-sky-200 bg-sky-50 text-sky-700',
    },
};

/**
 * Data demo audit transaksi: gabungan transaksi kasir POS dan pemesanan online
 * dari k4petcare-client.
 *
 * TODO(integration): ganti dengan `GET /api/transactions?from=&to=&method=`.
 */
const TRANSACTIONS: Transaction[] = [
    {
        id: 'K4-POS-2419',
        source: 'pos',
        date: '2026-10-31',
        time: '14:12',
        customer: 'Alya Pratama',
        pet: 'Mimi · Kucing',
        cashier: 'Bagas Nugroho',
        method: 'qris',
        items: [
            { name: 'Grooming Lengkap', qty: 1, price: 150000 },
            { name: 'Sampo Lembut Oatmeal', qty: 1, price: 65000 },
        ],
    },
    {
        id: 'K4-POS-2418',
        source: 'pos',
        date: '2026-10-31',
        time: '13:40',
        customer: 'Fajar Nugraha',
        pet: 'Luna · Anjing',
        cashier: 'Bagas Nugroho',
        method: 'cash',
        paid: 200000,
        items: [{ name: 'Royal Canin Adult Cat 1.5kg', qty: 1, price: 185000 }],
    },
    {
        id: 'K4-ONL-8828',
        source: 'online',
        date: '2026-10-31',
        time: '11:05',
        customer: 'Nadia Safira',
        pet: 'Oreo · Kucing',
        cashier: 'Sistem Midtrans',
        method: 'ewallet',
        items: [{ name: 'Grooming Lengkap', qty: 1, price: 150000 }],
    },
    {
        id: 'K4-POS-2417',
        source: 'pos',
        date: '2026-10-30',
        time: '16:22',
        customer: 'Dimas Prakoso',
        pet: 'Rocky · Anjing',
        cashier: 'Bagas Nugroho',
        method: 'card',
        items: [{ name: 'Klinik Medis', qty: 1, price: 250000 }],
    },
    {
        id: 'K4-ONL-8826',
        source: 'online',
        date: '2026-10-30',
        time: '10:48',
        customer: 'Rina Kusuma',
        pet: 'Chiko · Kucing',
        cashier: 'Sistem Midtrans',
        method: 'qris',
        items: [
            { name: 'Sampo Lembut Oatmeal', qty: 1, price: 65000 },
            { name: 'Sisir Grooming Anti Kusut', qty: 1, price: 54000 },
        ],
    },
    {
        id: 'K4-POS-2416',
        source: 'pos',
        date: '2026-10-28',
        time: '15:30',
        customer: 'Alya Pratama',
        pet: 'Milo · Anjing',
        cashier: 'Nadia Salsabila',
        method: 'va',
        items: [{ name: 'Pet Hotel', qty: 2, price: 200000 }],
    },
    {
        id: 'K4-ONL-8821',
        source: 'online',
        date: '2026-10-27',
        time: '09:15',
        customer: 'Fajar Nugraha',
        pet: 'Boni · Kucing',
        cashier: 'Sistem Midtrans',
        method: 'va',
        items: [{ name: 'Klinik Medis', qty: 1, price: 250000 }],
    },
    {
        id: 'K4-POS-2415',
        source: 'pos',
        date: '2026-10-25',
        time: '14:02',
        customer: 'Sinta Wulandari',
        pet: 'Coco · Kelinci',
        cashier: 'Bagas Nugroho',
        method: 'cash',
        paid: 100000,
        items: [{ name: 'Mangkuk Makan Keramik', qty: 1, price: 96000 }],
    },
    {
        id: 'K4-POS-2414',
        source: 'pos',
        date: '2026-10-20',
        time: '11:44',
        customer: 'Yuni Kartika',
        pet: 'Bruno · Anjing',
        cashier: 'Nadia Salsabila',
        method: 'qris',
        items: [{ name: 'Grooming Lengkap', qty: 1, price: 150000 }],
    },
    {
        id: 'K4-ONL-8818',
        source: 'online',
        date: '2026-10-18',
        time: '16:10',
        customer: 'Nadia Safira',
        pet: 'Mochi · Kucing',
        cashier: 'Sistem Midtrans',
        method: 'ewallet',
        items: [{ name: 'Makanan Anjing Rasa Ayam', qty: 1, price: 112000 }],
    },
    {
        id: 'K4-POS-2412',
        source: 'pos',
        date: '2026-10-12',
        time: '10:20',
        customer: 'Dimas Prakoso',
        pet: 'Rocky · Anjing',
        cashier: 'Bagas Nugroho',
        method: 'card',
        items: [{ name: 'Klinik Medis', qty: 1, price: 250000 }],
    },
    {
        id: 'K4-ONL-8810',
        source: 'online',
        date: '2026-10-05',
        time: '09:05',
        customer: 'Alya Pratama',
        pet: 'Mimi · Kucing',
        cashier: 'Sistem Midtrans',
        method: 'qris',
        items: [{ name: 'Paw Balm Pelembap Telapak', qty: 1, price: 50000 }],
    },
];

const PRESETS: { id: string; label: string; days: number | null }[] = [
    { id: 'today', label: 'Hari ini', days: 0 },
    { id: '7d', label: '7 hari', days: 6 },
    { id: '30d', label: '30 hari', days: 29 },
    { id: 'all', label: 'Semua', days: null },
];

/**
 * Acuan "hari ini" untuk pratinjau server. Setelah halaman ter-hydrate, acuan
 * diganti tanggal perangkat agar filter tetap relevan.
 */
const DEMO_TODAY = '2026-10-31';

const numberFormatter = new Intl.NumberFormat('id-ID');

function formatRupiah(value: number) {
    return `Rp ${numberFormatter.format(value)}`;
}

function getTotal(transaction: Transaction) {
    return transaction.items.reduce(
        (sum, item) => sum + item.qty * item.price,
        0,
    );
}

function getItemCount(transaction: Transaction) {
    return transaction.items.reduce((sum, item) => sum + item.qty, 0);
}

function toDateKey(date: Date) {
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

function addDays(dateKey: string, amount: number) {
    const [year, month, day] = dateKey.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    date.setUTCDate(date.getUTCDate() + amount);
    return date.toISOString().slice(0, 10);
}

function formatDate(dateKey: string) {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
        'id-ID',
        {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
        },
    );
}

const FIELD_CLASSES =
    'h-9 rounded-lg border-slate-200 bg-white text-xs font-medium text-slate-700 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';

const SELECT_CLASSES =
    'h-9 w-full rounded-lg border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';

export default function TransactionHistoryTable() {
    const [today, setToday] = useState<string | null>(null);
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [method, setMethod] = useState<MethodFilter>('all');
    const [receipt, setReceipt] = useState<Transaction | null>(null);

    useEffect(() => {
        setToday(toDateKey(new Date()));
    }, []);

    const anchor = today ?? DEMO_TODAY;
    const invalidRange = Boolean(from && to && from > to);

    const filtered = useMemo(() => {
        if (invalidRange) return [];

        return TRANSACTIONS.filter((transaction) => {
            if (from && transaction.date < from) return false;
            if (to && transaction.date > to) return false;
            if (method !== 'all' && transaction.method !== method) return false;

            return true;
        }).sort((a, b) =>
            `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`),
        );
    }, [from, invalidRange, method, to]);

    const summary = useMemo(() => {
        const total = filtered.reduce(
            (sum, transaction) => sum + getTotal(transaction),
            0,
        );
        const posTotal = filtered
            .filter((transaction) => transaction.source === 'pos')
            .reduce((sum, transaction) => sum + getTotal(transaction), 0);
        const onlineTotal = total - posTotal;
        const onlineCount = filtered.filter(
            (transaction) => transaction.source === 'online',
        ).length;

        const methodTotals = new Map<PaymentMethod, number>();
        for (const transaction of filtered) {
            methodTotals.set(
                transaction.method,
                (methodTotals.get(transaction.method) ?? 0) + 1,
            );
        }

        const topMethod = [...methodTotals.entries()].sort(
            (a, b) => b[1] - a[1],
        )[0];

        return {
            total,
            count: filtered.length,
            average:
                filtered.length > 0 ? Math.round(total / filtered.length) : 0,
            posCount: filtered.length - onlineCount,
            posTotal,
            onlineCount,
            onlineTotal,
            topMethod: topMethod
                ? { method: topMethod[0] as PaymentMethod, count: topMethod[1] }
                : null,
        };
    }, [filtered]);

    const applyPreset = (days: number | null) => {
        if (days === null) {
            setFrom('');
            setTo('');
            return;
        }

        setFrom(addDays(anchor, -days));
        setTo(anchor);
    };

    const isPresetActive = (days: number | null) => {
        if (days === null) return from === '' && to === '';
        return from === addDays(anchor, -days) && to === anchor;
    };

    const resetFilters = () => {
        setFrom('');
        setTo('');
        setMethod('all');
    };

    const hasFilter = from !== '' || to !== '' || method !== 'all';

    const cards = [
        {
            label: 'Total Omset',
            value: formatRupiah(summary.total),
            hint: `${formatRupiah(summary.posTotal)} POS · ${formatRupiah(summary.onlineTotal)} online`,
            icon: Wallet,
            tone: 'bg-emerald-50 text-emerald-600',
        },
        {
            label: 'Jumlah Transaksi',
            value: `${summary.count}`,
            hint: `${summary.posCount} POS · ${summary.onlineCount} online`,
            icon: ReceiptText,
            tone: 'bg-slate-100 text-slate-600',
        },
        {
            label: 'Rata-rata / Transaksi',
            value: formatRupiah(summary.average),
            hint: 'Dari filter yang aktif',
            icon: ChartColumn,
            tone: 'bg-sky-50 text-sky-600',
        },
        {
            label: 'Metode Terbanyak',
            value: summary.topMethod
                ? METHOD_META[summary.topMethod.method].label
                : '—',
            hint: summary.topMethod
                ? `${summary.topMethod.count} transaksi`
                : 'Belum ada transaksi',
            icon: Award,
            tone: 'bg-amber-50 text-amber-600',
        },
    ];

    const receiptData: ReceiptData | null = useMemo(() => {
        if (!receipt) return null;

        const total = getTotal(receipt);
        const paid = receipt.paid ?? total;

        return {
            id: receipt.id,
            date: formatDate(receipt.date),
            time: receipt.time,
            cashier: receipt.cashier,
            customer: receipt.customer,
            pet: receipt.pet,
            method: METHOD_META[receipt.method].label,
            source: SOURCE_META[receipt.source].label,
            items: receipt.items,
            total,
            paid,
            change: Math.max(0, paid - total),
        };
    }, [receipt]);

    return (
        <EmployeeAppShell>
            <div className="space-y-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Riwayat Transaksi
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Jejak audit seluruh transaksi kasir POS dan
                            pemesanan online pelanggan, lengkap dengan ringkasan
                            omset dan struk digital.
                        </p>
                    </div>

                    <Badge
                        variant="outline"
                        className="w-fit gap-1.5 rounded-lg border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                    >
                        <ShoppingBag aria-hidden="true" />
                        {TRANSACTIONS.length} transaksi tercatat
                    </Badge>
                </header>

                <section aria-label="Ringkasan omset">
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {cards.map((item) => {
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

                <Card className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm">
                    <CardHeader className="gap-3 border-b border-slate-100">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
                                        <ReceiptText
                                            className="size-4 text-emerald-600"
                                            aria-hidden="true"
                                        />
                                        Audit Transaksi
                                    </CardTitle>
                                    <Badge
                                        variant="outline"
                                        className="rounded-full border-slate-200 bg-slate-50 px-2 text-[10px] font-semibold text-slate-600 tabular-nums"
                                    >
                                        {filtered.length} dari{' '}
                                        {TRANSACTIONS.length}
                                    </Badge>
                                </div>
                                <CardDescription className="mt-1 text-xs leading-5">
                                    Filter berdasarkan rentang tanggal dan
                                    metode pembayaran.
                                </CardDescription>
                            </div>

                            {hasFilter ? (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={resetFilters}
                                    className="h-7 rounded-lg px-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                                >
                                    <X className="size-3" aria-hidden="true" />
                                    Reset filter
                                </Button>
                            ) : null}
                        </div>

                        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-end lg:justify-between">
                            <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-end">
                                <div className="sm:w-40">
                                    <label
                                        htmlFor="history-from"
                                        className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-700"
                                    >
                                        <CalendarDays
                                            className="size-3 text-slate-400"
                                            aria-hidden="true"
                                        />
                                        Dari tanggal
                                    </label>
                                    <Input
                                        id="history-from"
                                        type="date"
                                        value={from}
                                        max={to || undefined}
                                        onChange={(event) =>
                                            setFrom(event.target.value)
                                        }
                                        className={FIELD_CLASSES}
                                    />
                                </div>

                                <div className="sm:w-40">
                                    <label
                                        htmlFor="history-to"
                                        className="mb-1 block text-[11px] font-semibold text-slate-700"
                                    >
                                        Sampai tanggal
                                    </label>
                                    <Input
                                        id="history-to"
                                        type="date"
                                        value={to}
                                        min={from || undefined}
                                        onChange={(event) =>
                                            setTo(event.target.value)
                                        }
                                        className={FIELD_CLASSES}
                                    />
                                </div>

                                <div className="sm:w-44">
                                    <label
                                        htmlFor="history-method"
                                        className="mb-1 block text-[11px] font-semibold text-slate-700"
                                    >
                                        Metode pembayaran
                                    </label>
                                    <Select
                                        items={METHOD_OPTIONS}
                                        value={method}
                                        onValueChange={(value) => {
                                            if (value) setMethod(value);
                                        }}
                                    >
                                        <SelectTrigger
                                            id="history-method"
                                            className={SELECT_CLASSES}
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {METHOD_OPTIONS.map((option) => (
                                                <SelectItem
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div
                                role="group"
                                aria-label="Filter rentang tanggal cepat"
                                className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:mx-0 lg:px-0 lg:pb-0"
                            >
                                {PRESETS.map((preset) => {
                                    const active = isPresetActive(preset.days);

                                    return (
                                        <button
                                            key={preset.id}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() =>
                                                applyPreset(preset.days)
                                            }
                                            className={cn(
                                                'inline-flex h-8 shrink-0 items-center rounded-lg border px-2.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                                                active
                                                    ? 'border-transparent bg-[#10B981] text-white shadow-sm shadow-emerald-500/25'
                                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                                            )}
                                        >
                                            {preset.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {invalidRange ? (
                            <p
                                role="alert"
                                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                            >
                                <TriangleAlert
                                    className="size-3.5 shrink-0"
                                    aria-hidden="true"
                                />
                                Tanggal awal melebihi tanggal akhir. Perbaiki
                                rentang untuk menampilkan transaksi.
                            </p>
                        ) : null}
                    </CardHeader>

                    <CardContent className="px-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[880px] border-collapse text-left">
                                <caption className="sr-only">
                                    Riwayat transaksi POS dan pemesanan online
                                    beserta tanggal, metode pembayaran, nominal,
                                    dan aksi cetak struk digital.
                                </caption>
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/80">
                                        {[
                                            'Waktu',
                                            'No. Transaksi',
                                            'Pelanggan',
                                            'Metode',
                                            'Nominal',
                                        ].map((heading, index) => (
                                            <th
                                                key={heading}
                                                scope="col"
                                                className={cn(
                                                    'px-4 py-2.5 text-[10px] font-semibold tracking-wider whitespace-nowrap text-slate-500 uppercase sm:px-5',
                                                    index === 4 && 'text-right',
                                                )}
                                            >
                                                {heading}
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
                                    {filtered.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-6 py-14 text-center"
                                            >
                                                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                                    <SearchX
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <p className="mt-3 text-sm font-semibold text-slate-900">
                                                    Tidak ada transaksi pada
                                                    filter ini
                                                </p>
                                                <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">
                                                    Ubah rentang tanggal atau
                                                    metode pembayaran untuk
                                                    melihat transaksi lain.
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
                                        filtered.map((transaction) => {
                                            const methodMeta =
                                                METHOD_META[transaction.method];
                                            const MethodIcon = methodMeta.icon;
                                            const sourceMeta =
                                                SOURCE_META[transaction.source];
                                            const SourceIcon = sourceMeta.icon;
                                            const total = getTotal(transaction);
                                            const itemCount =
                                                getItemCount(transaction);

                                            return (
                                                <tr
                                                    key={transaction.id}
                                                    className="text-sm transition-colors hover:bg-slate-50/70"
                                                >
                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <span className="block text-[12px] font-semibold text-slate-800 tabular-nums">
                                                            {formatDate(
                                                                transaction.date,
                                                            )}
                                                        </span>
                                                        <span className="block font-mono text-[10px] text-slate-400">
                                                            {transaction.time}{' '}
                                                            WIB
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <span className="block font-mono text-[11px] font-semibold text-slate-800">
                                                            {transaction.id}
                                                        </span>
                                                        <span className="mt-0.5 flex items-center gap-1.5">
                                                            <span
                                                                className={cn(
                                                                    'inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold',
                                                                    sourceMeta.badge,
                                                                )}
                                                            >
                                                                <SourceIcon
                                                                    className="size-2.5"
                                                                    aria-hidden="true"
                                                                />
                                                                {
                                                                    sourceMeta.label
                                                                }
                                                            </span>
                                                            <span className="text-[10px] text-slate-400">
                                                                {itemCount} item
                                                            </span>
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 sm:px-5">
                                                        <span className="block text-[13px] font-semibold text-slate-900">
                                                            {
                                                                transaction.customer
                                                            }
                                                        </span>
                                                        <span className="block text-[11px] text-slate-500">
                                                            {transaction.pet ??
                                                                'Tanpa data hewan'}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <span
                                                            className={cn(
                                                                'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                                                                methodMeta.badge,
                                                            )}
                                                        >
                                                            <MethodIcon
                                                                className="size-3"
                                                                aria-hidden="true"
                                                            />
                                                            {methodMeta.label}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 text-right whitespace-nowrap sm:px-5">
                                                        <span className="text-[13px] font-bold text-slate-950 tabular-nums">
                                                            {formatRupiah(
                                                                total,
                                                            )}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 text-right whitespace-nowrap sm:px-5">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() =>
                                                                setReceipt(
                                                                    transaction,
                                                                )
                                                            }
                                                            aria-label={`Cetak struk digital ${transaction.id}`}
                                                            className="h-7 gap-1.5 rounded-lg border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                                                        >
                                                            <Printer
                                                                className="size-3"
                                                                aria-hidden="true"
                                                            />
                                                            Cetak Struk Digital
                                                        </Button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col gap-1 border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                            <p>
                                Menampilkan{' '}
                                <span className="font-semibold text-slate-700 tabular-nums">
                                    {filtered.length}
                                </span>{' '}
                                transaksi · total omset{' '}
                                <span className="font-semibold text-slate-700 tabular-nums">
                                    {formatRupiah(summary.total)}
                                </span>
                            </p>
                            <p className="text-slate-400">
                                Sumber: POS Kasir &amp; pemesanan online
                                k4petcare-client
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <ReceiptPrintModal
                open={Boolean(receipt)}
                onOpenChange={(open) => {
                    if (!open) setReceipt(null);
                }}
                receipt={receiptData}
            />
        </EmployeeAppShell>
    );
}
