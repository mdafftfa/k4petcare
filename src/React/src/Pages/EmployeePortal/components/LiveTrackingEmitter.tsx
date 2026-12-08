import {
    Activity,
    Check,
    CheckCheck,
    Clock3,
    Droplets,
    Radio,
    Scissors,
    Send,
    Smartphone,
    Wind,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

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

export type LiveTrackingStage = 'bathing' | 'drying' | 'styling' | 'completed';

export type LiveTrackingEvent = {
    id: string;
    sessionId: string;
    petName: string;
    ownerName: string;
    stage: LiveTrackingStage;
    stageLabel: string;
    customerLabel: string;
    note?: string;
    emittedAt: string;
    simulated: boolean;
};

export type LiveTrackingEmitterProps = {
    sessionId?: string;
    petName?: string;
    ownerName?: string;
    initialStage?: LiveTrackingStage;
    onEmit?: (event: LiveTrackingEvent) => void | Promise<void>;
    className?: string;
};

type StageConfig = {
    id: LiveTrackingStage;
    label: string;
    customerLabel: string;
    icon: LucideIcon;
    color: string;
};

const STAGES: StageConfig[] = [
    {
        id: 'bathing',
        label: 'Mandi',
        customerLabel: 'Sedang dimandikan',
        icon: Droplets,
        color: 'sky',
    },
    {
        id: 'drying',
        label: 'Pengeringan',
        customerLabel: 'Sedang dikeringkan',
        icon: Wind,
        color: 'indigo',
    },
    {
        id: 'styling',
        label: 'Cukur / Styling',
        customerLabel: 'Sedang dicukur & di-styling',
        icon: Scissors,
        color: 'violet',
    },
    {
        id: 'completed',
        label: 'Selesai',
        customerLabel: 'Selesai — siap diambil',
        icon: Check,
        color: 'emerald',
    },
];

const STAGE_STYLES: Record<
    StageConfig['color'],
    { selected: string; icon: string }
> = {
    sky: {
        selected: 'border-sky-300 bg-sky-50 text-sky-900 ring-sky-200',
        icon: 'bg-sky-100 text-sky-700',
    },
    indigo: {
        selected:
            'border-indigo-300 bg-indigo-50 text-indigo-900 ring-indigo-200',
        icon: 'bg-indigo-100 text-indigo-700',
    },
    violet: {
        selected:
            'border-violet-300 bg-violet-50 text-violet-900 ring-violet-200',
        icon: 'bg-violet-100 text-violet-700',
    },
    emerald: {
        selected:
            'border-emerald-300 bg-emerald-50 text-emerald-900 ring-emerald-200',
        icon: 'bg-emerald-100 text-emerald-700',
    },
};

const SIMULATED_DELIVERY_MS = 650;
const LIVE_TRACKING_EVENT = 'k4petcare:live-tracking';
const LIVE_TRACKING_CHANNEL = 'k4petcare:live-tracking';

function getStage(stageId: LiveTrackingStage) {
    return STAGES.find((stage) => stage.id === stageId) ?? STAGES[0];
}

function formatTime(date: Date) {
    return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}

export function LiveTrackingEmitter({
    sessionId = 'GRM-3105',
    petName = 'Gery',
    ownerName = 'Rudi Hadi',
    initialStage = 'drying',
    onEmit,
    className,
}: LiveTrackingEmitterProps) {
    const [selectedStage, setSelectedStage] =
        useState<LiveTrackingStage>(initialStage);
    const [currentStage, setCurrentStage] =
        useState<LiveTrackingStage>(initialStage);
    const [note, setNote] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [latestEvent, setLatestEvent] = useState<LiveTrackingEvent | null>(
        null,
    );
    const [history, setHistory] = useState<LiveTrackingEvent[]>([]);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        setSelectedStage(initialStage);
        setCurrentStage(initialStage);
    }, [sessionId, initialStage]);

    useEffect(() => {
        return () => {
            if (timerRef.current !== null)
                window.clearTimeout(timerRef.current);
        };
    }, []);

    const emitStage = async () => {
        if (sending) return;
        setSending(true);
        setError(null);

        const stage = getStage(selectedStage);
        const event: LiveTrackingEvent = {
            id: `${sessionId}-${Date.now()}`,
            sessionId,
            petName,
            ownerName,
            stage: stage.id,
            stageLabel: stage.label,
            customerLabel: stage.customerLabel,
            ...(note.trim() ? { note: note.trim() } : {}),
            emittedAt: new Date().toISOString(),
            simulated: !onEmit,
        };

        try {
            if (onEmit) {
                await onEmit(event);
            } else {
                await new Promise<void>((resolve) => {
                    timerRef.current = window.setTimeout(
                        resolve,
                        SIMULATED_DELIVERY_MS,
                    );
                });
                timerRef.current = null;
            }

            window.dispatchEvent(
                new CustomEvent(LIVE_TRACKING_EVENT, { detail: event }),
            );
            if ('BroadcastChannel' in window) {
                const channel = new BroadcastChannel(LIVE_TRACKING_CHANNEL);
                channel.postMessage(event);
                channel.close();
            }

            setCurrentStage(selectedStage);
            setLatestEvent(event);
            setHistory((current) => [event, ...current].slice(0, 5));
            setNote('');
        } catch (emitError) {
            setError(
                emitError instanceof Error
                    ? emitError.message
                    : 'Status gagal dikirim. Silakan coba lagi.',
            );
        } finally {
            setSending(false);
            timerRef.current = null;
        }
    };

    const activeStage = getStage(currentStage);
    const ActiveIcon = activeStage.icon;

    return (
        <Card
            className={cn(
                'overflow-hidden rounded-2xl border-slate-200 shadow-sm',
                className,
            )}
        >
            <CardHeader className="border-b border-slate-100 px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
                            <Radio
                                className="size-4 text-violet-600"
                                aria-hidden="true"
                            />
                            Simulator Live Tracking
                        </CardTitle>
                        <CardDescription className="mt-1 text-xs leading-relaxed">
                            Uji event pembaruan status perawatan yang diterima
                            aplikasi pelanggan.
                        </CardDescription>
                    </div>
                    <Badge
                        variant="outline"
                        className={cn(
                            'shrink-0 gap-1.5',
                            onEmit
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-amber-200 bg-amber-50 text-amber-800',
                        )}
                    >
                        <span
                            className={cn(
                                'size-1.5 rounded-full',
                                onEmit ? 'bg-emerald-500' : 'bg-amber-500',
                            )}
                            aria-hidden="true"
                        />
                        {onEmit ? 'Transport aktif' : 'Mode simulasi'}
                    </Badge>
                </div>
            </CardHeader>

            <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
                            <Smartphone className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-slate-900">
                                {petName} · {ownerName}
                            </p>
                            <p className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
                                Sesi {sessionId}
                            </p>
                        </div>
                    </div>
                    <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                        <ActiveIcon
                            className="size-3.5 text-violet-600"
                            aria-hidden="true"
                        />
                        {activeStage.label}
                    </span>
                </div>

                <fieldset disabled={sending}>
                    <legend className="mb-2 text-xs font-bold text-slate-700">
                        Pilih status perawatan
                    </legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {STAGES.map((stage) => {
                            const Icon = stage.icon;
                            const selected = stage.id === selectedStage;
                            return (
                                <button
                                    type="button"
                                    key={stage.id}
                                    aria-pressed={selected}
                                    onClick={() => setSelectedStage(stage.id)}
                                    className={cn(
                                        'flex min-h-[76px] flex-col items-start justify-between rounded-xl border p-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-violet-500/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
                                        selected
                                            ? cn(
                                                  'ring-1',
                                                  STAGE_STYLES[stage.color]
                                                      .selected,
                                              )
                                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'flex size-7 items-center justify-center rounded-lg',
                                            selected
                                                ? STAGE_STYLES[stage.color].icon
                                                : 'bg-slate-100 text-slate-500',
                                        )}
                                    >
                                        <Icon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="mt-2 text-[10px] leading-tight font-bold">
                                        {stage.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </fieldset>

                <div>
                    <label
                        htmlFor={`live-tracking-note-${sessionId}`}
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                        Catatan untuk timeline pelanggan{' '}
                        <span className="font-normal text-slate-400">
                            (opsional)
                        </span>
                    </label>
                    <textarea
                        id={`live-tracking-note-${sessionId}`}
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                        disabled={sending}
                        maxLength={240}
                        rows={2}
                        placeholder="Contoh: proses pengeringan berlangsung dengan handuk hangat."
                        className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-xs leading-relaxed text-slate-800 transition outline-none placeholder:text-slate-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/15 disabled:bg-slate-50"
                    />
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                            Tampilan di aplikasi pelanggan
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <Activity
                                className="size-3.5 text-violet-600"
                                aria-hidden="true"
                            />
                            {getStage(selectedStage).customerLabel}
                        </p>
                    </div>
                    <Button
                        type="button"
                        disabled={sending}
                        onClick={() => void emitStage()}
                        className="shrink-0 gap-2 bg-[#10B981] text-white hover:bg-emerald-600"
                    >
                        {sending ? (
                            <Clock3
                                className="size-4 animate-pulse"
                                aria-hidden="true"
                            />
                        ) : (
                            <Send className="size-4" aria-hidden="true" />
                        )}
                        {sending
                            ? 'Mengirim status...'
                            : 'Kirim status simulasi'}
                    </Button>
                </div>

                {error ? (
                    <p
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                    >
                        {error}
                    </p>
                ) : null}

                {latestEvent ? (
                    <div
                        role="status"
                        className={cn(
                            'rounded-xl border px-3 py-2.5',
                            latestEvent.simulated
                                ? 'border-amber-200 bg-amber-50/70'
                                : 'border-emerald-200 bg-emerald-50/70',
                        )}
                    >
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                            <CheckCheck
                                className={cn(
                                    'size-3.5',
                                    latestEvent.simulated
                                        ? 'text-amber-700'
                                        : 'text-emerald-700',
                                )}
                                aria-hidden="true"
                            />
                            {latestEvent.simulated
                                ? 'Event simulasi diterbitkan'
                                : 'Status berhasil dikirim'}
                            <span className="ml-auto font-mono text-[10px] font-medium text-slate-500">
                                {formatTime(new Date(latestEvent.emittedAt))}
                            </span>
                        </p>
                        <p className="mt-1 text-[10px] leading-relaxed text-slate-600">
                            {latestEvent.customerLabel} · sesi{' '}
                            {latestEvent.sessionId}
                        </p>
                        {latestEvent.simulated ? (
                            <p className="mt-1 text-[9px] leading-relaxed text-amber-800">
                                Hanya dikirim ke event browser /
                                BroadcastChannel; aplikasi pelanggan tidak
                                menerima data produksi tanpa handler transport.
                            </p>
                        ) : null}
                    </div>
                ) : null}

                {history.length > 0 ? (
                    <section aria-label="Riwayat event simulator">
                        <h3 className="mb-2 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                            Event terakhir
                        </h3>
                        <ul className="space-y-1.5">
                            {history.map((event) => (
                                <li
                                    key={event.id}
                                    className="flex items-center justify-between gap-2 text-[10px]"
                                >
                                    <span className="min-w-0 truncate font-medium text-slate-600">
                                        {event.petName} · {event.stageLabel}
                                    </span>
                                    <span className="shrink-0 font-mono text-slate-400">
                                        {formatTime(new Date(event.emittedAt))}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}
            </CardContent>
        </Card>
    );
}

export default LiveTrackingEmitter;
