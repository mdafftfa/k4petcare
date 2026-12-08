import {
    Banknote,
    CalendarCheck2,
    Package,
    Scissors,
    Stethoscope,
    TrendingUp,
    type LucideIcon,
} from 'lucide-react';

import { Badge } from '@/admin-ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../components/EmployeeAppShell';

type MetricAccent = 'emerald' | 'sky' | 'amber' | 'violet';

type SuperAdminMetric = {
    label: string;
    value: string;
    note: string;
    icon: LucideIcon;
    accent: MetricAccent;
    trend?: { label: string };
};

type ReservationPoint = {
    day: string;
    current: number;
    previous: number;
};

type TopProduct = {
    name: string;
    category: string;
    sold: number;
    revenue: number;
};

const ACCENT_CLASSES: Record<MetricAccent, string> = {
    emerald: 'bg-emerald-50 text-emerald-600',
    sky: 'bg-sky-50 text-sky-600',
    amber: 'bg-amber-50 text-amber-600',
    violet: 'bg-violet-50 text-violet-600',
};

const numberFormatter = new Intl.NumberFormat('id-ID');

function formatRupiah(value: number) {
    return `Rp ${numberFormatter.format(value)}`;
}

const WEEKLY_RESERVATIONS: ReservationPoint[] = [
    { day: 'Sen', current: 12, previous: 9 },
    { day: 'Sel', current: 16, previous: 11 },
    { day: 'Rab', current: 15, previous: 13 },
    { day: 'Kam', current: 22, previous: 15 },
    { day: 'Jum', current: 19, previous: 17 },
    { day: 'Sab', current: 27, previous: 18 },
    { day: 'Min', current: 24, previous: 16 },
];

const TOP_PRODUCTS: TopProduct[] = [
    {
        name: 'Royal Canin Adult 2 kg',
        category: 'Makanan Kucing',
        sold: 48,
        revenue: 2160000,
    },
    {
        name: 'Whiskas Tuna 1,1 kg',
        category: 'Makanan Kucing',
        sold: 41,
        revenue: 1435000,
    },
    {
        name: 'Pedigree Beef 1,5 kg',
        category: 'Makanan Anjing',
        sold: 36,
        revenue: 1260000,
    },
    {
        name: 'Pasir Kucing Bentonit 10 L',
        category: 'Aksesoris',
        sold: 33,
        revenue: 495000,
    },
    {
        name: 'Shampoo Kutu Anjing 250 ml',
        category: 'Perawatan',
        sold: 27,
        revenue: 405000,
    },
];

const METRICS: SuperAdminMetric[] = [
    {
        label: 'Total Pendapatan Hari Ini',
        value: formatRupiah(8450000),
        note: '42 transaksi lunas',
        icon: Banknote,
        accent: 'emerald',
        trend: { label: '+12,4% vs kemarin' },
    },
    {
        label: 'Total Reservasi Pelanggan Aktif',
        value: '24',
        note: 'Grooming, klinik, dan hotel hewan',
        icon: CalendarCheck2,
        accent: 'sky',
    },
    {
        label: 'Pasien Klinik Aktif',
        value: '18',
        note: '6 menunggu pemeriksaan · 2 rawat inap',
        icon: Stethoscope,
        accent: 'amber',
    },
    {
        label: 'Antrean Grooming Hari Ini',
        value: '9',
        note: '3 sedang dikerjakan · 6 menunggu',
        icon: Scissors,
        accent: 'violet',
    },
];

const currentWeekTotal = WEEKLY_RESERVATIONS.reduce(
    (total, point) => total + point.current,
    0,
);
const previousWeekTotal = WEEKLY_RESERVATIONS.reduce(
    (total, point) => total + point.previous,
    0,
);
const weekGrowth = (
    ((currentWeekTotal - previousWeekTotal) / previousWeekTotal) *
    100
).toFixed(1);
const averagePerDay = Math.round(currentWeekTotal / WEEKLY_RESERVATIONS.length);
const peakDay = WEEKLY_RESERVATIONS.reduce((peak, point) =>
    point.current > peak.current ? point : peak,
);
const totalUnitsSold = TOP_PRODUCTS.reduce(
    (total, product) => total + product.sold,
    0,
);
const bestSellerUnits = Math.max(
    ...TOP_PRODUCTS.map((product) => product.sold),
);

function MetricCard({ metric }: { metric: SuperAdminMetric }) {
    const Icon = metric.icon;

    return (
        <Card className="h-full gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm">
            <CardContent>
                <div className="flex items-start justify-between gap-3">
                    <p className="text-sm leading-snug font-medium text-slate-600">
                        {metric.label}
                    </p>
                    <span
                        className={cn(
                            'flex size-11 shrink-0 items-center justify-center rounded-2xl',
                            ACCENT_CLASSES[metric.accent],
                        )}
                    >
                        <Icon className="size-5" aria-hidden="true" />
                    </span>
                </div>

                <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950">
                    {metric.value}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs">
                    {metric.trend ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <TrendingUp
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            {metric.trend.label}
                        </span>
                    ) : null}

                    <span className="text-slate-500">{metric.note}</span>
                </div>
            </CardContent>
        </Card>
    );
}

function WeeklyReservationChart({ data }: { data: ReservationPoint[] }) {
    const width = 720;
    const height = 260;
    const padding = { top: 16, right: 20, bottom: 34, left: 44 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = height - padding.top - padding.bottom;
    const maxValue = 30;
    const stepX = plotWidth / (data.length - 1);

    const x = (index: number) => padding.left + index * stepX;
    const y = (value: number) =>
        padding.top + plotHeight - (value / maxValue) * plotHeight;
    const baseline = padding.top + plotHeight;

    const linePath = (key: 'current' | 'previous') =>
        data
            .map(
                (point, index) =>
                    `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)},${y(point[key]).toFixed(1)}`,
            )
            .join(' ');

    const areaPath = `${linePath('current')} L${x(data.length - 1).toFixed(1)},${baseline} L${x(0).toFixed(1)},${baseline} Z`;

    return (
        <div className="overflow-x-auto">
            <div className="min-w-[520px]">
                <svg
                    role="img"
                    aria-label={`Grafik tren reservasi mingguan: ${data
                        .map(
                            (point) =>
                                `${point.day} ${point.current} reservasi`,
                        )
                        .join(', ')}.`}
                    viewBox={`0 0 ${width} ${height}`}
                    className="h-auto w-full"
                >
                    <defs>
                        <linearGradient
                            id="reservation-area"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor="#10B981"
                                stopOpacity="0.24"
                            />
                            <stop
                                offset="100%"
                                stopColor="#10B981"
                                stopOpacity="0"
                            />
                        </linearGradient>
                    </defs>

                    {[0, 10, 20, 30].map((tick) => (
                        <g key={tick}>
                            <line
                                x1={padding.left}
                                x2={width - padding.right}
                                y1={y(tick)}
                                y2={y(tick)}
                                stroke="#E2E8F0"
                                strokeWidth="1"
                                strokeDasharray={tick === 0 ? undefined : '4 6'}
                            />
                            <text
                                x={padding.left - 12}
                                y={y(tick) + 4}
                                textAnchor="end"
                                fontSize="11"
                                fill="#94A3B8"
                            >
                                {tick}
                            </text>
                        </g>
                    ))}

                    <path d={areaPath} fill="url(#reservation-area)" />

                    <path
                        d={linePath('previous')}
                        fill="none"
                        stroke="#CBD5E1"
                        strokeWidth="2"
                        strokeDasharray="6 6"
                        strokeLinecap="round"
                    />

                    <path
                        d={linePath('current')}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {data.map((point, index) => (
                        <g key={point.day}>
                            <circle
                                cx={x(index)}
                                cy={y(point.current)}
                                r="4.5"
                                fill="#FFFFFF"
                                stroke="#10B981"
                                strokeWidth="2.5"
                            >
                                <title>{`${point.day}: ${point.current} reservasi`}</title>
                            </circle>
                            <text
                                x={x(index)}
                                y={height - 12}
                                textAnchor="middle"
                                fontSize="11"
                                fill="#64748B"
                            >
                                {point.day}
                            </text>
                        </g>
                    ))}
                </svg>
            </div>
        </div>
    );
}

function TopProductsWidget() {
    return (
        <Card className="h-full rounded-xl border border-slate-200/70 bg-white shadow-sm">
            <CardHeader className="border-b border-slate-100">
                <CardTitle className="text-base font-bold text-slate-900">
                    5 Produk Petshop Paling Laris
                </CardTitle>
                <CardDescription>
                    Berdasarkan unit terjual dalam 7 hari terakhir.
                </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col gap-2.5">
                <ul className="space-y-2">
                    {TOP_PRODUCTS.map((product, index) => {
                        const share = Math.round(
                            (product.sold / bestSellerUnits) * 100,
                        );

                        return (
                            <li key={product.name}>
                                <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5 transition-colors hover:border-emerald-200 hover:bg-emerald-50/30">
                                    <span
                                        className={cn(
                                            'flex size-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold',
                                            index < 3
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'bg-slate-100 text-slate-500',
                                        )}
                                    >
                                        {index + 1}
                                    </span>

                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
                                        <Package
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </span>

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-slate-900">
                                            {product.name}
                                        </p>
                                        <p className="truncate text-[11px] text-slate-500">
                                            {product.category} · {product.sold}{' '}
                                            terjual
                                        </p>
                                        <div
                                            className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                                            role="presentation"
                                        >
                                            <div
                                                className="h-full rounded-full bg-emerald-500"
                                                style={{ width: `${share}%` }}
                                            />
                                        </div>
                                    </div>

                                    <span className="shrink-0 text-xs font-semibold text-slate-700 tabular-nums">
                                        {formatRupiah(product.revenue)}
                                    </span>
                                </div>
                            </li>
                        );
                    })}
                </ul>

                <p className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>Total unit terjual minggu ini</span>
                    <span className="font-semibold text-slate-900">
                        {numberFormatter.format(totalUnitsSold)} unit
                    </span>
                </p>
            </CardContent>
        </Card>
    );
}

export default function SuperAdminDashboard() {
    return (
        <EmployeeAppShell>
            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Ringkasan operasional
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Pantau ringkasan aktivitas klinik, grooming, dan
                            kasir.
                        </p>
                    </div>

                    <Badge
                        variant="outline"
                        className="w-fit gap-1.5 rounded-lg border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                    >
                        Data contoh
                    </Badge>
                </header>

                <section aria-label="Ringkasan metrik operasional">
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {METRICS.map((metric) => (
                            <MetricCard key={metric.label} metric={metric} />
                        ))}
                    </div>
                </section>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1.75fr)_minmax(320px,1fr)]">
                    <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                        <CardHeader className="border-b border-slate-100">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <CardTitle className="text-base font-bold text-slate-900">
                                        Tren Reservasi Mingguan
                                    </CardTitle>
                                    <CardDescription>
                                        Perbandingan reservasi pelanggan 7 hari
                                        terakhir.
                                    </CardDescription>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="size-2 rounded-full bg-emerald-500" />
                                        Minggu ini
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-0 w-4 border-t border-dashed border-slate-400" />
                                        Minggu lalu
                                    </span>
                                </div>
                            </div>

                            <div className="mt-4 grid grid-cols-3 divide-x divide-slate-100 rounded-xl bg-slate-50 py-3">
                                <div className="min-w-0 px-3">
                                    <p className="text-[10px] font-medium tracking-wide text-slate-500 uppercase">
                                        Total minggu ini
                                    </p>
                                    <p className="mt-0.5 truncate text-lg font-extrabold text-slate-950">
                                        {currentWeekTotal}
                                    </p>
                                    <p className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                                        <TrendingUp
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                        +{weekGrowth}% vs minggu lalu
                                    </p>
                                </div>
                                <div className="min-w-0 px-3">
                                    <p className="text-[10px] font-medium tracking-wide text-slate-500 uppercase">
                                        Rata-rata / hari
                                    </p>
                                    <p className="mt-0.5 truncate text-lg font-extrabold text-slate-950">
                                        {averagePerDay}
                                    </p>
                                    <p className="text-[10px] text-slate-500">
                                        reservasi
                                    </p>
                                </div>
                                <div className="min-w-0 px-3">
                                    <p className="text-[10px] font-medium tracking-wide text-slate-500 uppercase">
                                        Hari tersibuk
                                    </p>
                                    <p className="mt-0.5 truncate text-lg font-extrabold text-slate-950">
                                        {peakDay.day}
                                    </p>
                                    <p className="text-[10px] text-slate-500">
                                        {peakDay.current} reservasi
                                    </p>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent>
                            <WeeklyReservationChart
                                data={WEEKLY_RESERVATIONS}
                            />
                        </CardContent>
                    </Card>

                    <TopProductsWidget />
                </div>

                <div
                    role="note"
                    className="mt-4 flex flex-col gap-1 border-t border-slate-200/70 pt-4 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between"
                >
                    <p>
                        Angka pada dashboard ini merupakan data contoh dan belum
                        terhubung ke sumber transaksi.
                    </p>
                    <p>Sumber: POS Kasir &amp; Portal Pelanggan</p>
                </div>
            </div>
        </EmployeeAppShell>
    );
}
