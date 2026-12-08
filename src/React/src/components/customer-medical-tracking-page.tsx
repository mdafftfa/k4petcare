import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import {
    ArrowLeft,
    ArrowUpRight,
    CalendarDays,
    Check,
    ClipboardPlus,
    Clock3,
    PawPrint,
    Stethoscope,
    Weight,
} from 'lucide-react';

const medicalTimeline = [
    {
        title: 'Check-in di klinik',
        description: 'Milo sudah diterima oleh tim K4PETCARE',
        time: '11:00',
        status: 'complete',
        icon: PawPrint,
    },
    {
        title: 'Pemeriksaan Dokter',
        description: 'Dokter sedang memeriksa kondisi fisik',
        time: '11:15',
        status: 'active',
        icon: Stethoscope,
    },
    {
        title: 'Diagnosis & rekomendasi',
        description: 'Dokter akan menjelaskan hasil pemeriksaan',
        time: 'Berikutnya',
        status: 'upcoming',
        icon: ClipboardPlus,
    },
] as const;

export function CustomerMedicalTrackingPage() {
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
                                    Reservasi #RES-9104
                                </p>
                                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                                    Status Klinik Medis Milo
                                </h1>
                                <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                                    Ikuti pemeriksaan Milo bersama dokter hewan
                                    kami.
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
                                Pemeriksaan berlangsung
                            </span>
                        </div>
                    </header>

                    <section
                        aria-labelledby="patient-info-title"
                        className="mb-6"
                    >
                        <Card className="overflow-hidden rounded-xl border border-amber-200/80 bg-white shadow-sm">
                            <div className="grid sm:grid-cols-[12rem_1fr]">
                                <div className="relative h-48 bg-amber-50 sm:h-full sm:min-h-52">
                                    <img
                                        alt="Milo, anjing Golden Retriever"
                                        className="h-full w-full object-cover"
                                        height={320}
                                        src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=600&q=85"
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
                                                id="patient-info-title"
                                            >
                                                Milo
                                            </h2>
                                            <p className="mt-1 text-sm font-medium text-slate-600">
                                                Anjing Golden Retriever
                                            </p>
                                        </div>
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                                            <Stethoscope
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            Klinik Medis
                                        </span>
                                    </div>
                                    <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                                        <div className="flex items-center gap-2 text-sm">
                                            <CalendarDays
                                                className="size-4 text-amber-800"
                                                aria-hidden="true"
                                            />
                                            <span className="text-slate-500">
                                                Kunjungan
                                            </span>
                                            <span className="ml-auto font-bold text-slate-900">
                                                Hari ini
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
                                                12.5 kg
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </section>

                    <section aria-labelledby="medical-timeline-title">
                        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                            <div>
                                <h2
                                    className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                    id="medical-timeline-title"
                                >
                                    Timeline Status Medis
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    Status terakhir diperbarui pukul 11:15
                                </p>
                            </div>
                            <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                                <Clock3
                                    className="size-4 text-amber-800"
                                    aria-hidden="true"
                                />
                                Pemeriksaan dokter sedang berlangsung
                            </p>
                        </div>

                        <Card className="rounded-xl border border-amber-200/80 bg-white p-5 shadow-sm sm:p-7">
                            <ol
                                aria-label="Tahapan pemeriksaan medis Milo"
                                className="grid gap-0 lg:grid-cols-3 lg:gap-5"
                            >
                                {medicalTimeline.map((step, index) => {
                                    const Icon = step.icon;
                                    const isComplete =
                                        step.status === 'complete';
                                    const isActive = step.status === 'active';

                                    return (
                                        <li
                                            className="relative min-w-0 pb-7 last:pb-0 lg:pb-0"
                                            key={step.title}
                                        >
                                            {index <
                                                medicalTimeline.length - 1 && (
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
                                                        <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#10B981] px-3 py-1.5 text-xs font-bold text-white">
                                                            <span
                                                                className="relative flex size-2"
                                                                aria-hidden="true"
                                                            >
                                                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-60 motion-reduce:animate-none" />
                                                                <span className="relative inline-flex size-2 rounded-full bg-white" />
                                                            </span>
                                                            Sedang diperiksa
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
                            Dokter akan menyampaikan hasil pemeriksaan dan
                            rekomendasi perawatan setelah evaluasi selesai.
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
