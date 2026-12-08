import {
    Activity,
    ArrowDownLeft,
    CheckCircle2,
    CircleX,
    Clock,
    CreditCard,
    Landmark,
    QrCode,
    ShieldCheck,
    Smartphone,
    Wallet,
    Webhook,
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
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../../components/EmployeeAppShell';

type PaymentStatus = 'settlement' | 'pending' | 'expire' | 'cancel';
type PaymentChannel =
    'qris' | 'gopay' | 'shopeepay' | 'bank_transfer' | 'credit_card';

type ChannelMeta = {
    label: string;
    icon: LucideIcon;
    badge: string;
};

type Transaction = {
    id: string;
    midtransId: string;
    customer: string;
    pet: string;
    item: string;
    channel: PaymentChannel;
    amount: number;
    /** Jam transaksi dibuat, format `HH:MM`. */
    time: string;
    status: PaymentStatus;
    /** Jam notifikasi settlement diterima, `HH:MM`. */
    settledAt?: string;
    virtualAccount?: string;
};

type WebhookEvent = {
    id: string;
    orderId: string;
    summary: string;
    time: string;
    amount: number;
};

type Feed = {
    transactions: Transaction[];
    log: WebhookEvent[];
    queueCursor: number;
};

type FilterId = 'all' | 'settlement' | 'pending' | 'failed';

const CHANNEL_META: Record<PaymentChannel, ChannelMeta> = {
    qris: {
        label: 'QRIS',
        icon: QrCode,
        badge: 'border-sky-200 bg-sky-50 text-sky-700',
    },
    gopay: {
        label: 'GoPay',
        icon: Smartphone,
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    },
    shopeepay: {
        label: 'ShopeePay',
        icon: Wallet,
        badge: 'border-amber-200 bg-amber-50 text-amber-700',
    },
    bank_transfer: {
        label: 'Virtual Account',
        icon: Landmark,
        badge: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    },
    credit_card: {
        label: 'Kartu Kredit',
        icon: CreditCard,
        badge: 'border-violet-200 bg-violet-50 text-violet-700',
    },
};

const FILTERS: { id: FilterId; label: string }[] = [
    { id: 'all', label: 'Semua' },
    { id: 'settlement', label: 'Settlement' },
    { id: 'pending', label: 'Menunggu' },
    { id: 'failed', label: 'Gagal' },
];

/**
 * Data demo transaksi online/QRIS yang masuk dari k4petcare-client.
 * TODO(integration): ganti dengan `GET /api/midtrans/transactions` dan
 * dengarkan notifikasi lewat WebSocket / Server-Sent Events.
 */
const SEED_TRANSACTIONS: Transaction[] = [
    {
        id: 'K4-ONL-8825',
        midtransId: 'b7c1f0a4-9d21',
        customer: 'Sinta Wulandari',
        pet: 'Coco · Kelinci',
        item: 'Sampo Lembut Oatmeal',
        channel: 'shopeepay',
        amount: 65000,
        time: '10:12',
        status: 'pending',
    },
    {
        id: 'K4-ONL-8824',
        midtransId: 'e42d81bb-3f07',
        customer: 'Dimas Prakoso',
        pet: 'Rocky · Anjing',
        item: 'Pet Hotel 2 malam',
        channel: 'bank_transfer',
        amount: 400000,
        time: '10:03',
        status: 'pending',
        virtualAccount: '8830 1122 4455',
    },
    {
        id: 'K4-ONL-8823',
        midtransId: '9a55c3d1-77e8',
        customer: 'Nadia Safira',
        pet: 'Oreo · Kucing',
        item: 'Royal Canin Adult Cat 1.5kg',
        channel: 'gopay',
        amount: 185000,
        time: '09:41',
        status: 'settlement',
        settledAt: '09:41',
    },
    {
        id: 'K4-ONL-8822',
        midtransId: '3d9072ef-1b64',
        customer: 'Fajar Nugraha',
        pet: 'Luna · Anjing',
        item: 'Klinik Medis',
        channel: 'qris',
        amount: 250000,
        time: '09:26',
        status: 'settlement',
        settledAt: '09:26',
    },
    {
        id: 'K4-ONL-8821',
        midtransId: 'c18b64d0-52af',
        customer: 'Alya Pratama',
        pet: 'Mimi · Kucing',
        item: 'Grooming Lengkap',
        channel: 'bank_transfer',
        amount: 150000,
        time: '09:12',
        status: 'settlement',
        settledAt: '09:14',
        virtualAccount: '8830 9988 1020',
    },
    {
        id: 'K4-ONL-8826',
        midtransId: 'f0a2b8e7-4c93',
        customer: 'Rina Kusuma',
        pet: 'Chiko · Kucing',
        item: 'Klinik Medis',
        channel: 'qris',
        amount: 250000,
        time: '08:55',
        status: 'expire',
    },
    {
        id: 'K4-ONL-8827',
        midtransId: '7b3ee1c5-908d',
        customer: 'Yuni Kartika',
        pet: 'Bruno · Anjing',
        item: 'Sisir Grooming Anti Kusut',
        channel: 'credit_card',
        amount: 54000,
        time: '08:40',
        status: 'cancel',
    },
];

const SEED_WEBHOOK_LOG: WebhookEvent[] = [
    {
        id: 'evt-seed-2',
        orderId: 'K4-ONL-8823',
        summary: 'transaction_status=settlement · gopay',
        time: '09:41:08',
        amount: 185000,
    },
    {
        id: 'evt-seed-1',
        orderId: 'K4-ONL-8822',
        summary: 'transaction_status=settlement · qris',
        time: '09:26:31',
        amount: 250000,
    },
];

/** Antrean transaksi online yang menyusul masuk ke dashboard. */
const INCOMING_TRANSACTIONS: Transaction[] = [
    {
        id: 'K4-ONL-8828',
        midtransId: '5f0c9a12-6db4',
        customer: 'Alya Pratama',
        pet: 'Milo · Anjing',
        item: 'Makanan Anjing Rasa Ayam',
        channel: 'qris',
        amount: 112000,
        time: '10:24',
        status: 'pending',
    },
    {
        id: 'K4-ONL-8829',
        midtransId: 'a72f31c9-0e58',
        customer: 'Nadia Safira',
        pet: 'Mochi · Kucing',
        item: 'Grooming Lengkap',
        channel: 'gopay',
        amount: 150000,
        time: '10:31',
        status: 'pending',
    },
    {
        id: 'K4-ONL-8830',
        midtransId: 'd20b84e1-3a77',
        customer: 'Fajar Nugraha',
        pet: 'Boni · Kucing',
        item: 'Paw Balm Pelembap Telapak',
        channel: 'bank_transfer',
        amount: 50000,
        time: '10:38',
        status: 'pending',
        virtualAccount: '8830 2211 7744',
    },
];

const MAX_TRANSACTIONS = 14;
const MAX_LOG_ENTRIES = 5;
const TICK_INTERVAL_MS = 9000;

const numberFormatter = new Intl.NumberFormat('id-ID');

function formatRupiah(value: number) {
    return `Rp ${numberFormatter.format(value)}`;
}

function pad(value: number) {
    return `${value}`.padStart(2, '0');
}

function formatClock(date: Date) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function isFailed(status: PaymentStatus) {
    return status === 'expire' || status === 'cancel';
}

function getStatusBadge(status: PaymentStatus) {
    switch (status) {
        case 'settlement':
            return {
                label: 'Settlement / Lunas Otomatis',
                className: 'border-emerald-300 bg-emerald-100 text-emerald-800',
                icon: CheckCircle2,
            };
        case 'pending':
            return {
                label: 'Menunggu Pembayaran',
                className: 'border-amber-200 bg-amber-50 text-amber-700',
                icon: Clock,
            };
        case 'expire':
            return {
                label: 'Kedaluwarsa',
                className: 'border-slate-200 bg-slate-100 text-slate-600',
                icon: Clock,
            };
        default:
            return {
                label: 'Gagal / Dibatalkan',
                className: 'border-red-200 bg-red-50 text-red-700',
                icon: CircleX,
            };
    }
}

/**
 * Satu siklus pemantauan Midtrans: transaksi `pending` terlama otomatis
 * berubah menjadi `settlement` (meniru notifikasi webhook `settlement`
 * Midtrans). Jika tidak ada yang menunggu, transaksi online baru masuk agar
 * dashboard tetap hidup.
 */
function advanceFeed(feed: Feed, now: Date): Feed {
    const pending = feed.transactions.find(
        (transaction) => transaction.status === 'pending',
    );

    if (pending) {
        return {
            transactions: feed.transactions.map((transaction) =>
                transaction.id === pending.id
                    ? {
                          ...transaction,
                          status: 'settlement' as const,
                          settledAt: formatClock(now).slice(0, 5),
                      }
                    : transaction,
            ),
            log: [
                {
                    id: `evt-${now.getTime()}`,
                    orderId: pending.id,
                    summary: `transaction_status=settlement · ${pending.channel}`,
                    time: formatClock(now),
                    amount: pending.amount,
                },
                ...feed.log,
            ].slice(0, MAX_LOG_ENTRIES),
            queueCursor: feed.queueCursor,
        };
    }

    const template =
        INCOMING_TRANSACTIONS[feed.queueCursor % INCOMING_TRANSACTIONS.length];
    // Nomor order dan ID Midtrans dinaikkan terus agar tetap unik meskipun
    // template antrean sudah berulang.
    const sequence = 8828 + feed.queueCursor;

    return {
        transactions: [
            {
                ...template,
                id: `K4-ONL-${sequence}`,
                midtransId: `${sequence.toString(16).padStart(8, '0')}-${(
                    feed.queueCursor + 1
                )
                    .toString(16)
                    .padStart(4, '0')}`,
                status: 'pending' as const,
                time: formatClock(now),
            },
            ...feed.transactions,
        ].slice(0, MAX_TRANSACTIONS),
        log: feed.log,
        queueCursor: feed.queueCursor + 1,
    };
}

export default function MidtransPaymentVerification() {
    const [feed, setFeed] = useState<Feed>({
        transactions: SEED_TRANSACTIONS,
        log: SEED_WEBHOOK_LOG,
        queueCursor: 0,
    });
    const [filter, setFilter] = useState<FilterId>('all');
    const [lastUpdated, setLastUpdated] = useState<string | null>(null);

    useEffect(() => {
        const tick = () => {
            const now = new Date();
            setFeed((current) => advanceFeed(current, now));
            setLastUpdated(formatClock(now));
        };

        setLastUpdated(formatClock(new Date()));
        const timer = window.setInterval(tick, TICK_INTERVAL_MS);

        return () => window.clearInterval(timer);
    }, []);

    const { transactions } = feed;

    const stats = useMemo(() => {
        const settled = transactions.filter(
            (transaction) => transaction.status === 'settlement',
        );
        const pending = transactions.filter(
            (transaction) => transaction.status === 'pending',
        );

        return {
            total: transactions.length,
            settledCount: settled.length,
            settledAmount: settled.reduce(
                (sum, transaction) => sum + transaction.amount,
                0,
            ),
            pendingCount: pending.length,
            pendingAmount: pending.reduce(
                (sum, transaction) => sum + transaction.amount,
                0,
            ),
        };
    }, [transactions]);

    const filterCounts = useMemo(
        () => ({
            all: transactions.length,
            settlement: transactions.filter(
                (transaction) => transaction.status === 'settlement',
            ).length,
            pending: transactions.filter(
                (transaction) => transaction.status === 'pending',
            ).length,
            failed: transactions.filter((transaction) =>
                isFailed(transaction.status),
            ).length,
        }),
        [transactions],
    );

    const visibleTransactions = useMemo(() => {
        if (filter === 'all') return transactions;
        if (filter === 'failed') {
            return transactions.filter((transaction) =>
                isFailed(transaction.status),
            );
        }

        return transactions.filter(
            (transaction) => transaction.status === filter,
        );
    }, [filter, transactions]);

    const summary = [
        {
            label: 'Transaksi Online',
            value: `${stats.total}`,
            hint: 'Dari k4petcare-client',
            icon: Activity,
            tone: 'bg-slate-100 text-slate-600',
        },
        {
            label: 'Settlement Otomatis',
            value: `${stats.settledCount}`,
            hint: 'Terverifikasi webhook',
            icon: CheckCircle2,
            tone: 'bg-emerald-50 text-emerald-600',
        },
        {
            label: 'Menunggu Pembayaran',
            value: `${stats.pendingCount}`,
            hint: `${formatRupiah(stats.pendingAmount)} belum lunas`,
            icon: Clock,
            tone: 'bg-amber-50 text-amber-600',
        },
        {
            label: 'Nominal Lunas',
            value: formatRupiah(stats.settledAmount),
            hint: 'Akumulasi settlement',
            icon: Wallet,
            tone: 'bg-sky-50 text-sky-600',
        },
    ];

    return (
        <EmployeeAppShell>
            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Pembayaran online
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Tinjau status transaksi dan simulasi notifikasi
                            webhook Midtrans. Data pada halaman ini berjalan
                            dalam mode demo.
                        </p>
                    </div>

                    <Badge
                        variant="outline"
                        className="w-fit gap-2 rounded-lg border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800"
                    >
                        <span
                            className="size-1.5 rounded-full bg-amber-500"
                            aria-hidden="true"
                        />
                        Simulasi
                        <span className="font-mono text-[10px] font-medium text-emerald-600 tabular-nums">
                            {lastUpdated ?? '--:--:--'}
                        </span>
                    </Badge>
                </header>

                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                    <ShieldCheck
                        className="mt-0.5 size-4 shrink-0 text-amber-700"
                        aria-hidden="true"
                    />
                    <p className="leading-6">
                        <span className="font-semibold">
                            Mode demo — tidak ada pembayaran yang diproses.
                        </span>{' '}
                        Perubahan status dan notifikasi pada halaman ini
                        disimulasikan di browser; webhook Midtrans belum
                        terhubung.
                    </p>
                </div>

                <section aria-label="Ringkasan pembayaran Midtrans">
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

                <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
                    <Card className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm">
                        <CardHeader className="gap-3 border-b border-slate-100">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <CardTitle className="text-base font-bold text-slate-900">
                                            Transaksi Online &amp; QRIS
                                        </CardTitle>
                                        <Badge
                                            variant="outline"
                                            className="rounded-full border-slate-200 bg-slate-50 px-2 text-[10px] font-semibold text-slate-600 tabular-nums"
                                        >
                                            {visibleTransactions.length} dari{' '}
                                            {transactions.length}
                                        </Badge>
                                    </div>
                                    <CardDescription className="mt-1 text-xs leading-5">
                                        Contoh transaksi untuk pratinjau alur
                                        pembayaran.
                                    </CardDescription>
                                </div>
                            </div>

                            <div
                                role="group"
                                aria-label="Filter status transaksi"
                                className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0"
                            >
                                {FILTERS.map((item) => {
                                    const active = filter === item.id;

                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setFilter(item.id)}
                                            className={cn(
                                                'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                                                active
                                                    ? 'border-transparent bg-[#10B981] text-white shadow-sm shadow-emerald-500/25'
                                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                                            )}
                                        >
                                            {item.label}
                                            <span
                                                className={cn(
                                                    'rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                                                    active
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-slate-100 text-slate-500',
                                                )}
                                            >
                                                {filterCounts[item.id]}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </CardHeader>

                        <CardContent className="px-0">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[860px] border-collapse text-left">
                                    <caption className="sr-only">
                                        Daftar transaksi online dan QRIS
                                        Midtrans beserta status status
                                        pembayaran dalam mode demo.
                                    </caption>
                                    <thead>
                                        <tr className="border-b border-slate-100 bg-slate-50/80">
                                            {[
                                                'Order ID',
                                                'Pelanggan',
                                                'Channel',
                                                'Waktu',
                                                'Nominal',
                                                'Status Pembayaran',
                                            ].map((heading, index) => (
                                                <th
                                                    key={heading}
                                                    scope="col"
                                                    className={cn(
                                                        'px-4 py-2.5 text-[10px] font-semibold tracking-wider whitespace-nowrap text-slate-500 uppercase sm:px-5',
                                                        index === 4 &&
                                                            'text-right',
                                                    )}
                                                >
                                                    {heading}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {visibleTransactions.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="px-6 py-12 text-center"
                                                >
                                                    <p className="text-sm font-semibold text-slate-900">
                                                        Tidak ada transaksi pada
                                                        filter ini
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        Pilih filter lain atau
                                                        tunggu notifikasi
                                                        berikutnya dari
                                                        Midtrans.
                                                    </p>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            setFilter('all')
                                                        }
                                                        className="mt-3 h-8 rounded-lg border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                                    >
                                                        Tampilkan semua
                                                    </Button>
                                                </td>
                                            </tr>
                                        ) : (
                                            visibleTransactions.map(
                                                (transaction) => {
                                                    const channel =
                                                        CHANNEL_META[
                                                            transaction.channel
                                                        ];
                                                    const ChannelIcon =
                                                        channel.icon;
                                                    const status =
                                                        getStatusBadge(
                                                            transaction.status,
                                                        );
                                                    const StatusIcon =
                                                        status.icon;
                                                    const settled =
                                                        transaction.status ===
                                                        'settlement';

                                                    return (
                                                        <tr
                                                            key={transaction.id}
                                                            className={cn(
                                                                'text-sm transition-colors',
                                                                settled
                                                                    ? 'bg-emerald-50/50'
                                                                    : 'hover:bg-slate-50/70',
                                                            )}
                                                        >
                                                            <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                                <span className="block font-mono text-[11px] font-semibold text-slate-800">
                                                                    {
                                                                        transaction.id
                                                                    }
                                                                </span>
                                                                <span className="block font-mono text-[10px] text-slate-400">
                                                                    {
                                                                        transaction.midtransId
                                                                    }
                                                                </span>
                                                            </td>

                                                            <td className="px-4 py-3 sm:px-5">
                                                                <span className="block text-[13px] font-semibold text-slate-900">
                                                                    {
                                                                        transaction.customer
                                                                    }
                                                                </span>
                                                                <span className="block text-[11px] text-slate-500">
                                                                    {
                                                                        transaction.pet
                                                                    }{' '}
                                                                    ·{' '}
                                                                    {
                                                                        transaction.item
                                                                    }
                                                                </span>
                                                            </td>

                                                            <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                                <span
                                                                    className={cn(
                                                                        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                                                                        channel.badge,
                                                                    )}
                                                                >
                                                                    <ChannelIcon
                                                                        className="size-3"
                                                                        aria-hidden="true"
                                                                    />
                                                                    {
                                                                        channel.label
                                                                    }
                                                                </span>
                                                                {transaction.virtualAccount ? (
                                                                    <span className="mt-1 block font-mono text-[10px] text-slate-400">
                                                                        VA{' '}
                                                                        {
                                                                            transaction.virtualAccount
                                                                        }
                                                                    </span>
                                                                ) : null}
                                                            </td>

                                                            <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                                <span className="block text-[12px] font-semibold text-slate-700 tabular-nums">
                                                                    {
                                                                        transaction.time
                                                                    }
                                                                </span>
                                                                <span className="block text-[10px] text-slate-400">
                                                                    {transaction.settledAt
                                                                        ? `Lunas ${transaction.settledAt}`
                                                                        : transaction.status ===
                                                                            'pending'
                                                                          ? 'Menunggu'
                                                                          : 'Tidak dilanjutkan'}
                                                                </span>
                                                            </td>

                                                            <td className="px-4 py-3 text-right whitespace-nowrap sm:px-5">
                                                                <span className="text-[13px] font-bold text-slate-950 tabular-nums">
                                                                    {formatRupiah(
                                                                        transaction.amount,
                                                                    )}
                                                                </span>
                                                            </td>

                                                            <td className="px-4 py-3 sm:px-5">
                                                                <span
                                                                    className={cn(
                                                                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold',
                                                                        status.className,
                                                                    )}
                                                                >
                                                                    <StatusIcon
                                                                        className="size-3"
                                                                        aria-hidden="true"
                                                                    />
                                                                    {
                                                                        status.label
                                                                    }
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                },
                                            )
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex flex-col gap-1 border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                                <p>
                                    Simulasi diperbarui setiap{' '}
                                    {TICK_INTERVAL_MS / 1000} detik · terakhir{' '}
                                    <span className="font-mono font-semibold text-slate-700">
                                        {lastUpdated ?? '--:--:--'}
                                    </span>
                                </p>
                                <p className="text-slate-400">
                                    Sumber: simulator lokal
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm">
                        <CardHeader className="gap-1 border-b border-slate-100">
                            <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
                                <Webhook
                                    className="size-4 text-emerald-600"
                                    aria-hidden="true"
                                />
                                Log Webhook
                            </CardTitle>
                            <CardDescription className="text-[11px] leading-4">
                                Contoh notifikasi webhook untuk mode demo.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="p-2">
                            {feed.log.length === 0 ? (
                                <p className="px-2 py-6 text-center text-xs text-slate-500">
                                    Belum ada notifikasi masuk.
                                </p>
                            ) : (
                                <ul className="space-y-1">
                                    {feed.log.map((event) => (
                                        <li
                                            key={event.id}
                                            className="flex gap-2 rounded-lg p-2 transition-colors hover:bg-slate-50"
                                        >
                                            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                                                <ArrowDownLeft
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block font-mono text-[11px] font-semibold text-slate-800">
                                                    {event.orderId}
                                                </span>
                                                <span className="block text-[10px] leading-4 text-slate-500">
                                                    {event.summary}
                                                </span>
                                                <span className="mt-0.5 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                                                    <span className="font-mono tabular-nums">
                                                        {event.time}
                                                    </span>
                                                    <span className="font-semibold text-emerald-700 tabular-nums">
                                                        {formatRupiah(
                                                            event.amount,
                                                        )}
                                                    </span>
                                                </span>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <p className="text-[11px] leading-5 text-slate-400">
                    Mode demo: transaksi dan notifikasi disimulasikan di
                    browser. Pada implementasi nyata, endpoint webhook Midtrans
                    memvalidasi
                    <span className="font-mono"> signature_key</span> lalu
                    menyiarkan pembaruan status ke dashboard melalui WebSocket /
                    Server-Sent Events.
                </p>
            </div>
        </EmployeeAppShell>
    );
}
