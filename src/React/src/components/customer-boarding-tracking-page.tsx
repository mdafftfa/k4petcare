import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import {
    ArrowLeft,
    ArrowUpRight,
    Camera,
    Check,
    Clock3,
    Gamepad2,
    HeartPulse,
    PawPrint,
    Pill,
    Soup,
    Weight,
} from 'lucide-react';

const dailyActivities = [
    {
        time: '08:00 WIB',
        title: 'Makan Pagi',
        description: 'Porsi makan pagi sudah diberikan.',
        icon: Soup,
        complete: true,
    },
    {
        time: '11:00 WIB',
        title: 'Bermain',
        description: 'Mimi bermain dan bergerak aktif bersama pendamping.',
        icon: Gamepad2,
        complete: true,
    },
    {
        time: '15:00 WIB',
        title: 'Vitamin & Cek Suhu',
        description: 'Vitamin diberikan dan suhu tubuh tercatat 38.2°C.',
        icon: Pill,
        complete: true,
    },
];

export function CustomerBoardingTrackingPage() {
    return (
        <div className="min-h-svh bg-[#FEF3C7] text-slate-900">
            <CustomerSidebar activeItem="reservations" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-5xl">
                    <header className="mb-7 sm:mb-9">
                        <Link
                            className="mb-5 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 transition-colors hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                            href="/client-portal/reservations"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Kembali ke reservasi
                        </Link>
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <p className="text-sm font-semibold text-amber-900">
                                    Reservasi #RES-9038
                                </p>
                                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                                    Status Penitipan Mimi
                                </h1>
                                <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                                    Ikuti kabar harian Mimi selama berada di pet
                                    hotel.
                                </p>
                            </div>
                            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3.5 py-2 text-xs font-bold text-emerald-800">
                                <span
                                    className="relative flex size-2.5"
                                    aria-hidden="true"
                                >
                                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#10B981] opacity-50 motion-reduce:animate-none" />
                                    <span className="relative inline-flex size-2.5 rounded-full bg-[#10B981]" />
                                </span>
                                Sedang dititipkan
                            </span>
                        </div>
                    </header>

                    <section
                        aria-labelledby="boarding-pet-title"
                        className="mb-6"
                    >
                        <Card className="overflow-hidden rounded-xl border border-amber-200/80 bg-white shadow-sm">
                            <div className="grid sm:grid-cols-[12rem_1fr]">
                                <div className="relative h-48 bg-amber-50 sm:h-full sm:min-h-52">
                                    <img
                                        alt="Mimi, kucing Anggora berbulu putih"
                                        className="h-full w-full object-cover"
                                        height={320}
                                        src="https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=600&q=85"
                                        width={320}
                                    />
                                    <span className="absolute bottom-3 left-3 flex size-10 items-center justify-center rounded-xl border border-white/70 bg-white/95 text-emerald-800 shadow-sm">
                                        <PawPrint
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </div>
                                <div className="p-5 sm:p-6">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <h2
                                                className="text-2xl font-extrabold tracking-tight text-slate-950"
                                                id="boarding-pet-title"
                                            >
                                                Mimi
                                            </h2>
                                            <p className="mt-1 text-sm font-medium text-slate-600">
                                                Kucing Anggora
                                            </p>
                                        </div>
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900">
                                            <PawPrint
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            Penitipan
                                        </span>
                                    </div>
                                    <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                                        <div className="flex items-center gap-2 text-sm">
                                            <HeartPulse
                                                className="size-4 text-amber-800"
                                                aria-hidden="true"
                                            />
                                            <span className="text-slate-500">
                                                Kondisi
                                            </span>
                                            <span className="ml-auto font-bold text-emerald-800">
                                                Baik
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
                                            <Weight
                                                className="size-4 text-amber-800"
                                                aria-hidden="true"
                                            />
                                            <span className="text-slate-500">
                                                Berat
                                            </span>
                                            <span className="ml-auto font-bold text-slate-900">
                                                4.5 kg
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </section>

                    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                        <section aria-labelledby="daily-activity-title">
                            <div className="mb-4 flex items-end justify-between gap-3">
                                <div>
                                    <h2
                                        className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                        id="daily-activity-title"
                                    >
                                        Aktivitas Harian
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Catatan kegiatan Mimi hari ini.
                                    </p>
                                </div>
                                <span className="shrink-0 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-600">
                                    Hari ini
                                </span>
                            </div>

                            <Card className="rounded-xl border border-amber-200/80 bg-white p-5 shadow-sm sm:p-6">
                                <ol
                                    aria-label="Log aktivitas penitipan Mimi"
                                    className="space-y-0"
                                >
                                    {dailyActivities.map((activity, index) => {
                                        const Icon = activity.icon;
                                        const isLast =
                                            index ===
                                            dailyActivities.length - 1;

                                        return (
                                            <li
                                                className="relative flex gap-4 pb-6 last:pb-0"
                                                key={activity.time}
                                            >
                                                {!isLast && (
                                                    <span
                                                        aria-hidden="true"
                                                        className="absolute top-10 bottom-0 left-5 w-px bg-emerald-200"
                                                    />
                                                )}
                                                <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                                                    <Icon
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <div className="min-w-0 flex-1 pt-0.5">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <h3 className="font-bold text-slate-900">
                                                            {activity.title}
                                                        </h3>
                                                        <time className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                                                            <Clock3
                                                                className="size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                            {activity.time}
                                                        </time>
                                                    </div>
                                                    <p className="mt-1 text-sm leading-6 text-slate-600">
                                                        {activity.description}
                                                    </p>
                                                    {activity.title ===
                                                        'Vitamin & Cek Suhu' && (
                                                        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                                                            <Check
                                                                className="size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                            Suhu normal
                                                        </span>
                                                    )}
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </Card>
                        </section>

                        <section aria-labelledby="room-photo-title">
                            <div className="mb-4">
                                <h2
                                    className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                    id="room-photo-title"
                                >
                                    Kondisi Kamar
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    Dokumentasi tempat Mimi beristirahat.
                                </p>
                            </div>
                            <Card className="rounded-xl border border-amber-200/80 bg-white p-3 shadow-sm sm:p-4">
                                <div
                                    aria-label="Placeholder foto kondisi kamar Mimi"
                                    className="flex aspect-[4/3] flex-col items-center justify-center rounded-lg border-2 border-dashed border-amber-300 bg-[#FFFBEB] px-6 text-center"
                                    role="img"
                                >
                                    <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-amber-800 shadow-sm">
                                        <Camera
                                            className="size-7"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <p className="mt-4 font-bold text-slate-800">
                                        Foto kamar Mimi
                                    </p>
                                    <p className="mt-1 max-w-xs text-sm leading-5 text-slate-500">
                                        Foto kondisi kamar akan ditampilkan di
                                        sini setelah diunggah oleh petugas.
                                    </p>
                                </div>
                                <div className="flex items-center justify-between gap-3 px-2 pt-4 pb-1">
                                    <span className="text-xs font-medium text-slate-500">
                                        Pembaruan foto
                                    </span>
                                    <span className="text-xs font-semibold text-slate-700">
                                        Belum tersedia
                                    </span>
                                </div>
                            </Card>
                        </section>
                    </div>

                    <div className="mt-6 flex flex-col gap-3 border-t border-amber-300/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="max-w-xl text-xs leading-5 text-slate-600">
                            Aktivitas dan kondisi kamar diperbarui oleh petugas
                            selama Mimi menginap.
                        </p>
                        <a
                            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                            href="https://wa.me/6281553935555"
                            target="_blank"
                            rel="noreferrer"
                        >
                            Hubungi klinik
                            <ArrowUpRight
                                className="size-4"
                                aria-hidden="true"
                            />
                        </a>
                    </div>
                </div>
            </main>
        </div>
    );
}
