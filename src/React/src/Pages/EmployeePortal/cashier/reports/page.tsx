import {
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    Download,
    FileSpreadsheet,
    FileText,
    Scissors,
    ShoppingBag,
    Stethoscope,
    TrendingUp,
    Wallet,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Badge } from '@/admin-ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/admin-ui/dropdown-menu';
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../../components/EmployeeAppShell';

type RevenueCategory = 'products' | 'clinic' | 'grooming';

type MonthRow = {
    month: string;
    label: string;
    products: number;
    clinic: number;
    grooming: number;
};

type Feedback = { tone: 'success' | 'info'; message: string };

const REPORT_PRINT_ID = 'financial-report-print-area';

/**
 * Saat mencetak / menyimpan PDF, hanya area laporan yang terlihat dan warna
 * grafik tetap tercetak.
 */
const PRINT_STYLES = `
@media print {
  body * { visibility: hidden; }
  #${REPORT_PRINT_ID}, #${REPORT_PRINT_ID} * { visibility: visible; }
  #${REPORT_PRINT_ID} {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    padding: 0;
    background: #fff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
}
`;

const CATEGORY_META: Record<
    RevenueCategory,
    {
        label: string;
        description: string;
        icon: LucideIcon;
        barColor: string;
        dot: string;
        tile: string;
    }
> = {
    products: {
        label: 'Penjualan Produk Petshop',
        description: 'Makanan, obat, aksesori',
        icon: ShoppingBag,
        barColor: 'bg-emerald-500',
        dot: 'bg-emerald-500',
        tile: 'bg-emerald-50 text-emerald-600',
    },
    clinic: {
        label: 'Layanan Klinik',
        description: 'Konsultasi, vaksinasi, pet hotel',
        icon: Stethoscope,
        barColor: 'bg-sky-500',
        dot: 'bg-sky-500',
        tile: 'bg-sky-50 text-sky-600',
    },
    grooming: {
        label: 'Layanan Grooming',
        description: 'Mandi, potong bulu, sisir',
        icon: Scissors,
        barColor: 'bg-violet-400',
        dot: 'bg-violet-400',
        tile: 'bg-violet-50 text-violet-600',
    },
};

const CATEGORY_ORDER: RevenueCategory[] = ['products', 'clinic', 'grooming'];

/**
 * Data demo pendapatan Januari–Oktober 2026. November & Desember nol karena
 * periode belum berjalan.
 *
 * TODO(integration): ganti dengan `GET /api/reports/financial?year=2026`.
 */
const MONTHLY: MonthRow[] = [
    {
        month: '2026-01',
        label: 'Jan',
        products: 12500000,
        clinic: 18000000,
        grooming: 9500000,
    },
    {
        month: '2026-02',
        label: 'Feb',
        products: 11200000,
        clinic: 16500000,
        grooming: 8800000,
    },
    {
        month: '2026-03',
        label: 'Mar',
        products: 14800000,
        clinic: 21000000,
        grooming: 10200000,
    },
    {
        month: '2026-04',
        label: 'Apr',
        products: 13600000,
        clinic: 19500000,
        grooming: 11400000,
    },
    {
        month: '2026-05',
        label: 'Mei',
        products: 15900000,
        clinic: 23400000,
        grooming: 12800000,
    },
    {
        month: '2026-06',
        label: 'Jun',
        products: 17200000,
        clinic: 24800000,
        grooming: 13500000,
    },
    {
        month: '2026-07',
        label: 'Jul',
        products: 16400000,
        clinic: 22600000,
        grooming: 12100000,
    },
    {
        month: '2026-08',
        label: 'Agu',
        products: 18900000,
        clinic: 26200000,
        grooming: 14700000,
    },
    {
        month: '2026-09',
        label: 'Sep',
        products: 19600000,
        clinic: 27500000,
        grooming: 15300000,
    },
    {
        month: '2026-10',
        label: 'Okt',
        products: 21300000,
        clinic: 29800000,
        grooming: 16900000,
    },
    { month: '2026-11', label: 'Nov', products: 0, clinic: 0, grooming: 0 },
    { month: '2026-12', label: 'Des', products: 0, clinic: 0, grooming: 0 },
];

const PERIOD_LABEL = 'Januari – Oktober 2026';
const YEAR = '2026';
const GROWTH_REFERENCE = 'September 2026';

const numberFormatter = new Intl.NumberFormat('id-ID');
const percentFormatter = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
});

function formatRupiah(value: number) {
    return `Rp ${numberFormatter.format(Math.round(value))}`;
}

function formatPercent(value: number) {
    return `${percentFormatter.format(value)}%`;
}

function getMonthTotal(row: MonthRow) {
    return row.products + row.clinic + row.grooming;
}

export default function FinancialReportDashboard() {
    const [feedback, setFeedback] = useState<Feedback | null>(null);

    useEffect(() => {
        if (!feedback) return;

        const timer = window.setTimeout(() => setFeedback(null), 6000);
        return () => window.clearTimeout(timer);
    }, [feedback]);

    const report = useMemo(() => {
        const totals: Record<RevenueCategory, number> = {
            products: 0,
            clinic: 0,
            grooming: 0,
        };

        for (const row of MONTHLY) {
            totals.products += row.products;
            totals.clinic += row.clinic;
            totals.grooming += row.grooming;
        }

        const yearTotal = totals.products + totals.clinic + totals.grooming;
        const activeMonths = MONTHLY.filter((row) => getMonthTotal(row) > 0);
        const maxTotal = Math.max(...MONTHLY.map(getMonthTotal));
        const latest = activeMonths[activeMonths.length - 1] ?? null;
        const previous = activeMonths[activeMonths.length - 2] ?? null;

        const growth =
            latest && previous && getMonthTotal(previous) > 0
                ? ((getMonthTotal(latest) - getMonthTotal(previous)) /
                      getMonthTotal(previous)) *
                  100
                : null;

        const breakdown = CATEGORY_ORDER.map((key) => ({
            key,
            ...CATEGORY_META[key],
            amount: totals[key],
            share: yearTotal > 0 ? (totals[key] / yearTotal) * 100 : 0,
        }));

        return {
            totals,
            yearTotal,
            activeMonths: activeMonths.length,
            maxTotal,
            latest,
            growth,
            breakdown,
        };
    }, []);

    const cards = [
        {
            label: 'Total Pendapatan',
            value: formatRupiah(report.yearTotal),
            hint:
                report.growth === null
                    ? `Periode ${PERIOD_LABEL}`
                    : `${report.growth >= 0 ? '+' : '−'}${formatPercent(
                          Math.abs(report.growth),
                      )} vs ${GROWTH_REFERENCE}`,
            icon: Wallet,
            tone: 'bg-emerald-50 text-emerald-600',
        },
        ...report.breakdown.map((item) => ({
            label: item.label,
            value: formatRupiah(item.amount),
            hint: `${formatPercent(item.share)} dari total pendapatan`,
            icon: item.icon,
            tone: item.tile,
        })),
    ];

    const buildCsv = () => {
        const header = [
            'Bulan',
            'Produk Petshop (Rp)',
            'Layanan Klinik (Rp)',
            'Layanan Grooming (Rp)',
            'Total (Rp)',
        ];
        const rows = MONTHLY.map((row) => [
            row.label,
            row.products,
            row.clinic,
            row.grooming,
            getMonthTotal(row),
        ]);
        const footer = [
            'TOTAL',
            report.totals.products,
            report.totals.clinic,
            report.totals.grooming,
            report.yearTotal,
        ];

        return [header, ...rows, footer]
            .map((row) => row.join(','))
            .join('\r\n');
    };

    const handleExportExcel = () => {
        const blob = new Blob([`\uFEFF${buildCsv()}`], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = `laporan-keuangan-k4petcare-${YEAR}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);

        setFeedback({
            tone: 'success',
            message: `Laporan ${PERIOD_LABEL} diekspor ke Excel (.csv): laporan-keuangan-k4petcare-${YEAR}.csv.`,
        });
    };

    const handleExportPdf = () => {
        setFeedback({
            tone: 'info',
            message:
                'Dialog cetak dibuka. Pilih "Save as PDF" untuk menyimpan laporan keuangan.',
        });
        window.print();
    };

    return (
        <EmployeeAppShell>
            <style>{PRINT_STYLES}</style>

            <div className="space-y-6">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Laporan Keuangan Kasir
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Ringkasan pendapatan K4PetCare untuk periode{' '}
                            {PERIOD_LABEL}, dipecah per produk petshop, layanan
                            klinik, dan layanan grooming.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 print:hidden">
                        <Badge
                            variant="outline"
                            className="rounded-lg border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                        >
                            <CalendarDays aria-hidden="true" />
                            {PERIOD_LABEL}
                        </Badge>

                        <DropdownMenu>
                            <DropdownMenuTrigger
                                aria-label="Ekspor laporan keuangan Excel atau PDF"
                                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#10B981] px-3.5 text-sm font-semibold text-white shadow-sm shadow-emerald-500/30 transition-colors hover:bg-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none aria-expanded:bg-emerald-600"
                            >
                                <Download
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Ekspor Laporan (Excel/PDF)
                                <ChevronDown
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end" className="w-60">
                                <DropdownMenuItem onClick={handleExportExcel}>
                                    <FileSpreadsheet aria-hidden="true" />
                                    Ekspor Excel (.csv)
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem onClick={handleExportPdf}>
                                    <FileText aria-hidden="true" />
                                    Ekspor PDF (cetak)
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {feedback ? (
                    <div
                        role="status"
                        className={cn(
                            'flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm print:hidden',
                            feedback.tone === 'success'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-sky-200 bg-sky-50 text-sky-900',
                        )}
                    >
                        {feedback.tone === 'success' ? (
                            <CheckCircle2
                                className="mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                            />
                        ) : (
                            <FileText
                                className="mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                            />
                        )}
                        <p>{feedback.message}</p>
                    </div>
                ) : null}

                <div id={REPORT_PRINT_ID} className="space-y-6">
                    <div className="hidden print:block">
                        <p className="text-lg font-extrabold text-slate-950">
                            K4PetCare · Laporan Keuangan Kasir
                        </p>
                        <p className="text-xs text-slate-600">
                            Periode {PERIOD_LABEL} · Total pendapatan{' '}
                            {formatRupiah(report.yearTotal)}
                        </p>
                    </div>

                    <section aria-label="Ringkasan pendapatan">
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {cards.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <Card
                                        key={item.label}
                                        className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm print:border-slate-300 print:shadow-none"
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

                    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
                        <Card className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm print:border-slate-300 print:shadow-none">
                            <CardHeader className="gap-2 border-b border-slate-100">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
                                            <TrendingUp
                                                className="size-4 text-emerald-600"
                                                aria-hidden="true"
                                            />
                                            Pendapatan Bulanan
                                        </CardTitle>
                                        <CardDescription className="mt-1 text-xs leading-5">
                                            Total pendapatan per bulan, ditumpuk
                                            menurut kategori.
                                        </CardDescription>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                            Bulan tertinggi
                                        </p>
                                        <p className="text-sm font-bold text-slate-900 tabular-nums">
                                            {report.latest
                                                ? `${report.latest.label} · ${formatRupiah(
                                                      getMonthTotal(
                                                          report.latest,
                                                      ),
                                                  )}`
                                                : '—'}
                                        </p>
                                    </div>
                                </div>

                                <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium text-slate-500">
                                    {CATEGORY_ORDER.map((key) => (
                                        <li
                                            key={key}
                                            className="flex items-center gap-1.5"
                                        >
                                            <span
                                                className={cn(
                                                    'size-2 rounded-full',
                                                    CATEGORY_META[key].dot,
                                                )}
                                                aria-hidden="true"
                                            />
                                            {CATEGORY_META[key].label}
                                        </li>
                                    ))}
                                    <li className="ml-auto text-[10px] text-slate-400">
                                        Maks {formatRupiah(report.maxTotal)}
                                    </li>
                                </ul>
                            </CardHeader>

                            <CardContent className="p-4">
                                <div className="flex h-56 items-end gap-1.5 sm:gap-2">
                                    {MONTHLY.map((row) => {
                                        const total = getMonthTotal(row);
                                        const hasData = total > 0;
                                        const height = (value: number) =>
                                            report.maxTotal > 0
                                                ? `${(value / report.maxTotal) * 100}%`
                                                : '0%';

                                        return (
                                            <div
                                                key={row.month}
                                                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                                            >
                                                <div
                                                    title={
                                                        hasData
                                                            ? `${row.label} ${YEAR} · Total ${formatRupiah(total)} — Produk ${formatRupiah(row.products)}, Klinik ${formatRupiah(row.clinic)}, Grooming ${formatRupiah(row.grooming)}`
                                                            : `${row.label} ${YEAR} · belum ada data`
                                                    }
                                                    className="flex w-full max-w-9 flex-1 flex-col justify-end overflow-hidden rounded-md"
                                                >
                                                    {hasData ? (
                                                        <>
                                                            <div
                                                                style={{
                                                                    height: height(
                                                                        row.grooming,
                                                                    ),
                                                                }}
                                                                className="w-full rounded-t-md bg-violet-400"
                                                            />
                                                            <div
                                                                style={{
                                                                    height: height(
                                                                        row.clinic,
                                                                    ),
                                                                }}
                                                                className="w-full bg-sky-500"
                                                            />
                                                            <div
                                                                style={{
                                                                    height: height(
                                                                        row.products,
                                                                    ),
                                                                }}
                                                                className="w-full rounded-b-md bg-emerald-500"
                                                            />
                                                        </>
                                                    ) : (
                                                        <div className="h-1.5 w-full rounded bg-slate-200" />
                                                    )}
                                                </div>

                                                <span
                                                    className={cn(
                                                        'text-[10px] font-semibold',
                                                        hasData
                                                            ? 'text-slate-600'
                                                            : 'text-slate-300',
                                                    )}
                                                >
                                                    {row.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[10px] text-slate-400">
                                    <span>
                                        {report.activeMonths} bulan berjalan
                                        dari 12 bulan · pendapatan naik{' '}
                                        {report.growth === null
                                            ? '—'
                                            : formatPercent(
                                                  Math.abs(report.growth),
                                              )}
                                    </span>
                                    <span className="font-mono">{YEAR}</span>
                                </div>

                                <table className="sr-only">
                                    <caption>
                                        Pendapatan bulanan K4PetCare tahun{' '}
                                        {YEAR} per kategori
                                    </caption>
                                    <thead>
                                        <tr>
                                            <th scope="col">Bulan</th>
                                            <th scope="col">Produk Petshop</th>
                                            <th scope="col">Layanan Klinik</th>
                                            <th scope="col">
                                                Layanan Grooming
                                            </th>
                                            <th scope="col">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {MONTHLY.map((row) => (
                                            <tr key={row.month}>
                                                <th scope="row">{row.label}</th>
                                                <td>
                                                    {formatRupiah(row.products)}
                                                </td>
                                                <td>
                                                    {formatRupiah(row.clinic)}
                                                </td>
                                                <td>
                                                    {formatRupiah(row.grooming)}
                                                </td>
                                                <td>
                                                    {formatRupiah(
                                                        getMonthTotal(row),
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm print:border-slate-300 print:shadow-none">
                            <CardHeader className="gap-1 border-b border-slate-100">
                                <CardTitle className="text-base font-bold text-slate-900">
                                    Breakdown Pendapatan
                                </CardTitle>
                                <CardDescription className="text-xs leading-5">
                                    Kontribusi tiap kategori pada periode{' '}
                                    {PERIOD_LABEL}.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-4 p-4">
                                {report.breakdown.map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <div key={item.key}>
                                            <div className="flex items-start justify-between gap-2">
                                                <span className="flex min-w-0 items-center gap-2">
                                                    <span
                                                        className={cn(
                                                            'flex size-8 shrink-0 items-center justify-center rounded-xl',
                                                            item.tile,
                                                        )}
                                                    >
                                                        <Icon
                                                            className="size-4"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <span className="min-w-0">
                                                        <span className="block truncate text-sm font-semibold text-slate-900">
                                                            {item.label}
                                                        </span>
                                                        <span className="block text-[10px] text-slate-500">
                                                            {item.description}
                                                        </span>
                                                    </span>
                                                </span>

                                                <span className="shrink-0 text-right">
                                                    <span className="block text-sm font-bold text-slate-950 tabular-nums">
                                                        {formatRupiah(
                                                            item.amount,
                                                        )}
                                                    </span>
                                                    <span className="block text-[10px] font-semibold text-slate-500 tabular-nums">
                                                        {formatPercent(
                                                            item.share,
                                                        )}
                                                    </span>
                                                </span>
                                            </div>

                                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className={cn(
                                                        'h-full rounded-full',
                                                        item.barColor,
                                                    )}
                                                    style={{
                                                        width: `${item.share}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}

                                <div className="flex items-center justify-between gap-2 border-t border-dashed border-slate-200 pt-2.5">
                                    <span className="text-xs font-semibold text-slate-600">
                                        Total pendapatan
                                    </span>
                                    <span className="text-sm font-extrabold text-slate-950 tabular-nums">
                                        {formatRupiah(report.yearTotal)}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <p className="text-[11px] leading-5 text-slate-400 print:hidden">
                    Data demo periode {PERIOD_LABEL}. Ekspor Excel menghasilkan
                    berkas .csv yang bisa dibuka langsung di Excel/Sheets,
                    sedangkan Ekspor PDF memakai dialog cetak browser dengan
                    hanya area laporan yang tercetak.
                </p>
            </div>
        </EmployeeAppShell>
    );
}
