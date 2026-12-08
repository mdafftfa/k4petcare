import { CustomerSidebar } from '@/components/customer-sidebar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import {
    ArrowLeft,
    CalendarDays,
    Check,
    ChevronRight,
    Clock3,
    HeartPulse,
    House,
    PawPrint,
    Pencil,
    ReceiptText,
    Scissors,
    Stethoscope,
    Weight,
} from 'lucide-react';
import { useState } from 'react';

const steps = ['Pilih Layanan', 'Pilih Hewan', 'Jadwal', 'Konfirmasi'];

const services: Record<
    string,
    { name: string; description: string; icon: typeof Scissors }
> = {
    grooming: {
        name: 'Grooming',
        description: 'Perawatan kebersihan dan bulu',
        icon: Scissors,
    },
    'klinik-medis': {
        name: 'Klinik Medis',
        description: 'Konsultasi dan pemeriksaan kesehatan',
        icon: Stethoscope,
    },
    'pet-hotel': {
        name: 'Pet Hotel',
        description: 'Penitipan dan menginap',
        icon: House,
    },
};

const pets: Record<
    string,
    {
        name: string;
        details: string;
        weight: string;
        image: string;
        imageAlt: string;
    }
> = {
    mimi: {
        name: 'Mimi',
        details: 'Kucing · Anggora',
        weight: '4.5 kg',
        image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=200&q=80',
        imageAlt: 'Kucing Anggora bernama Mimi',
    },
    milo: {
        name: 'Milo',
        details: 'Anjing · Golden Retriever',
        weight: '12.5 kg',
        image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=200&q=80',
        imageAlt: 'Anjing Golden Retriever bernama Milo',
    },
};

type CustomerReservationSummaryPageProps = {
    serviceId: string;
    petId: string;
    date: string;
    time: string;
};

function formatDate(date: string) {
    const [year, month, day] = date.split('-').map(Number);
    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, day)));
}

function isCalendarDate(date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const [year, month, day] = date.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return (
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day
    );
}

export function CustomerReservationSummaryPage({
    serviceId,
    petId,
    date,
    time,
}: CustomerReservationSummaryPageProps) {
    const [confirmed, setConfirmed] = useState(false);
    const service = services[serviceId];
    const pet = pets[petId];
    const isValidDate = isCalendarDate(date);
    const isValidTime = ['09:00', '13:00', '15:30'].includes(time);
    const hasCompleteBooking = Boolean(
        service && pet && isValidDate && isValidTime,
    );
    const params = new URLSearchParams();
    if (serviceId) params.set('service', serviceId);
    if (petId) params.set('pet', petId);
    if (isValidDate) params.set('date', date);
    if (isValidTime) params.set('time', time);
    const scheduleHref = `/client-portal/reservations/new/schedule${params.size ? `?${params.toString()}` : ''}`;

    return (
        <div className="min-h-svh bg-[#EFF6FF] text-slate-900">
            <CustomerSidebar activeItem="reservations" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-4xl">
                    <header className="mb-7 sm:mb-9">
                        <p className="text-sm font-semibold text-blue-800">
                            Satu langkah lagi
                        </p>
                        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Buat Reservasi
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                            Pastikan rincian reservasi sudah sesuai sebelum
                            dikonfirmasi.
                        </p>
                    </header>

                    <Card className="mb-7 rounded-xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
                        <ol
                            aria-label="Langkah pembuatan reservasi"
                            className="grid grid-cols-4 gap-2"
                        >
                            {steps.map((step, index) => {
                                const complete = index < 3;
                                const current = index === 3;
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

                    <section aria-labelledby="summary-title">
                        <div className="mb-4 flex items-end justify-between gap-4">
                            <div>
                                <h2
                                    className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                    id="summary-title"
                                >
                                    Step 4: Ringkasan
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    Tinjau kembali detail kunjungan Anda.
                                </p>
                            </div>
                            <Link
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold text-blue-800 transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                href={scheduleHref}
                            >
                                <Pencil className="size-4" aria-hidden="true" />
                                <span className="hidden sm:inline">
                                    Ubah jadwal
                                </span>
                                <span className="sm:hidden">Ubah</span>
                            </Link>
                        </div>

                        <Card className="rounded-xl border border-blue-100 bg-white p-5 shadow-sm sm:p-7">
                            <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                                <span className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-800">
                                    <ReceiptText
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div>
                                    <h3 className="text-base font-bold text-slate-950">
                                        Rincian Reservasi
                                    </h3>
                                    <p className="mt-0.5 text-sm text-slate-500">
                                        Periksa pilihan Anda
                                    </p>
                                </div>
                            </div>

                            <dl className="divide-y divide-slate-100">
                                <div className="flex items-start gap-4 py-5">
                                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-800">
                                        {service ? (
                                            (() => {
                                                const Icon = service.icon;
                                                return (
                                                    <Icon
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                );
                                            })()
                                        ) : (
                                            <HeartPulse
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <dt className="text-xs font-semibold text-slate-500">
                                            Layanan
                                        </dt>
                                        <dd className="mt-1 font-bold text-slate-900">
                                            {service?.name ?? 'Belum dipilih'}
                                        </dd>
                                        {service && (
                                            <p className="mt-0.5 text-sm text-slate-500">
                                                {service.description}
                                            </p>
                                        )}
                                    </div>
                                    <Link
                                        className="rounded p-1 text-slate-400 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                        href="/client-portal/reservations/new"
                                        aria-label="Ubah layanan"
                                    >
                                        <Pencil
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>

                                <div className="flex items-start gap-4 py-5">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-800">
                                        <PawPrint
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <dt className="text-xs font-semibold text-slate-500">
                                            Hewan
                                        </dt>
                                        {pet ? (
                                            <dd className="mt-1 flex items-center gap-3">
                                                <img
                                                    alt={pet.imageAlt}
                                                    className="size-12 rounded-lg object-cover"
                                                    height={48}
                                                    src={pet.image}
                                                    width={48}
                                                />
                                                <span>
                                                    <span className="block font-bold text-slate-900">
                                                        {pet.name}
                                                    </span>
                                                    <span className="mt-0.5 block text-sm text-slate-500">
                                                        {pet.details}
                                                    </span>
                                                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                                                        <Weight
                                                            className="size-3.5 text-emerald-700"
                                                            aria-hidden="true"
                                                        />
                                                        {pet.weight}
                                                    </span>
                                                </span>
                                            </dd>
                                        ) : (
                                            <dd className="mt-1 font-bold text-slate-900">
                                                Belum dipilih
                                            </dd>
                                        )}
                                    </div>
                                    <Link
                                        className="rounded p-1 text-slate-400 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                        href={`/client-portal/reservations/new/pet${serviceId ? `?service=${encodeURIComponent(serviceId)}` : ''}`}
                                        aria-label="Ubah hewan"
                                    >
                                        <Pencil
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>

                                <div className="flex items-start gap-4 py-5">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                                        <CalendarDays
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <dt className="text-xs font-semibold text-slate-500">
                                            Jadwal Kedatangan
                                        </dt>
                                        <dd className="mt-1 font-bold text-slate-900">
                                            {isValidDate
                                                ? formatDate(date)
                                                : 'Belum dipilih'}
                                        </dd>
                                        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                                            <Clock3
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            {isValidTime
                                                ? `${time} WIB`
                                                : 'Jam belum dipilih'}
                                        </p>
                                    </div>
                                    <Link
                                        className="rounded p-1 text-slate-400 hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                        href={scheduleHref}
                                        aria-label="Ubah jadwal"
                                    >
                                        <Pencil
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </dl>

                            <div className="mt-1 flex items-center justify-between gap-4 rounded-xl bg-blue-50/80 px-4 py-4 sm:px-5">
                                <span>
                                    <span className="block text-sm font-semibold text-slate-700">
                                        Estimasi Biaya
                                    </span>
                                    <span className="mt-0.5 block text-xs text-slate-500">
                                        Biaya akhir dapat berubah sesuai
                                        kebutuhan perawatan
                                    </span>
                                </span>
                                <span className="shrink-0 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                                    Rp 150.000
                                </span>
                            </div>
                        </Card>
                    </section>

                    <div className="mt-6 flex flex-col-reverse justify-between gap-3 border-t border-blue-200/70 pt-5 sm:flex-row sm:items-center">
                        <Link
                            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                            href={scheduleHref}
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Kembali
                        </Link>
                        <Button
                            className="h-12 rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700 disabled:bg-emerald-700/50 sm:w-auto"
                            disabled={!hasCompleteBooking || confirmed}
                            onClick={() => {
                                setConfirmed(true);
                            }}
                            type="button"
                        >
                            {confirmed
                                ? 'Reservasi Terkonfirmasi'
                                : 'Konfirmasi & Buat Tiket Reservasi'}
                            {confirmed ? (
                                <Check data-icon="inline-end" />
                            ) : (
                                <ChevronRight data-icon="inline-end" />
                            )}
                        </Button>
                    </div>

                    {confirmed && (
                        <p
                            aria-live="polite"
                            className="mt-4 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm leading-6 font-medium text-emerald-900"
                            role="status"
                        >
                            Reservasi Anda telah dikonfirmasi. Tim K4PETCARE
                            akan membantu kebutuhan anabul Anda.
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
}
