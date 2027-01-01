import {
    CalendarDays,
    Check,
    ChevronLeft,
    ChevronRight,
    Coffee,
    CreditCard,
    PawPrint,
    Stethoscope,
    Sunrise,
    Sunset,
    TriangleAlert,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { Avatar, AvatarFallback } from '@/admin-ui/avatar';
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
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../../components/EmployeeAppShell';

type ShiftKey = 'morning' | 'evening' | 'off';
type StaffRole = 'doctor' | 'groomer' | 'cashier';

type Staff = {
    id: string;
    name: string;
    role: StaffRole;
};

type ShiftMeta = {
    label: string;
    short: string;
    range: string;
    icon: LucideIcon;
    chip: string;
    dot: string;
    tile: string;
};

type RoleMeta = {
    label: string;
    icon: LucideIcon;
    badge: string;
    avatar: string;
};

type EditingState = {
    staff: Staff;
    date: Date;
};

type Feedback = { message: string };

const SHIFT_META: Record<ShiftKey, ShiftMeta> = {
    morning: {
        label: 'Shift Pagi',
        short: 'Pagi',
        range: '07.00 - 15.00',
        icon: Sunrise,
        chip: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        dot: 'bg-emerald-500',
        tile: 'bg-emerald-50 text-emerald-600',
    },
    evening: {
        label: 'Shift Sore',
        short: 'Sore',
        range: '15.00 - 23.00',
        icon: Sunset,
        chip: 'border-sky-200 bg-sky-50 text-sky-700',
        dot: 'bg-sky-500',
        tile: 'bg-sky-50 text-sky-600',
    },
    off: {
        label: 'Libur',
        short: 'Libur',
        range: 'Tidak bertugas pada hari ini',
        icon: Coffee,
        chip: 'border-slate-200 bg-slate-100 text-slate-500',
        dot: 'bg-slate-400',
        tile: 'bg-slate-100 text-slate-500',
    },
};

const ROLE_META: Record<StaffRole, RoleMeta> = {
    doctor: {
        label: 'Dokter',
        icon: Stethoscope,
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        avatar: 'bg-emerald-100 text-emerald-700',
    },
    groomer: {
        label: 'Groomer',
        icon: PawPrint,
        badge: 'border-violet-200 bg-violet-50 text-violet-700',
        avatar: 'bg-violet-100 text-violet-700',
    },
    cashier: {
        label: 'Kasir',
        icon: CreditCard,
        badge: 'border-amber-200 bg-amber-50 text-amber-700',
        avatar: 'bg-amber-100 text-amber-700',
    },
};

const ROLE_ORDER: StaffRole[] = ['doctor', 'groomer', 'cashier'];
const SHIFT_ORDER: ShiftKey[] = ['morning', 'evening', 'off'];
const DAY_NAMES = [
    'Senin',
    'Selasa',
    'Rabu',
    'Kamis',
    'Jumat',
    'Sabtu',
    'Minggu',
];

/**
 * Data demo pegawai aktif berperan Dokter, Groomer, dan Kasir. Nama & ID
 * disamakan dengan halaman Kelola Pegawai agar roster konsisten.
 *
 * TODO(integration): ganti dengan `fetch(`${process.env.K4_API_URL}/employees`)`
 * lalu filter pegawai berstatus aktif.
 */
const STAFF: Staff[] = [
    { id: 'K4-DR-003', name: 'drh. Ayu Lestari', role: 'doctor' },
    { id: 'K4-DR-009', name: 'drh. Fajar Ramadhan', role: 'doctor' },
    { id: 'K4-DR-012', name: 'drh. Bimo Saputra', role: 'doctor' },
    { id: 'K4-GR-011', name: 'Sinta Maharani', role: 'groomer' },
    { id: 'K4-GR-021', name: 'Yuni Kartika', role: 'groomer' },
    { id: 'K4-GR-005', name: 'Wulan Permatasari', role: 'groomer' },
    { id: 'K4-KS-007', name: 'Bagas Nugroho', role: 'cashier' },
];

function startOfWeek(date: Date) {
    const result = new Date(date);
    const offset = (result.getDay() + 6) % 7; // Senin = awal minggu
    result.setDate(result.getDate() - offset);
    result.setHours(0, 0, 0, 0);
    return result;
}

function addDays(date: Date, amount: number) {
    const result = new Date(date);
    result.setDate(result.getDate() + amount);
    return result;
}

function toDateKey(date: Date) {
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

function assignmentKey(staffId: string, date: Date) {
    return `${staffId}@${toDateKey(date)}`;
}

function formatWeekRange(start: Date) {
    const end = addDays(start, 6);
    const startMonth = start.toLocaleDateString('id-ID', { month: 'short' });
    const endMonth = end.toLocaleDateString('id-ID', { month: 'short' });
    const year = end.getFullYear();

    if (start.getMonth() === end.getMonth()) {
        return `${start.getDate()} – ${end.getDate()} ${endMonth} ${year}`;
    }

    return `${start.getDate()} ${startMonth} – ${end.getDate()} ${endMonth} ${year}`;
}

function formatLongDate(date: Date) {
    return date.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

function getInitials(name: string) {
    const initials = name
        .trim()
        .replace(/^drh\.\s*/i, '')
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');

    return initials || 'K4';
}

function hashSeed(seed: string) {
    let hash = 2166136261;

    for (let index = 0; index < seed.length; index += 1) {
        hash ^= seed.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }

    return Math.abs(hash);
}

/**
 * Pola jadwal awal yang deterministik per pegawai & tanggal supaya setiap
 * minggu langsung terisi tanpa perlu input manual. Pegawai pertama di setiap
 * peran tidak pernah libur agar selalu ada minimal satu dokter, groomer, dan
 * kasir yang bertugas tiap hari.
 *
 * TODO(integration): ganti dengan jadwal dari API (mis. `/shift-schedules`).
 */
function getDefaultShift(staff: Staff, date: Date): ShiftKey {
    const staffIndexInRole = STAFF.filter(
        (item) => item.role === staff.role,
    ).findIndex((item) => item.id === staff.id);
    const value = hashSeed(`${staff.id}#${toDateKey(date)}`) % 100;

    if (staffIndexInRole > 0 && value < 18) return 'off';
    return value < 58 ? 'morning' : 'evening';
}

export default function EmployeeShiftScheduler() {
    const [today, setToday] = useState<Date | null>(null);
    const [weekOffset, setWeekOffset] = useState(0);
    const [overrides, setOverrides] = useState<Record<string, ShiftKey>>({});
    const [editing, setEditing] = useState<EditingState | null>(null);
    const [draftShift, setDraftShift] = useState<ShiftKey>('morning');
    const [feedback, setFeedback] = useState<Feedback | null>(null);

    useEffect(() => {
        setToday(new Date());
    }, []);

    useEffect(() => {
        if (!feedback) return;

        const timer = window.setTimeout(() => setFeedback(null), 6000);
        return () => window.clearTimeout(timer);
    }, [feedback]);

    const weekStart = today
        ? addDays(startOfWeek(today), weekOffset * 7)
        : null;
    const weekDays = weekStart
        ? Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
        : [];
    const todayKey = today ? toDateKey(today) : null;

    const shiftFor = (staff: Staff, date: Date): ShiftKey =>
        overrides[assignmentKey(staff.id, date)] ??
        getDefaultShift(staff, date);

    const weekCounts = SHIFT_ORDER.reduce<Record<ShiftKey, number>>(
        (totals, shift) => ({ ...totals, [shift]: 0 }),
        { morning: 0, evening: 0, off: 0 },
    );

    for (const date of weekDays) {
        for (const staff of STAFF) {
            weekCounts[shiftFor(staff, date)] += 1;
        }
    }

    const openEditor = (staff: Staff, date: Date) => {
        setDraftShift(shiftFor(staff, date));
        setEditing({ staff, date });
    };

    const saveShift = () => {
        if (!editing) return;

        setOverrides((current) => ({
            ...current,
            [assignmentKey(editing.staff.id, editing.date)]: draftShift,
        }));
        setFeedback({
            message: `${editing.staff.name} · ${SHIFT_META[draftShift].label} pada ${formatLongDate(editing.date)}.`,
        });
        setEditing(null);
    };

    const summary = [
        {
            label: 'Pegawai Aktif',
            value: `${STAFF.length}`,
            hint: 'Dokter, groomer, dan kasir',
            icon: Users,
            tone: 'bg-slate-100 text-slate-600',
        },
        {
            label: 'Shift Pagi',
            value: weekStart ? `${weekCounts.morning}` : '–',
            hint: SHIFT_META.morning.range,
            icon: Sunrise,
            tone: SHIFT_META.morning.tile,
        },
        {
            label: 'Shift Sore',
            value: weekStart ? `${weekCounts.evening}` : '–',
            hint: SHIFT_META.evening.range,
            icon: Sunset,
            tone: SHIFT_META.evening.tile,
        },
        {
            label: 'Hari Libur',
            value: weekStart ? `${weekCounts.off}` : '–',
            hint: 'Slot pegawai tanpa shift',
            icon: Coffee,
            tone: SHIFT_META.off.tile,
        },
    ];

    return (
        <EmployeeAppShell>
            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Jadwal Shift Pegawai
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Kalender roster mingguan untuk Dokter, Groomer, dan
                            Kasir. Klik nama pegawai pada hari mana pun untuk
                            memilih Shift Pagi, Shift Sore, atau Libur.
                        </p>
                    </div>

                    <Badge
                        variant="outline"
                        className="w-fit gap-1.5 rounded-lg border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
                    >
                        <CalendarDays aria-hidden="true" />
                        {weekStart
                            ? formatWeekRange(weekStart)
                            : 'Memuat minggu'}
                    </Badge>
                </header>

                <section aria-label="Ringkasan jadwal pekan ini">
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
                        role="status"
                        className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                    >
                        <Check
                            className="mt-0.5 size-4 shrink-0"
                            aria-hidden="true"
                        />
                        <p>Jadwal diperbarui — {feedback.message}</p>
                    </div>
                ) : null}

                <Card className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm">
                    <CardHeader className="gap-3 border-b border-slate-100">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
                                        <CalendarDays
                                            className="size-4 text-emerald-600"
                                            aria-hidden="true"
                                        />
                                        Roster Mingguan
                                    </CardTitle>
                                    <Badge
                                        variant="outline"
                                        className="rounded-full border-slate-200 bg-slate-50 px-2 text-[10px] font-semibold text-slate-600 tabular-nums"
                                    >
                                        {weekStart
                                            ? formatWeekRange(weekStart)
                                            : 'Memuat…'}
                                    </Badge>
                                </div>
                                <CardDescription className="mt-1 text-xs leading-5">
                                    Satu kolom mewakili satu hari, dikelompokkan
                                    per peran. Tanda peringatan muncul jika
                                    sebuah peran belum punya pegawai bertugas.
                                </CardDescription>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-sm"
                                    aria-label="Minggu sebelumnya"
                                    onClick={() =>
                                        setWeekOffset((current) => current - 1)
                                    }
                                    className="rounded-lg border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                >
                                    <ChevronLeft
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setWeekOffset(0)}
                                    disabled={weekOffset === 0}
                                    className="h-7 rounded-lg border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Minggu ini
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon-sm"
                                    aria-label="Minggu berikutnya"
                                    onClick={() =>
                                        setWeekOffset((current) => current + 1)
                                    }
                                    className="rounded-lg border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                >
                                    <ChevronRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Button>
                            </div>
                        </div>

                        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium text-slate-500">
                            {SHIFT_ORDER.map((shift) => (
                                <li
                                    key={shift}
                                    className="flex items-center gap-1.5"
                                >
                                    <span
                                        className={cn(
                                            'size-2 rounded-full',
                                            SHIFT_META[shift].dot,
                                        )}
                                        aria-hidden="true"
                                    />
                                    {SHIFT_META[shift].label}
                                </li>
                            ))}
                            <li className="ml-auto text-[10px] text-slate-400">
                                Klik kotak pegawai untuk mengubah shift
                            </li>
                        </ul>
                    </CardHeader>

                    <CardContent className="p-3 sm:p-4">
                        {weekStart ? (
                            <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7">
                                {weekDays.map((date, index) => {
                                    const dateKey = toDateKey(date);
                                    const isToday = dateKey === todayKey;
                                    const onDutyCount = STAFF.filter(
                                        (staff) =>
                                            shiftFor(staff, date) !== 'off',
                                    ).length;
                                    const dayLabel = formatLongDate(date);

                                    return (
                                        <article
                                            key={dateKey}
                                            aria-label={`Roster ${dayLabel}`}
                                            className={cn(
                                                'flex flex-col overflow-hidden rounded-xl border bg-white',
                                                isToday
                                                    ? 'border-emerald-300 ring-2 ring-emerald-500/15'
                                                    : 'border-slate-200/80',
                                            )}
                                        >
                                            <header className="flex items-start justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-2.5 py-2">
                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                                                        {DAY_NAMES[index].slice(
                                                            0,
                                                            3,
                                                        )}
                                                    </p>
                                                    <p className="text-lg leading-tight font-extrabold text-slate-950">
                                                        {date.getDate()}
                                                    </p>
                                                    <p className="text-[10px] font-medium text-slate-400">
                                                        {date.toLocaleDateString(
                                                            'id-ID',
                                                            {
                                                                month: 'short',
                                                            },
                                                        )}
                                                    </p>
                                                </div>

                                                <div className="flex flex-col items-end gap-1">
                                                    {isToday ? (
                                                        <Badge
                                                            variant="outline"
                                                            className="rounded-full border-emerald-200 bg-emerald-50 px-1.5 text-[9px] font-bold tracking-wide text-emerald-700 uppercase"
                                                        >
                                                            Hari ini
                                                        </Badge>
                                                    ) : null}
                                                    <span className="text-[9px] font-medium text-slate-400">
                                                        {onDutyCount} bertugas
                                                    </span>
                                                </div>
                                            </header>

                                            <div className="flex flex-1 flex-col gap-2 p-2">
                                                {ROLE_ORDER.map((role) => {
                                                    const roleMeta =
                                                        ROLE_META[role];
                                                    const RoleIcon =
                                                        roleMeta.icon;
                                                    const staffOfRole =
                                                        STAFF.filter(
                                                            (staff) =>
                                                                staff.role ===
                                                                role,
                                                        );
                                                    const roleOnDuty =
                                                        staffOfRole.filter(
                                                            (staff) =>
                                                                shiftFor(
                                                                    staff,
                                                                    date,
                                                                ) !== 'off',
                                                        ).length;

                                                    return (
                                                        <section
                                                            key={role}
                                                            aria-label={`${roleMeta.label} · ${dayLabel}`}
                                                        >
                                                            <div className="mb-1 flex items-center justify-between gap-1">
                                                                <p className="flex items-center gap-1 text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                                                    <RoleIcon
                                                                        className="size-3"
                                                                        aria-hidden="true"
                                                                    />
                                                                    {
                                                                        roleMeta.label
                                                                    }
                                                                </p>
                                                                {roleOnDuty ===
                                                                0 ? (
                                                                    <TriangleAlert
                                                                        className="size-3 text-amber-500"
                                                                        aria-hidden="true"
                                                                    />
                                                                ) : (
                                                                    <span className="text-[9px] font-semibold text-slate-400 tabular-nums">
                                                                        {
                                                                            roleOnDuty
                                                                        }
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <ul className="space-y-1">
                                                                {staffOfRole.map(
                                                                    (staff) => {
                                                                        const shift =
                                                                            shiftFor(
                                                                                staff,
                                                                                date,
                                                                            );
                                                                        const shiftMeta =
                                                                            SHIFT_META[
                                                                                shift
                                                                            ];

                                                                        return (
                                                                            <li
                                                                                key={
                                                                                    staff.id
                                                                                }
                                                                            >
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() =>
                                                                                        openEditor(
                                                                                            staff,
                                                                                            date,
                                                                                        )
                                                                                    }
                                                                                    title={`${staff.name} · ${shiftMeta.label} (${shiftMeta.range})`}
                                                                                    aria-label={`Ubah shift ${staff.name} pada ${dayLabel}. Saat ini ${shiftMeta.label}.`}
                                                                                    className={cn(
                                                                                        'flex w-full items-center gap-1.5 rounded-lg border px-1.5 py-1 text-left transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                                                                                        shift ===
                                                                                            'off'
                                                                                            ? 'border-slate-200/70 bg-slate-50/70 hover:border-emerald-300 hover:bg-emerald-50/40'
                                                                                            : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/40',
                                                                                    )}
                                                                                >
                                                                                    <Avatar
                                                                                        size="sm"
                                                                                        className={cn(
                                                                                            'size-5',
                                                                                            shift ===
                                                                                                'off'
                                                                                                ? 'bg-slate-200'
                                                                                                : roleMeta.avatar,
                                                                                        )}
                                                                                    >
                                                                                        <AvatarFallback
                                                                                            className={cn(
                                                                                                'text-[8px] font-bold',
                                                                                                shift ===
                                                                                                    'off'
                                                                                                    ? 'bg-slate-200 text-slate-500'
                                                                                                    : roleMeta.avatar,
                                                                                            )}
                                                                                        >
                                                                                            {getInitials(
                                                                                                staff.name,
                                                                                            )}
                                                                                        </AvatarFallback>
                                                                                    </Avatar>

                                                                                    <span
                                                                                        className={cn(
                                                                                            'min-w-0 flex-1 truncate text-[11px] font-semibold',
                                                                                            shift ===
                                                                                                'off'
                                                                                                ? 'text-slate-500'
                                                                                                : 'text-slate-800',
                                                                                        )}
                                                                                    >
                                                                                        {
                                                                                            staff.name
                                                                                        }
                                                                                    </span>

                                                                                    <span
                                                                                        className={cn(
                                                                                            'shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-bold',
                                                                                            shiftMeta.chip,
                                                                                        )}
                                                                                    >
                                                                                        {
                                                                                            shiftMeta.short
                                                                                        }
                                                                                    </span>
                                                                                </button>
                                                                            </li>
                                                                        );
                                                                    },
                                                                )}
                                                            </ul>

                                                            {roleOnDuty ===
                                                            0 ? (
                                                                <p className="mt-1 text-[9px] leading-tight text-amber-600">
                                                                    Belum ada{' '}
                                                                    {roleMeta.label.toLowerCase()}{' '}
                                                                    bertugas
                                                                </p>
                                                            ) : null}
                                                        </section>
                                                    );
                                                })}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div aria-busy="true">
                                <p
                                    role="status"
                                    className="flex items-center gap-2 text-sm text-slate-500"
                                >
                                    <span
                                        className="size-4 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500"
                                        aria-hidden="true"
                                    />
                                    Menyiapkan kalender minggu ini…
                                </p>
                                <div className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7">
                                    {Array.from({ length: 7 }).map(
                                        (_, index) => (
                                            <div
                                                key={index}
                                                className="h-48 animate-pulse rounded-xl bg-slate-100"
                                            />
                                        ),
                                    )}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <p className="text-[11px] leading-5 text-slate-400">
                    Jadwal bersifat data demo dan tersimpan di sesi ini saja.
                    Shift pada halaman Kelola Pegawai adalah shift tetap,
                    sedangkan roster ini mengatur penugasan per tanggal.
                </p>
            </div>

            <Dialog
                open={Boolean(editing)}
                onOpenChange={(open) => {
                    if (!open) setEditing(null);
                }}
            >
                <DialogContent
                    showCloseButton={false}
                    className="max-w-md gap-0 overflow-hidden rounded-2xl p-0"
                >
                    {editing ? (
                        <>
                            <DialogHeader className="gap-1 border-b border-slate-100 px-5 py-4">
                                <DialogTitle className="text-base font-bold text-slate-900">
                                    Atur Shift Pegawai
                                </DialogTitle>
                                <DialogDescription className="text-xs leading-5 text-slate-500">
                                    Tentukan shift untuk{' '}
                                    <span className="font-semibold text-slate-700">
                                        {editing.staff.name}
                                    </span>{' '}
                                    pada {formatLongDate(editing.date)}.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 px-5 py-4">
                                <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                                    <Avatar
                                        className={
                                            ROLE_META[editing.staff.role].avatar
                                        }
                                    >
                                        <AvatarFallback className="text-xs font-semibold">
                                            {getInitials(editing.staff.name)}
                                        </AvatarFallback>
                                    </Avatar>

                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-semibold text-slate-900">
                                            {editing.staff.name}
                                        </span>
                                        <span className="block text-[11px] text-slate-500">
                                            {editing.staff.id} ·{' '}
                                            {
                                                ROLE_META[editing.staff.role]
                                                    .label
                                            }
                                        </span>
                                    </span>

                                    <Badge
                                        variant="outline"
                                        className={cn(
                                            'shrink-0 rounded-full px-2 text-[10px] font-semibold',
                                            ROLE_META[editing.staff.role].badge,
                                        )}
                                    >
                                        {
                                            DAY_NAMES[
                                                (editing.date.getDay() + 6) % 7
                                            ]
                                        }
                                    </Badge>
                                </div>

                                <div
                                    role="radiogroup"
                                    aria-label="Pilih shift pegawai"
                                    className="grid gap-2"
                                >
                                    {SHIFT_ORDER.map((shift) => {
                                        const shiftMeta = SHIFT_META[shift];
                                        const ShiftIcon = shiftMeta.icon;
                                        const selected = draftShift === shift;

                                        return (
                                            <button
                                                key={shift}
                                                type="button"
                                                role="radio"
                                                aria-checked={selected}
                                                onClick={() =>
                                                    setDraftShift(shift)
                                                }
                                                className={cn(
                                                    'flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                                                    selected
                                                        ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                                                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        'flex size-9 shrink-0 items-center justify-center rounded-xl',
                                                        shiftMeta.tile,
                                                    )}
                                                >
                                                    <ShiftIcon
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>

                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-sm font-semibold text-slate-900">
                                                        {shiftMeta.label}
                                                    </span>
                                                    <span className="block text-[11px] text-slate-500">
                                                        {shiftMeta.range}
                                                    </span>
                                                </span>

                                                <span
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'flex size-5 shrink-0 items-center justify-center rounded-full border',
                                                        selected
                                                            ? 'border-emerald-600 bg-emerald-600 text-white'
                                                            : 'border-slate-300 bg-white',
                                                    )}
                                                >
                                                    {selected ? (
                                                        <Check className="size-3" />
                                                    ) : null}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <p className="flex items-start gap-2 rounded-lg border border-sky-100 bg-sky-50/70 px-3 py-2 text-[11px] leading-5 text-sky-900">
                                    <TriangleAlert
                                        className="mt-0.5 size-3.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    Pastikan setiap peran tetap punya minimal
                                    satu pegawai bertugas agar layanan klinik,
                                    grooming, dan kasir tidak kosong.
                                </p>
                            </div>

                            <DialogFooter className="gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditing(null)}
                                    className="h-9 rounded-lg border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Batal
                                </Button>

                                <Button
                                    type="button"
                                    onClick={saveShift}
                                    className="h-9 gap-2 rounded-lg bg-[#10B981] px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-500/30 transition-colors hover:bg-emerald-600"
                                >
                                    <Check
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Simpan Shift
                                </Button>
                            </DialogFooter>
                        </>
                    ) : null}
                </DialogContent>
            </Dialog>
        </EmployeeAppShell>
    );
}
