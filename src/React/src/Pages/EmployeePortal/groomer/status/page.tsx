import {
    Activity,
    CheckCheck,
    CheckCircle2,
    Clock,
    Droplets,
    PawPrint,
    RefreshCw,
    Scissors,
    Send,
    Signal,
    Smartphone,
    Timer,
    User,
    Wind,
    type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';

import { EmployeeAppShell } from '@/Pages/EmployeePortal/components/EmployeeAppShell';
import { Badge } from '@/admin-ui/badge';
import { Card, CardContent } from '@/admin-ui/card';
import { cn } from '@/lib/utils';

export type GroomingStageKey = 'bathing' | 'drying' | 'styling' | 'completed';

type StageConfig = {
    key: GroomingStageKey;
    label: string;
    caption: string;
    /** Label yang tampil di aplikasi pelanggan `k4petcare-client`. */
    customerLabel: string;
    icon: LucideIcon;
    activeClass: string;
    doneClass: string;
};

const STAGES: StageConfig[] = [
    {
        key: 'bathing',
        label: 'Mandi',
        caption: 'Mandi & sampo sesuai paket',
        customerLabel: 'Sedang dimandikan',
        icon: Droplets,
        activeClass:
            'border-sky-600 bg-sky-600 text-white shadow-md shadow-sky-600/20',
        doneClass: 'border-sky-200 bg-sky-50 text-sky-900',
    },
    {
        key: 'drying',
        label: 'Pengeringan',
        caption: 'Blow dry & handuk hangat',
        customerLabel: 'Sedang dikeringkan',
        icon: Wind,
        activeClass:
            'border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/20',
        doneClass: 'border-indigo-200 bg-indigo-50 text-indigo-900',
    },
    {
        key: 'styling',
        label: 'Cukur/Styling',
        caption: 'Cukur, trimming & finishing',
        customerLabel: 'Sedang dicukur & di-styling',
        icon: Scissors,
        activeClass:
            'border-violet-600 bg-violet-600 text-white shadow-md shadow-violet-600/20',
        doneClass: 'border-violet-200 bg-violet-50 text-violet-900',
    },
    {
        key: 'completed',
        label: 'Selesai',
        caption: 'Siap diambil pemilik',
        customerLabel: 'Selesai — siap diambil',
        icon: CheckCircle2,
        activeClass:
            'border-emerald-600 bg-[#10B981] text-white shadow-md shadow-emerald-600/25',
        doneClass: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    },
];

/** Jam status bar HP hanya dekoratif dan statis agar hidrasi aman. */
const PHONE_STATUS_BAR_TIME = '10:58';

const STAGE_INDEX: Record<GroomingStageKey, number> = {
    bathing: 0,
    drying: 1,
    styling: 2,
    completed: 3,
};

type LiveSession = {
    id: string;
    petName: string;
    species: string;
    breed: string;
    packageName: string;
    photoUrl: string;
    photoFallbackClass: string;
    ownerName: string;
    ownerPhone: string;
    groomerName: string;
    startedAt: string;
    estimate: string;
    stage: GroomingStageKey;
    updatedAt: string;
};

const INITIAL_SESSIONS: LiveSession[] = [
    {
        id: 'GRM-3105',
        petName: 'Gery',
        species: 'Kucing',
        breed: 'British Shorthair',
        packageName: 'Medicated Bath (Flea Treatment)',
        photoUrl:
            'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-emerald-100 text-emerald-800',
        ownerName: 'Rudi Hadi',
        ownerPhone: '0877-5566-7788',
        groomerName: 'Sinta',
        startedAt: '08.45',
        estimate: '11.15',
        stage: 'drying',
        updatedAt: '10.55',
    },
    {
        id: 'GRM-3106',
        petName: 'Luna',
        species: 'Kucing',
        breed: 'Domestic Shorthair',
        packageName: 'Kitten Grooming Package',
        photoUrl:
            'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-slate-100 text-slate-700',
        ownerName: 'Andi Wijaya',
        ownerPhone: '0899-8877-6655',
        groomerName: 'Dimas',
        startedAt: '09.10',
        estimate: '11.30',
        stage: 'bathing',
        updatedAt: '10.58',
    },
    {
        id: 'GRM-3110',
        petName: 'Milo',
        species: 'Anjing',
        breed: 'Welsh Corgi',
        packageName: 'Full Grooming Medium',
        photoUrl:
            'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-amber-100 text-amber-800',
        ownerName: 'Rina Wulandari',
        ownerPhone: '0812-7788-9900',
        groomerName: 'Sinta',
        startedAt: '10.05',
        estimate: '11.45',
        stage: 'styling',
        updatedAt: '10.50',
    },
];

type DeliveryStatus = 'sending' | 'delivered';

type StatusUpdateLog = {
    id: string;
    sessionId: string;
    petName: string;
    stage: GroomingStageKey;
    stageLabel: string;
    time: string;
    status: DeliveryStatus;
    latencyMs?: number;
};

const INITIAL_LOGS: StatusUpdateLog[] = [
    {
        id: 'log-gery-drying',
        sessionId: 'GRM-3105',
        petName: 'Gery',
        stage: 'drying',
        stageLabel: 'Pengeringan',
        time: '10.55',
        status: 'delivered',
        latencyMs: 318,
    },
    {
        id: 'log-milo-styling',
        sessionId: 'GRM-3110',
        petName: 'Milo',
        stage: 'styling',
        stageLabel: 'Cukur/Styling',
        time: '10.50',
        status: 'delivered',
        latencyMs: 402,
    },
];

function formatClock(date: Date) {
    return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function getStage(key: GroomingStageKey) {
    return STAGES[STAGE_INDEX[key]];
}

function PetThumbnail({ session }: { session: LiveSession }) {
    return (
        <span
            className={cn(
                'relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/70 shadow-sm',
                session.photoFallbackClass,
            )}
        >
            <span className="text-base font-black" aria-hidden="true">
                {session.petName.charAt(0)}
            </span>
            <img
                alt={`Foto ${session.petName}`}
                src={session.photoUrl}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute inset-0 size-full object-cover"
                onError={(event) => {
                    event.currentTarget.style.display = 'none';
                }}
            />
        </span>
    );
}

export default function LiveStatusUpdater() {
    const [sessions, setSessions] = useState<LiveSession[]>(INITIAL_SESSIONS);
    const [selectedId, setSelectedId] = useState<string>(
        INITIAL_SESSIONS[0].id,
    );
    const [logs, setLogs] = useState<StatusUpdateLog[]>(INITIAL_LOGS);
    const [sendingStage, setSendingStage] = useState<GroomingStageKey | null>(
        null,
    );
    const [toast, setToast] = useState<string | null>(null);

    const session =
        sessions.find((item) => item.id === selectedId) ?? sessions[0];
    const activeStage = getStage(session.stage);
    const activeIndex = STAGE_INDEX[session.stage];
    const nextStage = STAGES[activeIndex + 1];
    const deliveredCount = logs.filter(
        (log) => log.status === 'delivered',
    ).length;
    const sessionLogs = logs.filter((log) => log.sessionId === session.id);

    /**
     * Aksi 1-ketuk: kirim tahap baru ke fitur Live Tracking pelanggan.
     * Di produksi ini adalah `POST /live-status` ke API `k4petcare-client`;
     * untuk demo, pengiriman disimulasikan beserta latensinya.
     */
    const handleStageTap = (stage: StageConfig) => {
        if (sendingStage || stage.key === session.stage) return;

        const logId = `${session.id}-${Date.now()}`;
        const sentTime = formatClock(new Date());

        setSendingStage(stage.key);
        setSessions((current) =>
            current.map((item) =>
                item.id === session.id
                    ? { ...item, stage: stage.key, updatedAt: sentTime }
                    : item,
            ),
        );
        setLogs((current) => [
            {
                id: logId,
                sessionId: session.id,
                petName: session.petName,
                stage: stage.key,
                stageLabel: stage.label,
                time: sentTime,
                status: 'sending',
            },
            ...current,
        ]);

        window.setTimeout(() => {
            const latencyMs = Math.round(280 + Math.random() * 260);

            setLogs((current) =>
                current.map((log) =>
                    log.id === logId
                        ? { ...log, status: 'delivered', latencyMs }
                        : log,
                ),
            );
            setSendingStage(null);
            setToast(
                `${session.petName}: simulasi status "${stage.label}" selesai (${latencyMs} ms). Tidak ada notifikasi yang dikirim ke pelanggan.`,
            );
            window.setTimeout(() => setToast(null), 4000);
        }, 700);
    };

    return (
        <EmployeeAppShell>
            <div className="space-y-5">
                {toast ? (
                    <div className="fixed right-6 bottom-6 z-50 max-w-sm animate-in duration-300 slide-in-from-bottom">
                        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 shadow-lg">
                            <CheckCheck
                                className="mt-0.5 size-5 shrink-0 text-emerald-600"
                                aria-hidden="true"
                            />
                            <div>
                                <p className="text-xs font-extrabold text-emerald-950">
                                    Simulasi selesai
                                </p>
                                <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-900">
                                    {toast}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : null}

                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Status grooming
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Simulasikan perubahan tahap grooming untuk melihat
                            pratinjau status pelanggan. Perubahan belum dikirim
                            ke aplikasi pelanggan.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Badge
                            variant="outline"
                            className="w-fit gap-1.5 rounded-lg border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"
                        >
                            <span className="size-1.5 rounded-full bg-amber-500" />
                            Simulasi lokal
                        </Badge>
                        <Badge
                            variant="outline"
                            className="w-fit gap-1.5 rounded-lg border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
                        >
                            <Send
                                className="size-3.5 text-slate-400"
                                aria-hidden="true"
                            />
                            {deliveredCount} simulasi
                        </Badge>
                    </div>
                </header>

                <section
                    aria-label="Pilih sesi grooming aktif"
                    className="grid gap-3 sm:grid-cols-3"
                >
                    {sessions.map((item) => {
                        const itemStage = getStage(item.stage);
                        const isSelected = item.id === session.id;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setSelectedId(item.id)}
                                disabled={sendingStage !== null}
                                aria-pressed={isSelected}
                                className={cn(
                                    'flex items-center gap-3 rounded-xl border p-3 text-left transition-all focus-visible:ring-2 focus-visible:ring-violet-500/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
                                    isSelected
                                        ? 'border-violet-400 bg-violet-50/70 shadow-sm ring-1 ring-violet-400/40'
                                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                                )}
                            >
                                <PetThumbnail session={item} />
                                <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-1.5">
                                        <span className="truncate text-sm font-extrabold text-slate-900">
                                            {item.petName}
                                        </span>
                                        <span className="shrink-0 font-mono text-[9px] font-bold text-slate-400">
                                            {item.id}
                                        </span>
                                    </span>
                                    <span className="mt-0.5 block truncate text-[10px] font-medium text-slate-500">
                                        {item.packageName}
                                    </span>
                                    <span
                                        className={cn(
                                            'mt-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-bold',
                                            isSelected
                                                ? 'bg-violet-600 text-white'
                                                : 'bg-slate-100 text-slate-600',
                                        )}
                                    >
                                        <itemStage.icon
                                            className="size-2.5"
                                            aria-hidden="true"
                                        />
                                        {itemStage.label}
                                    </span>
                                </span>
                            </button>
                        );
                    })}
                </section>

                <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
                    <div className="space-y-5">
                        <Card className="rounded-2xl border border-slate-200/70 bg-white shadow-sm">
                            <CardContent className="p-4 sm:p-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <PetThumbnail session={session} />
                                        <div className="min-w-0">
                                            <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-slate-900">
                                                {session.petName}
                                                <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                                                    {session.species} ·{' '}
                                                    {session.breed}
                                                </span>
                                            </p>
                                            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                                                <User
                                                    className="size-3 shrink-0 text-slate-400"
                                                    aria-hidden="true"
                                                />
                                                {session.ownerName} ·{' '}
                                                {session.ownerPhone}
                                            </p>
                                            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                                                <Clock
                                                    className="size-3 shrink-0 text-slate-400"
                                                    aria-hidden="true"
                                                />
                                                Mulai {session.startedAt} ·
                                                estimasi {session.estimate} WIB
                                            </p>
                                        </div>
                                    </div>

                                    <Badge className="gap-1.5 border-none bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-white">
                                        <Smartphone
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                        Dikirim ke HP{' '}
                                        {session.ownerName.split(' ')[0]}
                                    </Badge>
                                </div>

                                {/* Rail progres tahap aktif */}
                                <div className="mt-4 flex items-center gap-1.5">
                                    {STAGES.map((stage, index) => (
                                        <span
                                            key={stage.key}
                                            className={cn(
                                                'h-1.5 flex-1 rounded-full transition-colors',
                                                index <= activeIndex
                                                    ? 'bg-emerald-500'
                                                    : 'bg-slate-200',
                                            )}
                                            aria-hidden="true"
                                        />
                                    ))}
                                </div>
                                <p className="mt-1.5 text-[10px] font-semibold text-slate-500">
                                    Tahap {activeIndex + 1} dari {STAGES.length}{' '}
                                    ·{' '}
                                    <span className="text-slate-800">
                                        {activeStage.label}
                                    </span>
                                    {nextStage ? (
                                        <span className="text-slate-400">
                                            {' '}
                                            · berikutnya {nextStage.label}
                                        </span>
                                    ) : (
                                        <span className="text-emerald-600">
                                            {' '}
                                            · sesi tuntas
                                        </span>
                                    )}
                                </p>

                                {/* ACTION BAR: 1-ketuk per tahap */}
                                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
                                    {STAGES.map((stage) => {
                                        const index = STAGE_INDEX[stage.key];
                                        const isActive =
                                            stage.key === session.stage;
                                        const isDone = index < activeIndex;
                                        const isSending =
                                            sendingStage === stage.key;
                                        const Icon = stage.icon;

                                        return (
                                            <button
                                                key={stage.key}
                                                type="button"
                                                onClick={() =>
                                                    handleStageTap(stage)
                                                }
                                                disabled={
                                                    sendingStage !== null ||
                                                    isActive
                                                }
                                                aria-current={
                                                    isActive
                                                        ? 'step'
                                                        : undefined
                                                }
                                                aria-label={`Kirim status ${stage.label} untuk ${session.petName}`}
                                                className={cn(
                                                    'group relative flex min-h-[104px] w-full flex-col items-start justify-between gap-2 rounded-xl border-2 p-3 text-left transition-all focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed',
                                                    isActive
                                                        ? stage.activeClass
                                                        : isDone
                                                          ? cn(
                                                                stage.doneClass,
                                                                'hover:brightness-[0.98]',
                                                            )
                                                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-900/20 hover:bg-slate-50',
                                                    sendingStage !== null &&
                                                        !isActive
                                                        ? 'opacity-50'
                                                        : null,
                                                )}
                                            >
                                                <span className="flex w-full items-start justify-between gap-1">
                                                    <span
                                                        className={cn(
                                                            'flex size-9 items-center justify-center rounded-lg',
                                                            isActive
                                                                ? 'bg-white/20 text-white'
                                                                : isDone
                                                                  ? 'bg-white/70 text-emerald-600'
                                                                  : 'bg-slate-100 text-slate-500',
                                                        )}
                                                    >
                                                        {isSending ? (
                                                            <RefreshCw
                                                                className="size-4 animate-spin"
                                                                aria-hidden="true"
                                                            />
                                                        ) : (
                                                            <Icon
                                                                className="size-4"
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                    </span>

                                                    {isActive ? (
                                                        <span className="inline-flex items-center gap-1 rounded-md bg-white/20 px-1.5 py-0.5 text-[8px] font-extrabold tracking-wide text-white uppercase">
                                                            <span className="size-1 animate-pulse rounded-full bg-white" />
                                                            Aktif
                                                        </span>
                                                    ) : isDone ? (
                                                        <span className="inline-flex items-center gap-1 rounded-md bg-white/70 px-1.5 py-0.5 text-[8px] font-extrabold tracking-wide text-emerald-700 uppercase">
                                                            <CheckCircle2
                                                                className="size-2.5"
                                                                aria-hidden="true"
                                                            />
                                                            Simulasi
                                                        </span>
                                                    ) : (
                                                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[8px] font-extrabold tracking-wide text-slate-500 uppercase">
                                                            1-Ketuk
                                                        </span>
                                                    )}
                                                </span>

                                                <span className="w-full">
                                                    <span className="block text-sm leading-tight font-extrabold">
                                                        {stage.label}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'mt-0.5 block text-[10px] leading-tight font-medium',
                                                            isActive
                                                                ? 'text-white/80'
                                                                : isDone
                                                                  ? 'text-slate-600'
                                                                  : 'text-slate-400',
                                                        )}
                                                    >
                                                        {stage.caption}
                                                    </span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2">
                                    <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                                        <Send
                                            className="size-3 text-emerald-600"
                                            aria-hidden="true"
                                        />
                                        Perubahan tahap hanya mengubah pratinjau
                                        di halaman ini.
                                    </p>
                                    <p className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600">
                                        <Timer
                                            className="size-3 text-slate-400"
                                            aria-hidden="true"
                                        />
                                        Terakhir diperbarui {session.updatedAt}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border border-slate-200/70 bg-white shadow-sm">
                            <CardContent className="p-4 sm:p-5">
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                                            <Activity
                                                className="size-4 text-emerald-600"
                                                aria-hidden="true"
                                            />
                                            Riwayat Pengiriman Status
                                        </h2>
                                        <p className="mt-0.5 text-[10px] text-slate-500">
                                            Riwayat simulasi perubahan status di
                                            halaman ini.
                                        </p>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="shrink-0 border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-600"
                                    >
                                        {sessionLogs.length} untuk{' '}
                                        {session.petName}
                                    </Badge>
                                </div>

                                <ul className="mt-3 space-y-2">
                                    {logs.length === 0 ? (
                                        <li className="rounded-lg border border-dashed border-slate-200 px-3 py-6 text-center text-[11px] text-slate-400">
                                            Belum ada status yang dikirim pada
                                            sesi ini.
                                        </li>
                                    ) : (
                                        logs.slice(0, 6).map((log) => (
                                            <li
                                                key={log.id}
                                                className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-white px-3 py-2"
                                            >
                                                <span
                                                    className={cn(
                                                        'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full',
                                                        log.status === 'sending'
                                                            ? 'bg-amber-50 text-amber-600'
                                                            : 'bg-emerald-50 text-emerald-600',
                                                    )}
                                                >
                                                    {log.status ===
                                                    'sending' ? (
                                                        <RefreshCw
                                                            className="size-3.5 animate-spin"
                                                            aria-hidden="true"
                                                        />
                                                    ) : (
                                                        <CheckCheck
                                                            className="size-3.5"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </span>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-xs font-bold text-slate-800">
                                                        {log.petName} ·{' '}
                                                        {log.stageLabel}
                                                    </p>
                                                    <p className="mt-0.5 text-[10px] text-slate-500">
                                                        {log.status ===
                                                        'sending'
                                                            ? `Menjalankan simulasi · ${log.time}`
                                                            : `Simulasi selesai · ${log.time} · ${log.latencyMs} ms`}
                                                    </p>
                                                </div>

                                                <span
                                                    className={cn(
                                                        'shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide uppercase',
                                                        log.status === 'sending'
                                                            ? 'bg-amber-100 text-amber-700'
                                                            : 'bg-emerald-100 text-emerald-700',
                                                    )}
                                                >
                                                    {log.status === 'sending'
                                                        ? 'Memproses'
                                                        : 'Simulasi'}
                                                </span>
                                            </li>
                                        ))
                                    )}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Pratinjau HP pelanggan */}
                    <div className="space-y-4">
                        <div>
                            <p className="mb-2 text-center text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                Pratinjau layar pelanggan
                            </p>

                            <div
                                aria-label={`Pratinjau Live Tracking untuk ${session.petName}`}
                                className="mx-auto w-full max-w-[320px] overflow-hidden rounded-[2rem] border-[7px] border-slate-900 bg-white shadow-xl"
                            >
                                <div className="flex items-center justify-between bg-slate-900 px-4 py-1.5 text-[9px] font-semibold text-white/80">
                                    <span>{PHONE_STATUS_BAR_TIME}</span>
                                    <span className="flex items-center gap-1">
                                        <Signal
                                            className="size-2.5"
                                            aria-hidden="true"
                                        />
                                        <span className="h-1.5 w-4 rounded-sm bg-white/70" />
                                    </span>
                                </div>

                                <div className="bg-gradient-to-br from-emerald-600 to-emerald-500 px-4 pt-3 pb-4 text-white">
                                    <p className="flex items-center gap-1.5 text-[9px] font-bold tracking-wider text-emerald-100 uppercase">
                                        <PawPrint
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                        K4PetCare · Pratinjau status
                                    </p>
                                    <p className="mt-1 text-sm font-extrabold">
                                        {session.petName}
                                    </p>
                                    <p className="text-[10px] text-emerald-100">
                                        {session.packageName}
                                    </p>
                                </div>

                                <div className="space-y-3 p-4">
                                    <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-2.5 py-2">
                                        <span className="text-[9px] font-bold tracking-wide text-emerald-700 uppercase">
                                            Status saat ini
                                        </span>
                                        <span className="text-[10px] font-extrabold text-emerald-800">
                                            {activeStage.customerLabel}
                                        </span>
                                    </div>

                                    <ol className="space-y-2.5">
                                        {STAGES.map((stage, index) => {
                                            const isDone = index < activeIndex;
                                            const isCurrent =
                                                index === activeIndex;
                                            const Icon = stage.icon;

                                            return (
                                                <li
                                                    key={stage.key}
                                                    className="flex items-start gap-2"
                                                >
                                                    <span
                                                        className={cn(
                                                            'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border',
                                                            isDone
                                                                ? 'border-emerald-500 bg-emerald-500 text-white'
                                                                : isCurrent
                                                                  ? 'border-emerald-500 bg-white text-emerald-600 ring-2 ring-emerald-200'
                                                                  : 'border-slate-200 bg-slate-50 text-slate-300',
                                                        )}
                                                    >
                                                        {isDone ? (
                                                            <CheckCircle2
                                                                className="size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        ) : (
                                                            <Icon
                                                                className="size-3"
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                    </span>

                                                    <span className="min-w-0 flex-1">
                                                        <span
                                                            className={cn(
                                                                'block text-[11px] font-extrabold',
                                                                isCurrent
                                                                    ? 'text-emerald-700'
                                                                    : isDone
                                                                      ? 'text-slate-700'
                                                                      : 'text-slate-400',
                                                            )}
                                                        >
                                                            {stage.label}
                                                        </span>
                                                        <span className="block text-[9px] text-slate-400">
                                                            {isCurrent
                                                                ? 'Sedang berlangsung'
                                                                : isDone
                                                                  ? 'Selesai'
                                                                  : 'Menunggu'}
                                                        </span>
                                                    </span>

                                                    {isCurrent ? (
                                                        <span className="mt-1 h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                                                    ) : null}
                                                </li>
                                            );
                                        })}
                                    </ol>

                                    <div className="rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-2">
                                        <p className="flex items-center justify-between text-[9px] font-semibold text-slate-500">
                                            Estimasi selesai
                                            <span className="font-extrabold text-slate-800">
                                                {session.estimate} WIB
                                            </span>
                                        </p>
                                        <p className="mt-0.5 flex items-center justify-between text-[9px] font-semibold text-slate-500">
                                            Groomer
                                            <span className="font-extrabold text-slate-800">
                                                {session.groomerName}
                                            </span>
                                        </p>
                                    </div>

                                    <p className="flex items-start gap-1 text-[9px] leading-relaxed text-slate-400">
                                        <CheckCheck
                                            className="mt-0.5 size-2.5 shrink-0 text-emerald-500"
                                            aria-hidden="true"
                                        />
                                        Pratinjau ini berubah saat tahap
                                        grooming diperbarui.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <Card className="rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-sm">
                            <p className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-wide text-slate-500 uppercase">
                                <Smartphone
                                    className="size-3.5 text-violet-600"
                                    aria-hidden="true"
                                />
                                Integrasi pelanggan
                            </p>
                            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                                Integrasi API diperlukan sebelum status dapat
                                diteruskan ke aplikasi pelanggan.
                            </p>
                        </Card>
                    </div>
                </div>

                <p className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <PawPrint className="size-3" aria-hidden="true" />
                    Sesi demo: pengiriman disimulasikan, status hanya tersimpan
                    di halaman ini. Integrasi layanan pelanggan belum tersedia.
                </p>
            </div>
        </EmployeeAppShell>
    );
}
