import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    Gauge,
    Info,
    Loader2,
    Minus,
    Plus,
    RotateCcw,
    Save,
    Scissors,
    Stethoscope,
    TriangleAlert,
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
import { Slider } from '@/admin-ui/slider';
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../../components/EmployeeAppShell';

const SESSIONS = [
    { key: 'morning', label: 'Pagi', time: '08.00 - 11.00' },
    { key: 'afternoon', label: 'Siang', time: '11.00 - 14.00' },
    { key: 'evening', label: 'Sore', time: '14.00 - 17.00' },
] as const;

type SessionKey = (typeof SESSIONS)[number]['key'];
type ServiceKey = 'clinic' | 'grooming';
type ServiceQuota = Record<SessionKey, number>;
type QuotaConfig = Record<ServiceKey, ServiceQuota>;

const MIN_SLOT = 1;
const MAX_SLOT = 30;
const QUOTA_STORAGE_KEY = 'k4petcare.service-quota.v1';
const SYNC_CHANNEL = 'k4petcare.service-quota';

const DEFAULT_QUOTAS: QuotaConfig = {
    clinic: { morning: 8, afternoon: 10, evening: 6 },
    grooming: { morning: 6, afternoon: 8, evening: 4 },
};

// Reservasi yang sudah masuk untuk hari ini (demo; nanti dari API).
const RESERVED_TODAY: Record<ServiceKey, ServiceQuota> = {
    clinic: { morning: 5, afternoon: 6, evening: 2 },
    grooming: { morning: 3, afternoon: 4, evening: 1 },
};

// Rata-rata reservasi per hari (index 0 = Minggu) untuk pratinjau kalender pelanggan.
const WEEKLY_BOOKINGS: Record<ServiceKey, number[]> = {
    clinic: [12, 18, 21, 16, 23, 20, 26],
    grooming: [8, 10, 14, 12, 15, 13, 18],
};

const SERVICES: {
    key: ServiceKey;
    label: string;
    description: string;
    icon: LucideIcon;
    accent: 'emerald' | 'sky';
}[] = [
    {
        key: 'clinic',
        label: 'Layanan Klinik',
        description: 'Pemeriksaan dokter, vaksinasi, dan tindakan medis.',
        icon: Stethoscope,
        accent: 'emerald',
    },
    {
        key: 'grooming',
        label: 'Layanan Grooming',
        description: 'Mandi, potong bulu, dan perawatan anabul.',
        icon: Scissors,
        accent: 'sky',
    },
];

const ACCENT_CLASSES = {
    emerald: {
        tile: 'bg-emerald-50 text-emerald-600',
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        bar: 'bg-emerald-500',
    },
    sky: {
        tile: 'bg-sky-50 text-sky-600',
        badge: 'border-sky-200 bg-sky-50 text-sky-700',
        bar: 'bg-sky-500',
    },
} as const;

const numberFormatter = new Intl.NumberFormat('id-ID');

function clampSlot(value: number) {
    if (!Number.isFinite(value)) return MIN_SLOT;
    return Math.min(MAX_SLOT, Math.max(MIN_SLOT, Math.round(value)));
}

function totalQuota(quota: ServiceQuota) {
    return SESSIONS.reduce((total, session) => total + quota[session.key], 0);
}

function readStoredQuotas(): {
    quotas: QuotaConfig;
    updatedAt: string | null;
} | null {
    try {
        const raw = window.localStorage.getItem(QUOTA_STORAGE_KEY);
        if (!raw) return null;

        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;

        const record = parsed as Record<string, unknown>;
        const storedQuotas = record.quotas as
            Record<string, unknown> | undefined;
        if (!storedQuotas || typeof storedQuotas !== 'object') return null;

        const quotas: QuotaConfig = {
            clinic: { ...DEFAULT_QUOTAS.clinic },
            grooming: { ...DEFAULT_QUOTAS.grooming },
        };

        for (const service of SERVICES) {
            const serviceRecord = storedQuotas[service.key] as
                Record<string, unknown> | undefined;
            if (!serviceRecord || typeof serviceRecord !== 'object') continue;

            for (const session of SESSIONS) {
                const value = serviceRecord[session.key];
                if (typeof value === 'number') {
                    quotas[service.key][session.key] = clampSlot(value);
                }
            }
        }

        return {
            quotas,
            updatedAt:
                typeof record.updatedAt === 'string' ? record.updatedAt : null,
        };
    } catch {
        return null;
    }
}

function formatSavedTime(iso: string | null) {
    if (!iso) return 'Belum pernah diterapkan';

    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return 'Belum pernah diterapkan';

    return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatPreviewDate(date: Date) {
    return date.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
    });
}

export default function ServiceQuotaManager() {
    const [quotas, setQuotas] = useState<QuotaConfig>(DEFAULT_QUOTAS);
    const [savedQuotas, setSavedQuotas] = useState<QuotaConfig>(DEFAULT_QUOTAS);
    const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState<{
        tone: 'success' | 'error';
        message: string;
    } | null>(null);
    const [today, setToday] = useState<Date | null>(null);

    const isDirty = JSON.stringify(quotas) !== JSON.stringify(savedQuotas);

    useEffect(() => {
        const stored = readStoredQuotas();
        if (stored) {
            setQuotas(stored.quotas);
            setSavedQuotas(stored.quotas);
            setLastSavedAt(stored.updatedAt);
        }
    }, []);

    useEffect(() => {
        setToday(new Date());
    }, []);

    useEffect(() => {
        if (!feedback) return;

        const timer = window.setTimeout(() => setFeedback(null), 6000);
        return () => window.clearTimeout(timer);
    }, [feedback]);

    const previewDays = useMemo(() => {
        if (!today) return [];

        return Array.from({ length: 5 }, (_, index) => {
            const date = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate() + index,
            );
            const weekday = date.getDay();

            return {
                key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
                label: formatPreviewDate(date),
                weekday,
                remaining: {
                    clinic: Math.max(
                        0,
                        totalQuota(quotas.clinic) -
                            WEEKLY_BOOKINGS.clinic[weekday],
                    ),
                    grooming: Math.max(
                        0,
                        totalQuota(quotas.grooming) -
                            WEEKLY_BOOKINGS.grooming[weekday],
                    ),
                },
            };
        });
    }, [quotas, today]);

    const capacityToday =
        totalQuota(quotas.clinic) + totalQuota(quotas.grooming);
    const reservedToday =
        totalQuota(RESERVED_TODAY.clinic) + totalQuota(RESERVED_TODAY.grooming);
    const remainingToday = Math.max(0, capacityToday - reservedToday);
    const overbookedSessions = SERVICES.flatMap((service) =>
        SESSIONS.filter(
            (session) =>
                quotas[service.key][session.key] <
                RESERVED_TODAY[service.key][session.key],
        ).map((session) => `${service.label} · ${session.label}`),
    );

    const setSessionQuota = (
        service: ServiceKey,
        session: SessionKey,
        value: number,
    ) => {
        setQuotas((current) => ({
            ...current,
            [service]: {
                ...current[service],
                [session]: clampSlot(value),
            },
        }));
    };

    const handleReset = () => {
        setQuotas(DEFAULT_QUOTAS);
        setFeedback(null);
    };

    const handleSave = async () => {
        if (saving) return;
        setSaving(true);
        setFeedback(null);

        const payload = {
            version: 1,
            quotas,
            updatedAt: new Date().toISOString(),
        };

        try {
            // Kalender pemesanan pelanggan (k4petcare-client) membaca konfigurasi ini.
            window.localStorage.setItem(
                QUOTA_STORAGE_KEY,
                JSON.stringify(payload),
            );

            if ('BroadcastChannel' in window) {
                const channel = new BroadcastChannel(SYNC_CHANNEL);
                channel.postMessage(payload);
                channel.close();
            }

            await new Promise((resolve) => window.setTimeout(resolve, 450));

            setSavedQuotas(quotas);
            setLastSavedAt(payload.updatedAt);
            setFeedback({
                tone: 'success',
                message: `Batas kuota diterapkan. Kalender pemesanan pelanggan kini dibatasi ${capacityToday} slot/hari.`,
            });
        } catch {
            setFeedback({
                tone: 'error',
                message:
                    'Gagal menyimpan batas kuota. Periksa izin penyimpanan browser lalu coba lagi.',
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <EmployeeAppShell>
            <div className="space-y-6">
                <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Pengaturan Kuota Harian
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Atur batas slot harian layanan klinik dan grooming
                            per sesi waktu. Batas ini langsung dipakai kalender
                            pemesanan pelanggan{' '}
                            <span className="font-semibold text-slate-800">
                                k4petcare-client
                            </span>
                            .
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {isDirty ? (
                            <Badge
                                variant="outline"
                                className="h-7 gap-1.5 rounded-lg border-amber-200 bg-amber-50 px-2.5 text-[11px] font-semibold text-amber-700"
                            >
                                <TriangleAlert aria-hidden="true" />
                                Belum disimpan
                            </Badge>
                        ) : (
                            <Badge
                                variant="outline"
                                className="h-7 gap-1.5 rounded-lg border-slate-200 bg-white px-2.5 text-[11px] font-medium text-slate-600"
                            >
                                <Clock3
                                    className="text-emerald-600"
                                    aria-hidden="true"
                                />
                                Diterapkan {formatSavedTime(lastSavedAt)}
                            </Badge>
                        )}

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleReset}
                            disabled={saving}
                            className="h-10 gap-1.5 rounded-lg border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            <RotateCcw
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Reset
                        </Button>

                        <Button
                            type="button"
                            onClick={handleSave}
                            disabled={saving}
                            className="h-10 gap-2 rounded-lg bg-[#10B981] px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-500/30 transition-colors hover:bg-emerald-600 disabled:opacity-70"
                        >
                            {saving ? (
                                <Loader2
                                    className="size-4 animate-spin"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Save className="size-4" aria-hidden="true" />
                            )}
                            {saving ? 'Menerapkan...' : 'Terapkan Batas Kuota'}
                        </Button>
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

                {overbookedSessions.length > 0 ? (
                    <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
                    >
                        <TriangleAlert
                            className="mt-0.5 size-4 shrink-0"
                            aria-hidden="true"
                        />
                        <p>
                            Kuota lebih kecil dari reservasi hari ini pada{' '}
                            <span className="font-semibold">
                                {overbookedSessions.join(', ')}
                            </span>
                            . Reservasi yang sudah masuk tetap dilayani, tetapi
                            slot baru tidak dapat ditambahkan.
                        </p>
                    </div>
                ) : null}

                <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                    <CardContent>
                        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:divide-x sm:divide-slate-100">
                            <div className="sm:pr-4">
                                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                    <Gauge
                                        className="size-3.5 text-emerald-600"
                                        aria-hidden="true"
                                    />
                                    Kapasitas harian
                                </dt>
                                <dd className="mt-1 flex items-baseline gap-1.5">
                                    <span className="text-2xl font-extrabold tracking-tight text-slate-950">
                                        {numberFormatter.format(capacityToday)}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        slot
                                    </span>
                                </dd>
                                <p className="text-[11px] text-slate-500">
                                    Klinik {totalQuota(quotas.clinic)} ·
                                    Grooming {totalQuota(quotas.grooming)}
                                </p>
                            </div>

                            <div className="sm:px-4">
                                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                    <CalendarDays
                                        className="size-3.5 text-sky-600"
                                        aria-hidden="true"
                                    />
                                    Terisi hari ini
                                </dt>
                                <dd className="mt-1 flex items-baseline gap-1.5">
                                    <span className="text-2xl font-extrabold tracking-tight text-slate-950">
                                        {numberFormatter.format(reservedToday)}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        slot
                                    </span>
                                </dd>
                                <p className="text-[11px] text-slate-500">
                                    Dari reservasi yang sudah terkonfirmasi
                                </p>
                            </div>

                            <div className="sm:pl-4">
                                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                    <CheckCircle2
                                        className="size-3.5 text-emerald-600"
                                        aria-hidden="true"
                                    />
                                    Sisa slot hari ini
                                </dt>
                                <dd className="mt-1 flex items-baseline gap-1.5">
                                    <span className="text-2xl font-extrabold tracking-tight text-slate-950">
                                        {numberFormatter.format(remainingToday)}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        slot
                                    </span>
                                </dd>
                                <p className="text-[11px] text-slate-500">
                                    Otomatis dibagikan ke sesi waktu
                                </p>
                            </div>
                        </dl>
                    </CardContent>
                </Card>

                <section aria-label="Editor kuota layanan">
                    <div className="grid gap-5 lg:grid-cols-2">
                        {SERVICES.map((service) => {
                            const Icon = service.icon;
                            const accent = ACCENT_CLASSES[service.accent];
                            const serviceQuota = quotas[service.key];

                            return (
                                <Card
                                    key={service.key}
                                    className="rounded-xl border border-slate-200/70 bg-white shadow-sm"
                                >
                                    <CardHeader className="border-b border-slate-100">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-start gap-3">
                                                <span
                                                    className={cn(
                                                        'flex size-11 shrink-0 items-center justify-center rounded-2xl',
                                                        accent.tile,
                                                    )}
                                                >
                                                    <Icon
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <div>
                                                    <CardTitle className="text-base font-bold text-slate-900">
                                                        {service.label}
                                                    </CardTitle>
                                                    <CardDescription>
                                                        {service.description}
                                                    </CardDescription>
                                                </div>
                                            </div>
                                            <span
                                                className={cn(
                                                    'shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase',
                                                    accent.badge,
                                                )}
                                            >
                                                {totalQuota(serviceQuota)}{' '}
                                                slot/hari
                                            </span>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="space-y-3">
                                        {SESSIONS.map((session) => {
                                            const value =
                                                serviceQuota[session.key];
                                            const reserved =
                                                RESERVED_TODAY[service.key][
                                                    session.key
                                                ];
                                            const usage = Math.min(
                                                100,
                                                Math.round(
                                                    (reserved / value) * 100,
                                                ),
                                            );
                                            const overbooked = reserved > value;

                                            return (
                                                <div
                                                    key={session.key}
                                                    className="rounded-xl border border-slate-200/80 p-3.5 transition-colors hover:border-slate-300"
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <p className="text-sm font-semibold text-slate-900">
                                                                {session.label}
                                                            </p>
                                                            <p className="text-[11px] font-medium text-slate-500">
                                                                {session.time}
                                                            </p>
                                                        </div>
                                                        <span className="text-[11px] font-medium text-slate-500">
                                                            Terisi{' '}
                                                            <span
                                                                className={cn(
                                                                    'font-semibold',
                                                                    overbooked
                                                                        ? 'text-amber-700'
                                                                        : 'text-slate-800',
                                                                )}
                                                            >
                                                                {reserved}
                                                            </span>{' '}
                                                            / {value} slot
                                                        </span>
                                                    </div>

                                                    <div className="mt-3 flex items-center gap-3">
                                                        <Slider
                                                            min={MIN_SLOT}
                                                            max={MAX_SLOT}
                                                            step={1}
                                                            value={[value]}
                                                            onValueChange={(
                                                                next,
                                                            ) =>
                                                                setSessionQuota(
                                                                    service.key,
                                                                    session.key,
                                                                    Array.isArray(
                                                                        next,
                                                                    )
                                                                        ? next[0]
                                                                        : next,
                                                                )
                                                            }
                                                            aria-label={`Kuota ${service.label} sesi ${session.label}`}
                                                            thumbAriaLabel={`Kuota ${service.label} sesi ${session.label}`}
                                                            className={cn(
                                                                '[&_[data-slot=slider-range]]:bg-emerald-500',
                                                                '[&_[data-slot=slider-thumb]]:border-emerald-500',
                                                                '[&_[data-slot=slider-thumb]]:ring-emerald-500/30',
                                                            )}
                                                        />

                                                        <div className="flex shrink-0 items-center gap-1">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setSessionQuota(
                                                                        service.key,
                                                                        session.key,
                                                                        value -
                                                                            1,
                                                                    )
                                                                }
                                                                disabled={
                                                                    value <=
                                                                    MIN_SLOT
                                                                }
                                                                aria-label={`Kurangi kuota ${session.label}`}
                                                                className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800 disabled:pointer-events-none disabled:opacity-40"
                                                            >
                                                                <Minus
                                                                    className="size-3"
                                                                    aria-hidden="true"
                                                                />
                                                            </button>

                                                            <Input
                                                                type="number"
                                                                inputMode="numeric"
                                                                min={MIN_SLOT}
                                                                max={MAX_SLOT}
                                                                value={value}
                                                                onChange={(
                                                                    event,
                                                                ) => {
                                                                    const parsed =
                                                                        Number(
                                                                            event
                                                                                .target
                                                                                .value,
                                                                        );
                                                                    if (
                                                                        Number.isNaN(
                                                                            parsed,
                                                                        )
                                                                    )
                                                                        return;
                                                                    setSessionQuota(
                                                                        service.key,
                                                                        session.key,
                                                                        parsed,
                                                                    );
                                                                }}
                                                                onFocus={(
                                                                    event,
                                                                ) =>
                                                                    event.currentTarget.select()
                                                                }
                                                                aria-label={`Jumlah slot ${service.label} sesi ${session.label}`}
                                                                className="h-8 w-14 rounded-md border-slate-200 text-center text-sm font-semibold tabular-nums focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setSessionQuota(
                                                                        service.key,
                                                                        session.key,
                                                                        value +
                                                                            1,
                                                                    )
                                                                }
                                                                disabled={
                                                                    value >=
                                                                    MAX_SLOT
                                                                }
                                                                aria-label={`Tambah kuota ${session.label}`}
                                                                className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800 disabled:pointer-events-none disabled:opacity-40"
                                                            >
                                                                <Plus
                                                                    className="size-3"
                                                                    aria-hidden="true"
                                                                />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="mt-2 flex items-center gap-2">
                                                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                                                            <div
                                                                className={cn(
                                                                    'h-full rounded-full',
                                                                    overbooked
                                                                        ? 'bg-amber-400'
                                                                        : accent.bar,
                                                                )}
                                                                style={{
                                                                    width: `${usage}%`,
                                                                }}
                                                            />
                                                        </div>
                                                        <span
                                                            className={cn(
                                                                'text-[10px] font-medium',
                                                                overbooked
                                                                    ? 'text-amber-700'
                                                                    : 'text-slate-500',
                                                            )}
                                                        >
                                                            {overbooked
                                                                ? `Reservasi melebihi kuota (${reserved})`
                                                                : `${Math.max(0, value - reserved)} slot tersisa`}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </section>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
                    <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                        <CardHeader className="border-b border-slate-100">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <CardTitle className="text-base font-bold text-slate-900">
                                        Pratinjau Kalender Pemesanan Pelanggan
                                    </CardTitle>
                                    <CardDescription>
                                        Slot tersisa per tanggal di portal
                                        pelanggan (
                                        <span className="font-medium text-slate-600">
                                            k4petcare-client
                                        </span>
                                        ). Nilai mengikuti kuota yang sedang
                                        Anda atur.
                                    </CardDescription>
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase">
                                    <span className="relative flex size-1.5">
                                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-70" />
                                        <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                                    </span>
                                    Pratinjau langsung
                                </span>
                            </div>
                        </CardHeader>

                        <CardContent>
                            {previewDays.length === 0 ? (
                                <div className="space-y-2">
                                    {Array.from({ length: 5 }).map(
                                        (_, index) => (
                                            <div
                                                key={index}
                                                className="h-11 animate-pulse rounded-lg bg-slate-100"
                                            />
                                        ),
                                    )}
                                </div>
                            ) : (
                                <div className="overflow-hidden rounded-xl border border-slate-200/80">
                                    <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-2 border-b border-slate-100 bg-slate-50 px-3 py-2 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                                        <span>Tanggal</span>
                                        <span className="text-right">
                                            Klinik
                                        </span>
                                        <span className="text-right">
                                            Grooming
                                        </span>
                                    </div>
                                    <ul>
                                        {previewDays.map((day, index) => (
                                            <li
                                                key={day.key}
                                                className={cn(
                                                    'grid grid-cols-[1.3fr_1fr_1fr] items-center gap-2 px-3 py-2.5 text-sm',
                                                    index !==
                                                        previewDays.length -
                                                            1 &&
                                                        'border-b border-slate-100',
                                                )}
                                            >
                                                <span className="flex items-center gap-2 text-xs font-medium text-slate-700">
                                                    {day.label}
                                                    {index === 0 ? (
                                                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 uppercase">
                                                            Hari ini
                                                        </span>
                                                    ) : null}
                                                </span>
                                                <span className="text-right text-xs font-semibold tabular-nums">
                                                    <span
                                                        className={
                                                            day.remaining
                                                                .clinic === 0
                                                                ? 'text-red-600'
                                                                : 'text-slate-900'
                                                        }
                                                    >
                                                        {day.remaining.clinic}
                                                    </span>
                                                    <span className="text-slate-400">
                                                        {' '}
                                                        slot
                                                    </span>
                                                </span>
                                                <span className="text-right text-xs font-semibold tabular-nums">
                                                    <span
                                                        className={
                                                            day.remaining
                                                                .grooming === 0
                                                                ? 'text-red-600'
                                                                : 'text-slate-900'
                                                        }
                                                    >
                                                        {day.remaining.grooming}
                                                    </span>
                                                    <span className="text-slate-400">
                                                        {' '}
                                                        slot
                                                    </span>
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <p className="mt-3 text-[11px] leading-5 text-slate-500">
                                Angka di atas adalah sisa slot setelah reservasi
                                berjalan dikurangi. Kuota baru aktif di kalender
                                pelanggan setelah tombol
                                <span className="font-semibold text-slate-700">
                                    {' '}
                                    Terapkan Batas Kuota
                                </span>{' '}
                                ditekan.
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                        <CardHeader className="border-b border-slate-100">
                            <CardTitle className="text-base font-bold text-slate-900">
                                Sinkronisasi Kuota
                            </CardTitle>
                            <CardDescription>
                                Bagaimana batas ini dipakai portal pelanggan.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4 text-sm">
                            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                                <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                                    Terakhir diterapkan
                                </p>
                                <p className="mt-0.5 font-semibold text-slate-900">
                                    {formatSavedTime(lastSavedAt)}
                                </p>
                                <p className="mt-1 text-[11px] text-slate-500">
                                    Kunci penyimpanan:{' '}
                                    <code className="rounded bg-white px-1 py-0.5 font-mono text-[10px] text-slate-600">
                                        {QUOTA_STORAGE_KEY}
                                    </code>
                                </p>
                            </div>

                            <ul className="space-y-2.5 text-[12px] leading-5 text-slate-600">
                                {[
                                    'Setiap sesi (Pagi, Siang, Sore) punya batas slot sendiri.',
                                    'Sisa slot tanggal dihitung dari total kuota sesi dikurangi reservasi.',
                                    'Portal pelanggan membaca konfigurasi ini sebelum menampilkan pilihan jadwal.',
                                    'Perubahan hanya berlaku setelah batas kuota diterapkan.',
                                ].map((item) => (
                                    <li key={item} className="flex gap-2">
                                        <Info
                                            className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                                            aria-hidden="true"
                                        />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>

                            <div className="flex items-start gap-2 rounded-lg border border-sky-100 bg-sky-50/60 p-2.5 text-[11px] leading-5 text-sky-900">
                                <Info
                                    className="mt-0.5 size-3.5 shrink-0"
                                    aria-hidden="true"
                                />
                                Integrasi API backend belum aktif; sinkronisasi
                                saat ini lewat penyimpanan lokal dan kanal
                                broadcast.
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </EmployeeAppShell>
    );
}
