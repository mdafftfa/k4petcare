import { CustomerSidebar } from '@/components/customer-sidebar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import Link from '@/lib/link';
import {
    ArrowLeft,
    ArrowUpRight,
    Bath,
    CalendarDays,
    Check,
    Clock3,
    Heart,
    PawPrint,
    Scissors,
    Sparkles,
    Star,
} from 'lucide-react';
import { useState } from 'react';

const completedSteps = [
    {
        title: 'Check-in di klinik',
        description: 'Mimi diterima oleh tim K4PETCARE',
        time: '10:00 WIB',
        icon: PawPrint,
    },
    {
        title: 'Proses Mandi & Treatment',
        description: 'Mandi, perawatan bulu, dan pengeringan',
        time: '10:25 WIB',
        icon: Bath,
    },
    {
        title: 'Finishing & siap dijemput',
        description: 'Bulu disisir dan pemeriksaan akhir selesai',
        time: '11:05 WIB',
        icon: Sparkles,
    },
];

export function CustomerCompletedTrackingPage() {
    const [reviewOpen, setReviewOpen] = useState(false);
    const [rating, setRating] = useState(0);
    const [reviewSent, setReviewSent] = useState(false);

    return (
        <div className="min-h-svh bg-[#FEF3C7] text-slate-900">
            <CustomerSidebar activeItem="reservations" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-5xl">
                    <header className="mb-6">
                        <Link
                            className="mb-5 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 transition-colors hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                            href="/client-portal/reservations"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Kembali ke reservasi
                        </Link>
                        <p className="text-sm font-semibold text-amber-900">
                            Reservasi #RES-8821
                        </p>
                        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Status Grooming Mimi
                        </h1>
                    </header>

                    <section
                        aria-labelledby="completion-title"
                        className="relative mb-6 overflow-hidden rounded-2xl border border-emerald-200 bg-white"
                    >
                        <div
                            aria-hidden="true"
                            className="absolute -top-10 -right-8 text-emerald-50"
                        >
                            <Sparkles className="size-48" strokeWidth={1} />
                        </div>
                        <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-7">
                            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-[#10B981]">
                                <Heart
                                    className="size-7 fill-current"
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-emerald-800">
                                    Semua tahap selesai
                                </p>
                                <h2
                                    className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl"
                                    id="completion-title"
                                >
                                    Perawatan Mimi Telah Selesai!
                                </h2>
                                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                                    Mimi sudah siap dijemput. Terima kasih telah
                                    mempercayakan perawatannya kepada tim
                                    K4PETCARE.
                                </p>
                            </div>
                            <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-emerald-100 px-3.5 py-2 text-xs font-bold text-emerald-800">
                                <Check
                                    className="size-4 text-[#10B981]"
                                    aria-hidden="true"
                                />
                                Selesai
                            </span>
                        </div>
                    </section>

                    <section
                        aria-labelledby="grooming-timeline-title"
                        className="mb-6"
                    >
                        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                            <div>
                                <h2
                                    className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                    id="grooming-timeline-title"
                                >
                                    Timeline Perawatan
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    Seluruh tahap grooming Mimi telah
                                    diselesaikan.
                                </p>
                            </div>
                            <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                                <Clock3
                                    className="size-4 text-amber-800"
                                    aria-hidden="true"
                                />
                                Total 1 jam 5 menit
                            </span>
                        </div>

                        <Card className="rounded-xl border border-amber-200/80 bg-white p-5 shadow-sm sm:p-7">
                            <ol
                                aria-label="Timeline grooming yang telah selesai"
                                className="grid gap-0 lg:grid-cols-3 lg:gap-5"
                            >
                                {completedSteps.map((step, index) => {
                                    const Icon = step.icon;

                                    return (
                                        <li
                                            className="relative min-w-0 pb-7 last:pb-0 lg:pb-0"
                                            key={step.title}
                                        >
                                            {index <
                                                completedSteps.length - 1 && (
                                                <span
                                                    aria-hidden="true"
                                                    className="absolute top-11 left-5 h-[calc(100%-2.25rem)] w-px bg-emerald-300 lg:top-5 lg:left-[calc(100%-0.5rem)] lg:h-px lg:w-[calc(100%+1.25rem)]"
                                                />
                                            )}
                                            <div className="relative flex items-start gap-4 lg:flex-col">
                                                <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#10B981] ring-1 ring-emerald-200">
                                                    <Check
                                                        className="size-5 text-[#10B981]"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <div className="min-w-0 flex-1 pt-0.5 lg:pt-0">
                                                    <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-start">
                                                        <h3 className="font-bold text-slate-900">
                                                            {step.title}
                                                        </h3>
                                                        <span className="text-xs font-semibold text-slate-500">
                                                            {step.time}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-sm leading-6 text-slate-600">
                                                        {step.description}
                                                    </p>
                                                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981]">
                                                        <Icon
                                                            className="size-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        Selesai
                                                    </span>
                                                </div>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </Card>
                    </section>

                    <section aria-labelledby="treatment-summary-title">
                        <div className="mb-4">
                            <h2
                                className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                id="treatment-summary-title"
                            >
                                Ringkasan Tindakan
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Perawatan yang diberikan kepada Mimi hari ini.
                            </p>
                        </div>

                        <Card className="rounded-xl border border-amber-200/80 bg-white p-5 shadow-sm sm:p-7">
                            <div className="flex flex-col justify-between gap-5 sm:flex-row">
                                <div className="flex items-start gap-4">
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                                        <Scissors
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">
                                            Layanan
                                        </p>
                                        <h3 className="mt-1 text-lg font-extrabold text-slate-950">
                                            Grooming lengkap
                                        </h3>
                                        <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600">
                                            Mandi dengan sampo khusus,
                                            pembersihan telinga, potong kuku,
                                            pengeringan, dan sisir akhir.
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:min-w-52 sm:grid-cols-1 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                                    <div className="flex items-center gap-2 text-sm">
                                        <CalendarDays
                                            className="size-4 text-amber-800"
                                            aria-hidden="true"
                                        />
                                        <span className="text-slate-500">
                                            Tanggal
                                        </span>
                                        <span className="ml-auto font-bold text-slate-900">
                                            20 Okt 2026
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Clock3
                                            className="size-4 text-amber-800"
                                            aria-hidden="true"
                                        />
                                        <span className="text-slate-500">
                                            Durasi
                                        </span>
                                        <span className="ml-auto font-bold text-slate-900">
                                            65 menit
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </section>

                    <div className="mt-6 flex flex-col-reverse gap-3 border-t border-amber-300/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs leading-5 text-slate-600">
                            Ada pertanyaan tentang perawatan Mimi? Tim kami siap
                            membantu.
                        </p>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <a
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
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
                            <Button
                                className="h-12 rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700"
                                onClick={() => {
                                    setRating(0);
                                    setReviewSent(false);
                                    setReviewOpen(true);
                                }}
                                type="button"
                            >
                                <Star data-icon="inline-start" />
                                Beri Rating & Ulasan
                            </Button>
                        </div>
                    </div>
                </div>
            </main>

            <Dialog onOpenChange={setReviewOpen} open={reviewOpen}>
                <DialogContent className="gap-0 rounded-2xl border border-amber-200 bg-white p-6 sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-slate-950">
                            Beri Rating & Ulasan
                        </DialogTitle>
                        <DialogDescription className="text-sm leading-6 text-slate-600">
                            Bagaimana pengalaman Mimi menjalani grooming di
                            K4PETCARE?
                        </DialogDescription>
                    </DialogHeader>
                    {reviewSent ? (
                        <p
                            aria-live="polite"
                            className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
                            role="status"
                        >
                            Terima kasih atas ulasan Anda untuk reservasi
                            #RES-8821.
                        </p>
                    ) : (
                        <>
                            <div
                                aria-label="Pilih rating"
                                className="mt-6 flex justify-center gap-2"
                            >
                                {[1, 2, 3, 4, 5].map((value) => (
                                    <button
                                        aria-label={`${value} dari 5 bintang`}
                                        aria-pressed={rating === value}
                                        className="rounded-lg p-2 text-amber-500 transition-colors hover:bg-amber-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                        key={value}
                                        onClick={() => setRating(value)}
                                        type="button"
                                    >
                                        <Star
                                            className="size-7"
                                            fill={
                                                value <= rating
                                                    ? 'currentColor'
                                                    : 'none'
                                            }
                                            aria-hidden="true"
                                        />
                                    </button>
                                ))}
                            </div>
                            <Button
                                className="mt-5 h-11 w-full rounded-xl bg-[#10B981] text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-emerald-700/50"
                                disabled={rating === 0}
                                onClick={() => setReviewSent(true)}
                                type="button"
                            >
                                Kirim Ulasan
                            </Button>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
