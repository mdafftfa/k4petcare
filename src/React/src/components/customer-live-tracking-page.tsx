import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import {
    ArrowLeft,
    ArrowUpRight,
    Bath,
    CalendarDays,
    Check,
    Clock3,
    PawPrint,
    Scissors,
    Sparkles,
    Weight,
} from 'lucide-react';

const timeline = [
    {
        title: 'Check-in di klinik',
        description: 'Mimi sudah diterima oleh tim K4PETCARE',
        time: '10:00',
        status: 'complete',
        icon: PawPrint,
    },
    {
        title: 'Proses Mandi & Treatment',
        description: 'Groomer sedang mengeringkan bulu',
        time: '10:25',
        status: 'active',
        icon: Bath,
    },
    {
        title: 'Finishing & siap dijemput',
        description: 'Menyisir bulu dan pemeriksaan akhir',
        time: 'Berikutnya',
        status: 'upcoming',
        icon: Sparkles,
    },
] as const;

export function CustomerLiveTrackingPage() {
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
                                    Reservasi #RES-8821
                                </p>
                                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                                    Status Grooming Mimi
                                </h1>
                                <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                                    Lihat perkembangan perawatan Mimi secara
                                    langsung.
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
                                Sedang berlangsung
                            </span>
                        </div>
                    </header>

                    <section aria-labelledby="pet-info-title" className="mb-6">
                        <Card className="overflow-hidden rounded-2xl border border-amber-200/80 bg-white p-0 shadow-sm">
                            <div className="grid grid-cols-[6.25rem_minmax(0,1fr)] sm:grid-cols-[9rem_minmax(0,1fr)]">
                                <div className="relative min-h-36 overflow-hidden bg-amber-50 sm:min-h-44">
                                    <img
                                        alt="Mimi, kucing Anggora berbulu putih"
                                        className="absolute inset-0 size-full object-cover"
                                        height={320}
                                        src="https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=600&q=85"
                                        width={320}
                                    />
                                    <span className="absolute bottom-2 left-2 flex size-8 items-center justify-center rounded-lg border border-white/70 bg-white/95 text-emerald-800 shadow-sm sm:bottom-3 sm:left-3 sm:size-9">
                                        <PawPrint
                                            className="size-4 sm:size-[1.125rem]"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </div>
                                <div className="flex min-w-0 flex-col justify-center p-3.5 sm:p-5">
                                    <div className="flex items-start justify-between gap-2 sm:gap-4">
                                        <div className="min-w-0">
                                            <h2
                                                className="truncate text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                                id="pet-info-title"
                                            >
                                                Mimi
                                            </h2>
                                            <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm">
                                                Kucing Anggora
                                            </p>
                                        </div>
                                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-900 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs">
                                            <Scissors
                                                className="size-3 sm:size-3.5"
                                                aria-hidden="true"
                                            />
                                            Grooming
                                        </span>
                                    </div>
                                    <div className="mt-3 grid gap-2 border-t border-slate-100 pt-3 sm:mt-4 sm:grid-cols-2 sm:gap-4 sm:pt-4">
                                        <div className="flex min-w-0 items-center gap-1.5 text-xs sm:gap-2 sm:text-sm">
                                            <CalendarDays
                                                className="size-3.5 shrink-0 text-amber-800 sm:size-4"
                                                aria-hidden="true"
                                            />
                                            <span className="shrink-0 text-slate-500">
                                                Tanggal
                                            </span>
                                            <span className="ml-auto truncate text-right font-bold text-slate-900">
                                                20 Oktober 2026
                                            </span>
                                        </div>
                                        <div className="flex min-w-0 items-center gap-1.5 text-xs sm:gap-2 sm:text-sm">
                                            <span className="text-slate-500">
                                                Berat
                                            </span>
                                            <span className="ml-auto inline-flex items-center gap-1 font-bold text-slate-900">
                                                <Weight
                                                    className="size-3.5 text-emerald-700"
                                                    aria-hidden="true"
                                                />
                                                4.5 kg
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </section>

                    <section aria-labelledby="timeline-title">
                        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                            <div>
                                <h2
                                    className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                    id="timeline-title"
                                >
                                    Perjalanan Grooming
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    Status terakhir diperbarui pukul 10:25
                                </p>
                            </div>
                            <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                                <Clock3
                                    className="size-4 text-amber-800"
                                    aria-hidden="true"
                                />
                                Estimasi selesai
                                <span className="font-extrabold text-slate-950">
                                    20 Menit
                                </span>
                            </p>
                        </div>

                        <Card className="rounded-xl border border-amber-200/80 bg-white p-5 shadow-sm sm:p-7">
                            <ol
                                aria-label="Tahapan grooming Mimi"
                                className="grid gap-0 lg:grid-cols-3 lg:gap-5"
                            >
                                {timeline.map((step, index) => {
                                    const Icon = step.icon;
                                    const isComplete =
                                        step.status === 'complete';
                                    const isActive = step.status === 'active';

                                    return (
                                        <li
                                            className="relative min-w-0 pb-7 last:pb-0 lg:pb-0"
                                            key={step.title}
                                        >
                                            {index < timeline.length - 1 && (
                                                <span
                                                    aria-hidden="true"
                                                    className={`absolute top-11 left-5 h-[calc(100%-2.25rem)] w-px lg:top-5 lg:left-[calc(100%-0.5rem)] lg:h-px lg:w-[calc(100%+1.25rem)] ${
                                                        isComplete
                                                            ? 'bg-emerald-400'
                                                            : 'bg-slate-200'
                                                    }`}
                                                />
                                            )}
                                            <div className="relative flex items-start gap-4 lg:flex-col">
                                                <span
                                                    className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full ${
                                                        isComplete
                                                            ? 'bg-emerald-100 text-emerald-800'
                                                            : isActive
                                                              ? 'bg-[#10B981] text-white'
                                                              : 'bg-slate-100 text-slate-400'
                                                    }`}
                                                >
                                                    {isComplete ? (
                                                        <Check
                                                            className="size-5"
                                                            aria-hidden="true"
                                                        />
                                                    ) : isActive ? (
                                                        <span
                                                            className="relative flex size-3"
                                                            aria-hidden="true"
                                                        >
                                                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-60 motion-reduce:animate-none" />
                                                            <span className="relative inline-flex size-3 rounded-full bg-white" />
                                                        </span>
                                                    ) : (
                                                        <Icon
                                                            className="size-4"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </span>
                                                <div className="min-w-0 flex-1 pt-0.5 lg:pt-0">
                                                    <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-start">
                                                        <h3
                                                            className={`font-bold ${
                                                                isActive
                                                                    ? 'text-emerald-800'
                                                                    : isComplete
                                                                      ? 'text-slate-900'
                                                                      : 'text-slate-500'
                                                            }`}
                                                        >
                                                            {step.title}
                                                        </h3>
                                                        <span
                                                            className={`text-xs font-semibold ${
                                                                isActive
                                                                    ? 'text-emerald-700'
                                                                    : 'text-slate-400'
                                                            }`}
                                                        >
                                                            {step.time}
                                                        </span>
                                                    </div>
                                                    <p
                                                        className={`mt-1 text-sm leading-6 ${
                                                            isActive
                                                                ? 'font-semibold text-slate-700'
                                                                : 'text-slate-500'
                                                        }`}
                                                    >
                                                        {step.description}
                                                    </p>
                                                    {isActive && (
                                                        <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                                                            <span
                                                                className="relative flex size-2"
                                                                aria-hidden="true"
                                                            >
                                                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#10B981] opacity-50 motion-reduce:animate-none" />
                                                                <span className="relative inline-flex size-2 rounded-full bg-[#10B981]" />
                                                            </span>
                                                            Sedang dikerjakan
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </Card>
                    </section>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
                        <p className="max-w-xl text-xs leading-5 text-slate-600">
                            Estimasi dapat berubah sesuai kebutuhan perawatan.
                            Kami akan memperbarui status saat Mimi siap
                            dijemput.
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
