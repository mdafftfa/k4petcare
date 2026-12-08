import { CustomerSidebar } from '@/components/customer-sidebar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useRouter } from '@/lib/navigation';
import {
    Check,
    ChevronRight,
    ClipboardList,
    House,
    Scissors,
    Stethoscope,
} from 'lucide-react';
import { useState } from 'react';

const steps = ['Pilih Layanan', 'Pilih Hewan', 'Jadwal', 'Konfirmasi'];

const services = [
    {
        id: 'grooming',
        title: 'Grooming',
        description:
            'Mandi, potong kuku, dan perawatan bulu agar anabul kembali bersih dan nyaman.',
        note: 'Perawatan kebersihan',
        icon: Scissors,
        iconClass: 'bg-amber-100 text-amber-800',
    },
    {
        id: 'klinik-medis',
        title: 'Klinik Medis',
        description:
            'Konsultasi dokter hewan, pemeriksaan kesehatan, vaksinasi, dan perawatan medis.',
        note: 'Ditangani dokter hewan',
        icon: Stethoscope,
        iconClass: 'bg-sky-100 text-sky-800',
    },
    {
        id: 'pet-hotel',
        title: 'Pet Hotel',
        description:
            'Tempat menginap yang nyaman dengan pendampingan untuk teman berbulu Anda.',
        note: 'Penitipan dan menginap',
        icon: House,
        iconClass: 'bg-violet-100 text-violet-800',
    },
];

export function CustomerReservationServicePage() {
    const [selectedService, setSelectedService] = useState<string | null>(null);
    const router = useRouter();

    function continueToPets() {
        const service = services.find((item) => item.id === selectedService);
        if (!service) return;

        router.push(
            `/client-portal/reservations/new/pet?service=${encodeURIComponent(service.id)}`,
        );
    }

    return (
        <div className="min-h-svh bg-[#EFF6FF] text-slate-900">
            <CustomerSidebar activeItem="reservations" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-5xl">
                    <header className="mb-7 sm:mb-9">
                        <p className="text-sm font-semibold text-blue-800">
                            Reservasi perawatan anabul
                        </p>
                        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Buat Reservasi
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                            Pilih layanan yang dibutuhkan. Anda bisa meninjau
                            pilihan sebelum mengirim reservasi.
                        </p>
                    </header>

                    <Card className="mb-7 rounded-xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
                        <ol
                            aria-label="Langkah pembuatan reservasi"
                            className="grid grid-cols-4 gap-2"
                        >
                            {steps.map((step, index) => {
                                const current = index === 0;
                                return (
                                    <li
                                        aria-current={
                                            current ? 'step' : undefined
                                        }
                                        className="flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row sm:gap-3 sm:text-left"
                                        key={step}
                                    >
                                        <span
                                            className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                                                current
                                                    ? 'bg-[#10B981] text-white'
                                                    : 'bg-slate-100 text-slate-500'
                                            }`}
                                        >
                                            {current ? (
                                                <Check
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                index + 1
                                            )}
                                        </span>
                                        <span
                                            className={`text-[11px] leading-4 font-semibold sm:text-sm ${
                                                current
                                                    ? 'text-emerald-800'
                                                    : 'text-slate-500'
                                            }`}
                                        >
                                            {step}
                                        </span>
                                        {index < steps.length - 1 && (
                                            <span
                                                aria-hidden="true"
                                                className="hidden h-px min-w-2 flex-1 bg-slate-200 sm:block"
                                            />
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </Card>

                    <section aria-labelledby="service-selection-title">
                        <div className="mb-4">
                            <h2
                                className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                id="service-selection-title"
                            >
                                Step 1: Pilih Layanan
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Pilih salah satu layanan untuk melanjutkan
                                reservasi.
                            </p>
                        </div>

                        <div className="grid gap-4 lg:grid-cols-3">
                            {services.map((service) => {
                                const Icon = service.icon;
                                const selected = selectedService === service.id;
                                return (
                                    <button
                                        aria-pressed={selected}
                                        className="group h-full rounded-xl text-left focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        key={service.id}
                                        onClick={() => {
                                            setSelectedService(service.id);
                                        }}
                                        type="button"
                                    >
                                        <Card
                                            className={`flex h-full min-h-64 flex-col rounded-xl border bg-white p-5 text-left shadow-sm transition-colors sm:p-6 ${
                                                selected
                                                    ? 'border-[#10B981] ring-2 ring-emerald-500/20'
                                                    : 'border-slate-200 group-hover:border-[#10B981]'
                                            }`}
                                        >
                                            <div className="flex w-full items-start justify-between gap-3">
                                                <span
                                                    className={`flex size-12 items-center justify-center rounded-xl ${service.iconClass}`}
                                                >
                                                    <Icon
                                                        className="size-6"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <span
                                                    className={`flex size-6 items-center justify-center rounded-full border ${
                                                        selected
                                                            ? 'border-emerald-600 bg-emerald-600 text-white'
                                                            : 'border-slate-300 text-transparent'
                                                    }`}
                                                >
                                                    <Check
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                            </div>
                                            <span className="mt-5 block text-xl font-extrabold tracking-tight text-slate-950">
                                                {service.title}
                                            </span>
                                            <span className="mt-2 block flex-1 text-sm leading-6 text-slate-600">
                                                {service.description}
                                            </span>
                                            <span className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
                                                <ClipboardList
                                                    className="size-4 text-emerald-700"
                                                    aria-hidden="true"
                                                />
                                                {service.note}
                                            </span>
                                        </Card>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    <div className="mt-6 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-blue-200/70 pt-5 sm:flex-row sm:items-center">
                        <p className="text-sm text-slate-600">
                            {selectedService
                                ? `Dipilih: ${services.find((service) => service.id === selectedService)?.title}`
                                : 'Pilih layanan untuk mengaktifkan langkah berikutnya.'}
                        </p>
                        <Button
                            className="h-12 rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700 disabled:bg-emerald-700/50 sm:w-auto"
                            disabled={!selectedService}
                            onClick={continueToPets}
                            type="button"
                        >
                            Lanjut ke Step 2
                            <ChevronRight data-icon="inline-end" />
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
}
