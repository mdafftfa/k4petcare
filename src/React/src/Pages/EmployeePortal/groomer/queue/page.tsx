import {
    Activity,
    CheckCircle2,
    Clock,
    GripVertical,
    PawPrint,
    PlayCircle,
    RotateCcw,
    Scissors,
    Search,
    StickyNote,
    Undo2,
    User,
    type LucideIcon,
} from 'lucide-react';
import { useMemo, useState, type DragEvent } from 'react';

import { EmployeeAppShell } from '@/Pages/EmployeePortal/components/EmployeeAppShell';
import { PetProfileCard } from '@/Pages/EmployeePortal/components/PetProfileCard';
import { Badge } from '@/admin-ui/badge';
import { Button } from '@/admin-ui/button';
import { Card, CardContent } from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';
import { cn } from '@/lib/utils';

export type GroomingStatus = 'pending' | 'in_progress' | 'completed';

export interface GroomingOrder {
    /** Kode pemesanan grooming dari portal pelanggan `k4petcare-client`. */
    id: string;
    petName: string;
    petSpecies: string;
    petBreed: string;
    petPhotoUrl: string;
    photoFallbackClass: string;
    /** Jenis paket grooming yang dipesan pelanggan. */
    packageName: string;
    packageDuration: string;
    ownerName: string;
    ownerPhone: string;
    /** Catatan khusus dari pemilik hewan. */
    ownerNote: string;
    groomerName: string;
    scheduledTime: string;
    status: GroomingStatus;
    startedAt?: string;
    completedAt?: string;
}

type ColumnConfig = {
    id: GroomingStatus;
    title: string;
    english: string;
    description: string;
    icon: LucideIcon;
    iconClass: string;
    dotClass: string;
    emptyTitle: string;
    emptyHint: string;
};

const COLUMNS: ColumnConfig[] = [
    {
        id: 'pending',
        title: 'Menunggu',
        english: 'Pending',
        description: 'Sudah check-in, belum masuk meja grooming.',
        icon: Clock,
        iconClass: 'bg-amber-100 text-amber-700',
        dotClass: 'bg-amber-500',
        emptyTitle: 'Tidak ada antrean',
        emptyHint: 'Semua hewan sudah mulai dikerjakan groomer.',
    },
    {
        id: 'in_progress',
        title: 'Sedang Dikerjakan',
        english: 'In Progress',
        description: 'Hewan sedang berada di meja grooming.',
        icon: PlayCircle,
        iconClass: 'bg-sky-100 text-sky-700',
        dotClass: 'bg-sky-500',
        emptyTitle: 'Belum ada sesi aktif',
        emptyHint: 'Tarik kartu dari kolom Menunggu untuk memulai sesi.',
    },
    {
        id: 'completed',
        title: 'Selesai & Siap Diambil',
        english: 'Completed',
        description: 'Grooming tuntas, menunggu diambil pemilik.',
        icon: CheckCircle2,
        iconClass: 'bg-emerald-100 text-emerald-700',
        dotClass: 'bg-emerald-500',
        emptyTitle: 'Belum ada yang selesai',
        emptyHint: 'Sesi yang tuntas akan muncul di kolom ini.',
    },
];

const INITIAL_ORDERS: GroomingOrder[] = [
    {
        id: 'GRM-3101',
        petName: 'Mochi',
        petSpecies: 'Kucing',
        petBreed: 'Persian Blue',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-amber-100 text-amber-800',
        packageName: 'Full Grooming Cat',
        packageDuration: '90 mnt',
        ownerName: 'Budi Santoso',
        ownerPhone: '0812-3456-7890',
        ownerNote:
            'Mochi takut suara hair dryer, tolong dikeringkan pakai handuk dulu ya.',
        groomerName: 'Sinta',
        scheduledTime: '09.00',
        status: 'pending',
    },
    {
        id: 'GRM-3102',
        petName: 'Bella',
        petSpecies: 'Anjing',
        petBreed: 'Golden Retriever',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-rose-100 text-rose-800',
        packageName: 'Bath & Blow Dry Large',
        packageDuration: '75 mnt',
        ownerName: 'Siti Rahma',
        ownerPhone: '0819-8765-4321',
        ownerNote:
            'Ada luka kecil di kaki belakang, hindari area itu saat disikat.',
        groomerName: 'Dimas',
        scheduledTime: '09.30',
        status: 'pending',
    },
    {
        id: 'GRM-3103',
        petName: 'Kiko',
        petSpecies: 'Kelinci',
        petBreed: 'Angora',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-sky-100 text-sky-800',
        packageName: 'Bunny Spa & Nail Trim',
        packageDuration: '45 mnt',
        ownerName: 'Dewi Lestari',
        ownerPhone: '0856-1122-3344',
        ownerNote:
            'Sensitif di bagian telinga, bersihkan pakai kapas lembut dan jangan ditekan.',
        groomerName: 'Sinta',
        scheduledTime: '10.15',
        status: 'pending',
    },
    {
        id: 'GRM-3104',
        petName: 'Chiko',
        petSpecies: 'Anjing',
        petBreed: 'Pomeranian',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-violet-100 text-violet-800',
        packageName: 'Full Grooming Small',
        packageDuration: '60 mnt',
        ownerName: 'Indah Permata',
        ownerPhone: '0811-2233-4455',
        ownerNote:
            'Minta potongan teddy cut, bagian badan jangan terlalu pendek.',
        groomerName: 'Dimas',
        scheduledTime: '10.45',
        status: 'pending',
    },
    {
        id: 'GRM-3105',
        petName: 'Gery',
        petSpecies: 'Kucing',
        petBreed: 'British Shorthair',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-emerald-100 text-emerald-800',
        packageName: 'Medicated Bath (Flea Treatment)',
        packageDuration: '70 mnt',
        ownerName: 'Rudi Hadi',
        ownerPhone: '0877-5566-7788',
        ownerNote:
            'Sedang perawatan kutu dari dokter hewan, wajib pakai sampo medis.',
        groomerName: 'Sinta',
        scheduledTime: '08.30',
        status: 'in_progress',
        startedAt: '08.45',
    },
    {
        id: 'GRM-3106',
        petName: 'Luna',
        petSpecies: 'Kucing',
        petBreed: 'Domestic Shorthair',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-slate-100 text-slate-700',
        packageName: 'Kitten Grooming Package',
        packageDuration: '40 mnt',
        ownerName: 'Andi Wijaya',
        ownerPhone: '0899-8877-6655',
        ownerNote:
            'Luna baru pertama kali grooming, mohon ditangani perlahan dan banyak diajak bicara.',
        groomerName: 'Dimas',
        scheduledTime: '09.00',
        status: 'in_progress',
        startedAt: '09.10',
    },
    {
        id: 'GRM-3107',
        petName: 'Coco',
        petSpecies: 'Anjing',
        petBreed: 'Toy Poodle',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-amber-100 text-amber-800',
        packageName: 'Full Grooming + Styling',
        packageDuration: '120 mnt',
        ownerName: 'Maya Anggraini',
        ownerPhone: '0813-4455-6677',
        ownerNote:
            'Gaya Asian fusion, bagian telinga dibiarkan agak panjang dan bulat.',
        groomerName: 'Sinta',
        scheduledTime: '08.00',
        status: 'completed',
        startedAt: '08.05',
        completedAt: '09.55',
    },
    {
        id: 'GRM-3108',
        petName: 'Snowy',
        petSpecies: 'Kucing',
        petBreed: 'Ragdoll',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-sky-100 text-sky-800',
        packageName: 'Bath & De-shedding',
        packageDuration: '60 mnt',
        ownerName: 'Hendra Kusuma',
        ownerPhone: '0821-9988-7766',
        ownerNote:
            'Bulu rontoknya banyak, tolong disisir sampai tidak ada bulu mati yang tertinggal.',
        groomerName: 'Dimas',
        scheduledTime: '08.15',
        status: 'completed',
        startedAt: '08.20',
        completedAt: '09.15',
    },
    {
        id: 'GRM-3109',
        petName: 'Bruno',
        petSpecies: 'Anjing',
        petBreed: 'Beagle',
        petPhotoUrl:
            'https://images.unsplash.com/photo-1530281700549-e82e7bf110d6?auto=format&fit=crop&w=160&h=160&q=60',
        photoFallbackClass: 'bg-orange-100 text-orange-800',
        packageName: 'Bath & Nail Trim',
        packageDuration: '50 mnt',
        ownerName: 'Fitri Handayani',
        ownerPhone: '0857-1234-9876',
        ownerNote:
            'Bruno suka kabur kalau tali dilepas, pastikan pintu ruang grooming tertutup.',
        groomerName: 'Sinta',
        scheduledTime: '08.45',
        status: 'completed',
        startedAt: '08.50',
        completedAt: '09.35',
    },
];

function formatClock(date: Date) {
    return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function GroomingCard({
    order,
    isDragging,
    onMove,
    onDragStart,
    onDragEnd,
}: {
    order: GroomingOrder;
    isDragging: boolean;
    onMove: (orderId: string, status: GroomingStatus) => void;
    onDragStart: (event: DragEvent<HTMLElement>, orderId: string) => void;
    onDragEnd: () => void;
}) {
    const timing =
        order.status === 'completed' && order.completedAt
            ? `Selesai ${order.completedAt}`
            : order.status === 'in_progress' && order.startedAt
              ? `Mulai ${order.startedAt}`
              : `${order.scheduledTime} WIB`;

    return (
        <article
            draggable
            onDragStart={(event) => onDragStart(event, order.id)}
            onDragEnd={onDragEnd}
            aria-label={`${order.petName}, ${order.packageName}, status ${order.status}`}
            className={cn(
                'group cursor-grab rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all hover:border-slate-300 hover:shadow-md active:cursor-grabbing',
                isDragging && 'rotate-1 opacity-50',
            )}
        >
            <div className="mb-3 flex items-center justify-between gap-2">
                <span className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-500">
                    {order.id}
                </span>
                <p className="flex min-w-0 items-center gap-1 text-[10px] font-semibold text-slate-600">
                    <Clock
                        className="size-3 shrink-0 text-slate-400"
                        aria-hidden="true"
                    />
                    <span className="truncate">{timing}</span>
                    {order.status === 'completed' && order.startedAt ? (
                        <span className="shrink-0 font-normal text-slate-400">
                            · mulai {order.startedAt}
                        </span>
                    ) : null}
                </p>
            </div>

            <PetProfileCard
                compact
                petName={order.petName}
                species={order.petSpecies}
                breed={order.petBreed}
                photoUrl={order.petPhotoUrl}
                ownerName={order.ownerName}
                ownerPhone={order.ownerPhone}
                className="border-slate-100 bg-slate-50/50 p-2.5"
            />

            <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-violet-100 bg-violet-50/70 px-2 py-1.5">
                <Scissors
                    className="size-3.5 shrink-0 text-violet-600"
                    aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate text-[11px] font-bold text-violet-950">
                    {order.packageName}
                </span>
                <span className="shrink-0 text-[10px] font-semibold text-violet-700">
                    {order.packageDuration}
                </span>
            </div>

            <div className="mt-2 rounded-lg border border-amber-100 bg-amber-50/60 p-2">
                <p className="flex items-center gap-1 text-[9px] font-bold tracking-wide text-amber-700 uppercase">
                    <StickyNote className="size-3" aria-hidden="true" />
                    Catatan Khusus Pemilik
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-amber-950">
                    &ldquo;{order.ownerNote}&rdquo;
                </p>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-slate-500">
                <span className="flex min-w-0 items-center gap-1">
                    <User
                        className="size-3 shrink-0 text-slate-400"
                        aria-hidden="true"
                    />
                    <span className="truncate">{order.ownerName}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 font-semibold text-slate-600">
                    <PawPrint
                        className="size-3 text-slate-400"
                        aria-hidden="true"
                    />
                    {order.groomerName}
                </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                <GripVertical
                    className="size-3.5 shrink-0 text-slate-300 transition-colors group-hover:text-slate-400"
                    aria-hidden="true"
                />

                {order.status === 'pending' ? (
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => onMove(order.id, 'in_progress')}
                        className="h-8 gap-1 bg-[#10B981] text-[11px] font-bold text-white hover:bg-[#0f9f6f]"
                    >
                        <PlayCircle className="size-3.5" aria-hidden="true" />
                        Mulai Grooming
                    </Button>
                ) : null}

                {order.status === 'in_progress' ? (
                    <>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => onMove(order.id, 'completed')}
                            className="h-8 gap-1 bg-[#10B981] text-[11px] font-bold text-white hover:bg-[#0f9f6f]"
                        >
                            <CheckCircle2
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Selesai &amp; Siap Diambil
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onMove(order.id, 'pending')}
                            className="h-8 gap-1 px-2 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                        >
                            <Undo2 className="size-3.5" aria-hidden="true" />
                            Batalkan
                        </Button>
                    </>
                ) : null}

                {order.status === 'completed' ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onMove(order.id, 'in_progress')}
                        className="h-8 gap-1 border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                    >
                        <Undo2 className="size-3.5" aria-hidden="true" />
                        Buka Kembali
                    </Button>
                ) : null}
            </div>
        </article>
    );
}

const SUMMARY_TONES = {
    slate: 'bg-slate-100 text-slate-600',
    amber: 'bg-amber-50 text-amber-600',
    sky: 'bg-sky-50 text-sky-600',
    emerald: 'bg-emerald-50 text-emerald-600',
} as const;

export default function GroomerQueueBoard() {
    const [orders, setOrders] = useState<GroomingOrder[]>(INITIAL_ORDERS);
    const [searchQuery, setSearchQuery] = useState('');
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [dragOverColumn, setDragOverColumn] = useState<GroomingStatus | null>(
        null,
    );
    const [toast, setToast] = useState<string | null>(null);

    const filteredOrders = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return orders;

        return orders.filter((order) =>
            [
                order.petName,
                order.petBreed,
                order.petSpecies,
                order.packageName,
                order.ownerName,
                order.id,
            ].some((field) => field.toLowerCase().includes(query)),
        );
    }, [orders, searchQuery]);

    const counts = useMemo(
        () => ({
            total: orders.length,
            pending: orders.filter((order) => order.status === 'pending')
                .length,
            inProgress: orders.filter((order) => order.status === 'in_progress')
                .length,
            completed: orders.filter((order) => order.status === 'completed')
                .length,
        }),
        [orders],
    );

    const summary = [
        {
            label: 'Total Sesi Hari Ini',
            value: counts.total,
            hint: 'pemesanan k4petcare-client',
            icon: PawPrint,
            tone: SUMMARY_TONES.slate,
        },
        {
            label: 'Menunggu',
            value: counts.pending,
            hint: 'belum masuk meja',
            icon: Clock,
            tone: SUMMARY_TONES.amber,
        },
        {
            label: 'Sedang Dikerjakan',
            value: counts.inProgress,
            hint: 'sesi aktif groomer',
            icon: PlayCircle,
            tone: SUMMARY_TONES.sky,
        },
        {
            label: 'Siap Diambil',
            value: counts.completed,
            hint: 'selesai hari ini',
            icon: CheckCircle2,
            tone: SUMMARY_TONES.emerald,
        },
    ];

    const handleMove = (orderId: string, status: GroomingStatus) => {
        const target = orders.find((order) => order.id === orderId);
        if (!target || target.status === status) return;

        const stamp = formatClock(new Date());

        setOrders((current) =>
            current.map((order) => {
                if (order.id !== orderId) return order;

                if (status === 'pending') {
                    return {
                        ...order,
                        status,
                        startedAt: undefined,
                        completedAt: undefined,
                    };
                }

                if (status === 'in_progress') {
                    return {
                        ...order,
                        status,
                        startedAt: order.startedAt ?? stamp,
                        completedAt: undefined,
                    };
                }

                return { ...order, status, completedAt: stamp };
            }),
        );

        setToast(
            status === 'in_progress'
                ? `${target.petName} mulai dikerjakan oleh ${target.groomerName}. Status live tracker diperbarui.`
                : status === 'completed'
                  ? `${target.petName} selesai. Status "Siap Diambil" dikirim ke pemilik (${target.ownerName}).`
                  : `${target.petName} dikembalikan ke antrean menunggu.`,
        );

        window.setTimeout(() => setToast(null), 4000);
    };

    const handleDragStart = (
        event: DragEvent<HTMLElement>,
        orderId: string,
    ) => {
        setDraggingId(orderId);
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', orderId);
    };

    const handleDrop = (
        event: DragEvent<HTMLElement>,
        status: GroomingStatus,
    ) => {
        event.preventDefault();
        const orderId = event.dataTransfer.getData('text/plain') || draggingId;
        setDragOverColumn(null);
        setDraggingId(null);

        if (orderId) handleMove(orderId, status);
    };

    const handleReset = () => {
        setOrders(INITIAL_ORDERS);
        setSearchQuery('');
        setToast('Papan grooming dikembalikan ke data antrean awal hari ini.');
        window.setTimeout(() => setToast(null), 4000);
    };

    return (
        <EmployeeAppShell>
            <div className="space-y-5">
                {toast ? (
                    <div className="fixed right-6 bottom-6 z-50 max-w-sm animate-in duration-300 slide-in-from-bottom">
                        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 shadow-lg">
                            <CheckCircle2
                                className="mt-0.5 size-5 shrink-0 text-emerald-600"
                                aria-hidden="true"
                            />
                            <div>
                                <p className="text-xs font-extrabold text-emerald-950">
                                    Papan Grooming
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
                            Antrean grooming
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Pantau sesi hari ini dan perbarui status grooming
                            dengan memindahkan kartu antar kolom.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Badge
                            variant="outline"
                            className="w-fit gap-1.5 rounded-lg border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
                        >
                            <Activity
                                className="size-3.5 text-slate-500"
                                aria-hidden="true"
                            />
                            Data contoh
                        </Badge>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleReset}
                            className="h-8 gap-1.5 border-slate-200 bg-white text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            <RotateCcw
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Reset Papan
                        </Button>
                    </div>
                </header>

                <section
                    aria-label="Ringkasan pengerjaan grooming hari ini"
                    className="grid grid-cols-2 gap-3 lg:grid-cols-4"
                >
                    {summary.map((item) => {
                        const Icon = item.icon;

                        return (
                            <Card
                                key={item.label}
                                className="rounded-xl border border-slate-200/70 bg-white p-3.5 shadow-sm"
                            >
                                <CardContent className="flex items-center gap-3 p-0">
                                    <span
                                        className={cn(
                                            'flex size-9 shrink-0 items-center justify-center rounded-lg',
                                            item.tone,
                                        )}
                                    >
                                        <Icon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-[10px] font-bold tracking-wide text-slate-500 uppercase">
                                            {item.label}
                                        </p>
                                        <p className="flex items-baseline gap-1.5">
                                            <span className="text-xl font-extrabold text-slate-950 tabular-nums">
                                                {item.value}
                                            </span>
                                            <span className="truncate text-[10px] text-slate-400">
                                                {item.hint}
                                            </span>
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </section>

                <div className="flex flex-col gap-3 rounded-xl border border-slate-200/70 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-xs">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                        />
                        <Input
                            type="search"
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                            placeholder="Cari hewan, pemilik, atau paket..."
                            aria-label="Cari sesi grooming"
                            className="h-9 rounded-lg border-slate-200 pl-9 text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                        />
                    </div>

                    <p className="text-[11px] font-medium text-slate-500">
                        Menampilkan{' '}
                        <span className="font-bold text-slate-800">
                            {filteredOrders.length}
                        </span>{' '}
                        dari {orders.length} sesi · tarik kartu ke kolom lain
                        untuk mengubah status
                    </p>
                </div>

                <div className="grid items-start gap-4 lg:grid-cols-3">
                    {COLUMNS.map((column) => {
                        const Icon = column.icon;
                        const columnOrders = filteredOrders.filter(
                            (order) => order.status === column.id,
                        );
                        const isDragOver = dragOverColumn === column.id;

                        return (
                            <section
                                key={column.id}
                                aria-label={`Kolom ${column.title} (${column.english})`}
                                onDragOver={(event) => {
                                    event.preventDefault();
                                    event.dataTransfer.dropEffect = 'move';
                                    if (dragOverColumn !== column.id)
                                        setDragOverColumn(column.id);
                                }}
                                onDragLeave={(event) => {
                                    if (
                                        event.currentTarget.contains(
                                            event.relatedTarget as Node,
                                        )
                                    ) {
                                        return;
                                    }
                                    setDragOverColumn((current) =>
                                        current === column.id ? null : current,
                                    );
                                }}
                                onDrop={(event) => handleDrop(event, column.id)}
                                className={cn(
                                    'flex flex-col rounded-2xl border p-3 transition-colors',
                                    isDragOver
                                        ? 'border-emerald-400 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                                        : 'border-slate-200 bg-slate-100/60',
                                )}
                            >
                                <header className="flex items-start justify-between gap-2 px-0.5 pb-2">
                                    <div className="flex min-w-0 items-start gap-2">
                                        <span
                                            className={cn(
                                                'flex size-8 shrink-0 items-center justify-center rounded-lg',
                                                column.iconClass,
                                            )}
                                        >
                                            <Icon
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div className="min-w-0">
                                            <h2 className="flex flex-wrap items-baseline gap-1.5 text-sm font-extrabold text-slate-900">
                                                {column.title}
                                                <span className="text-[9px] font-semibold tracking-wide text-slate-400 uppercase">
                                                    {column.english}
                                                </span>
                                            </h2>
                                            <p className="mt-0.5 text-[10px] leading-tight text-slate-500">
                                                {column.description}
                                            </p>
                                        </div>
                                    </div>

                                    <Badge
                                        variant="outline"
                                        className="shrink-0 gap-1 border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600"
                                    >
                                        <span
                                            className={cn(
                                                'size-1.5 rounded-full',
                                                column.dotClass,
                                            )}
                                            aria-hidden="true"
                                        />
                                        {columnOrders.length}
                                    </Badge>
                                </header>

                                <div className="min-h-[180px] space-y-3">
                                    {columnOrders.length === 0 ? (
                                        <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white/60 px-4 py-8 text-center">
                                            <span className="flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                                <Icon
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <p className="text-xs font-bold text-slate-600">
                                                {column.emptyTitle}
                                            </p>
                                            <p className="max-w-[220px] text-[10px] leading-relaxed text-slate-400">
                                                {column.emptyHint}
                                            </p>
                                        </div>
                                    ) : (
                                        columnOrders.map((order) => (
                                            <GroomingCard
                                                key={order.id}
                                                order={order}
                                                isDragging={
                                                    draggingId === order.id
                                                }
                                                onMove={handleMove}
                                                onDragStart={handleDragStart}
                                                onDragEnd={() => {
                                                    setDraggingId(null);
                                                    setDragOverColumn(null);
                                                }}
                                            />
                                        ))
                                    )}
                                </div>
                            </section>
                        );
                    })}
                </div>

                <p className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <PawPrint className="size-3" aria-hidden="true" />
                    Sumber data: pemesanan grooming pelanggan k4petcare-client.
                    Perubahan status kartu hanya tersimpan selama sesi demo ini.
                </p>
            </div>
        </EmployeeAppShell>
    );
}
