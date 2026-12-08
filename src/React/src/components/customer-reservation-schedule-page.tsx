import { CustomerSidebar } from '@/components/customer-sidebar';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import { useRouter } from '@/lib/navigation';
import {
    ArrowLeft,
    CalendarDays,
    Check,
    ChevronRight,
    Clock3,
} from 'lucide-react';
import { useState } from 'react';

const steps = ['Pilih Layanan', 'Pilih Hewan', 'Jadwal', 'Konfirmasi'];

const serviceNames: Record<string, string> = {
    grooming: 'Grooming',
    'klinik-medis': 'Klinik Medis',
    'pet-hotel': 'Pet Hotel',
};

const petNames: Record<string, string> = {
    mimi: 'Mimi',
    milo: 'Milo',
};

const timeSlots = [
    { time: '09:00', available: true },
    { time: '10:30', available: false },
    { time: '13:00', available: true },
    { time: '15:30', available: true },
];

type CustomerReservationSchedulePageProps = {
    serviceId: string;
    petId: string;
    initialDate: string;
    initialTime: string;
};

function getTomorrowUtc() {
    const tomorrow = new Date();
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    return new Date(
        Date.UTC(
            tomorrow.getUTCFullYear(),
            tomorrow.getUTCMonth(),
            tomorrow.getUTCDate(),
        ),
    );
}

function getInitialDate(date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return getTomorrowUtc();
    const [year, month, day] = date.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (
        parsed.getUTCFullYear() !== year ||
        parsed.getUTCMonth() !== month - 1 ||
        parsed.getUTCDate() !== day ||
        parsed <
            new Date(
                Date.UTC(
                    new Date().getUTCFullYear(),
                    new Date().getUTCMonth(),
                    new Date().getUTCDate(),
                ),
            )
    ) {
        return getTomorrowUtc();
    }
    return parsed;
}

function formatSelectedDate(date: Date) {
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(date);
}

export function CustomerReservationSchedulePage({
    serviceId,
    petId,
    initialDate,
    initialTime,
}: CustomerReservationSchedulePageProps) {
    const [selectedDate, setSelectedDate] = useState(() =>
        getInitialDate(initialDate),
    );
    const [selectedTime, setSelectedTime] = useState<string | null>(() =>
        timeSlots.some((slot) => slot.time === initialTime && slot.available)
            ? initialTime
            : null,
    );
    const router = useRouter();
    const serviceName = serviceNames[serviceId];
    const petName = petNames[petId];
    const backParams = new URLSearchParams();
    if (serviceId) backParams.set('service', serviceId);
    if (petId) backParams.set('pet', petId);
    const backHref = `/client-portal/reservations/new/pet${backParams.size ? `?${backParams.toString()}` : ''}`;

    function continueToSummary() {
        if (!selectedTime) return;
        const params = new URLSearchParams();
        if (serviceId) params.set('service', serviceId);
        if (petId) params.set('pet', petId);
        params.set('date', selectedDate.toISOString().slice(0, 10));
        params.set('time', selectedTime);
        router.push(
            `/client-portal/reservations/new/summary?${params.toString()}`,
        );
    }

    return (
        <div className="min-h-svh bg-[#EFF6FF] text-slate-900">
            <CustomerSidebar activeItem="reservations" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-5xl">
                    <header className="mb-7 sm:mb-9">
                        <p className="text-sm font-semibold text-blue-800">
                            {serviceName
                                ? `Layanan: ${serviceName}${petName ? ` untuk ${petName}` : ''}`
                                : petName
                                  ? `Reservasi untuk ${petName}`
                                  : 'Reservasi perawatan anabul'}
                        </p>
                        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Buat Reservasi
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                            Tentukan tanggal kedatangan dan waktu yang paling
                            nyaman untuk anabul.
                        </p>
                    </header>

                    <Card className="mb-7 rounded-xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
                        <ol
                            aria-label="Langkah pembuatan reservasi"
                            className="grid grid-cols-4 gap-2"
                        >
                            {steps.map((step, index) => {
                                const complete = index < 2;
                                const current = index === 2;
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
                                                current || complete
                                                    ? 'bg-[#10B981] text-white'
                                                    : 'bg-slate-100 text-slate-500'
                                            }`}
                                        >
                                            {complete ? (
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
                                                    : complete
                                                      ? 'text-slate-700'
                                                      : 'text-slate-500'
                                            }`}
                                        >
                                            {step}
                                        </span>
                                        {index < steps.length - 1 && (
                                            <span
                                                aria-hidden="true"
                                                className={`hidden h-px min-w-2 flex-1 sm:block ${
                                                    complete
                                                        ? 'bg-emerald-400'
                                                        : 'bg-slate-200'
                                                }`}
                                            />
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </Card>

                    <section aria-labelledby="schedule-title">
                        <div className="mb-4">
                            <h2
                                className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                id="schedule-title"
                            >
                                Step 3: Pilih Jadwal
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Pilih tanggal kedatangan, lalu tentukan jam
                                kunjungan.
                            </p>
                        </div>

                        <Card className="overflow-visible rounded-2xl border border-blue-100 bg-white shadow-sm">
                            <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
                                <div className="p-5 sm:p-7">
                                    <div className="mb-5 flex items-start gap-3">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-800">
                                            <CalendarDays
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div>
                                            <h3 className="text-base font-bold text-slate-900">
                                                Tanggal Kedatangan
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                Pilih hari untuk kunjungan Anda
                                            </p>
                                        </div>
                                    </div>
                                    <Calendar
                                        onSelect={(date) => {
                                            setSelectedDate(date);
                                        }}
                                        selected={selectedDate}
                                    />
                                    <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-blue-50/80 px-3.5 py-3 text-sm">
                                        <CalendarDays
                                            className="size-4 shrink-0 text-blue-800"
                                            aria-hidden="true"
                                        />
                                        <span className="text-slate-600">
                                            Tanggal dipilih:
                                        </span>
                                        <span className="font-bold text-slate-900">
                                            {formatSelectedDate(selectedDate)}
                                        </span>
                                    </div>
                                </div>

                                <div className="border-t border-blue-100 bg-[#F8FBFF] p-5 sm:p-7 lg:border-t-0 lg:border-l">
                                    <div className="mb-5 flex items-start gap-3">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                                            <Clock3
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div>
                                            <h3 className="text-base font-bold text-slate-900">
                                                Pilih Jam
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                Tersedia pada{' '}
                                                {formatSelectedDate(
                                                    selectedDate,
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div
                                        aria-label="Pilihan waktu reservasi"
                                        className="grid grid-cols-2 gap-3"
                                    >
                                        {timeSlots.map((slot) => {
                                            const selected =
                                                selectedTime === slot.time;
                                            return (
                                                <button
                                                    aria-pressed={selected}
                                                    className={`flex min-h-[5.5rem] flex-col items-start justify-center rounded-xl border px-4 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none ${
                                                        !slot.available
                                                            ? 'cursor-not-allowed border-slate-200 bg-slate-100/70'
                                                            : selected
                                                              ? 'border-[#10B981] bg-emerald-50 ring-2 ring-emerald-500/20'
                                                              : 'border-slate-200 bg-white hover:border-emerald-400'
                                                    }`}
                                                    disabled={!slot.available}
                                                    key={slot.time}
                                                    onClick={() => {
                                                        setSelectedTime(
                                                            slot.time,
                                                        );
                                                    }}
                                                    type="button"
                                                >
                                                    <span
                                                        className={`text-lg font-bold ${slot.available ? 'text-slate-900' : 'text-slate-400'}`}
                                                    >
                                                        {slot.time}
                                                    </span>
                                                    <span
                                                        className={`mt-1 text-xs font-semibold ${
                                                            slot.available
                                                                ? 'text-emerald-600'
                                                                : 'text-slate-400'
                                                        }`}
                                                    >
                                                        {slot.available
                                                            ? 'Tersedia'
                                                            : 'Penuh'}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div className="mt-5 flex items-center gap-4 text-xs font-medium">
                                        <span className="flex items-center gap-1.5 text-emerald-700">
                                            <span
                                                className="size-2 rounded-full bg-emerald-500"
                                                aria-hidden="true"
                                            />
                                            Tersedia
                                        </span>
                                        <span className="flex items-center gap-1.5 text-slate-400">
                                            <span
                                                className="size-2 rounded-full bg-slate-300"
                                                aria-hidden="true"
                                            />
                                            Penuh
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </section>

                    <div className="mt-6 flex flex-col-reverse justify-between gap-3 border-t border-blue-200/70 pt-5 sm:flex-row sm:items-center">
                        <Link
                            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                            href={backHref}
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Kembali
                        </Link>
                        <Button
                            className="h-12 rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700 disabled:bg-emerald-700/50 sm:w-auto"
                            disabled={!selectedTime}
                            onClick={continueToSummary}
                            type="button"
                        >
                            Lanjut ke Ringkasan
                            <ChevronRight data-icon="inline-end" />
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
}
