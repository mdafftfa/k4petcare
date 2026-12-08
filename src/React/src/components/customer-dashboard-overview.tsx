import { CustomerNotificationsPopover } from '@/components/customer-notifications-popover';
import { CustomerShoppingCartEntry } from '@/components/customer-shopping-cart-entry';
import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import {
    ArrowUpRight,
    CalendarDays,
    ChevronRight,
    Clock3,
    PawPrint,
    Plus,
    ShoppingBag,
    Syringe,
} from 'lucide-react';

const metrics = [
    {
        label: 'Jumlah Hewan',
        value: '2',
        note: 'Milo dan Luna',
        icon: PawPrint,
    },
    {
        label: 'Reservasi Aktif',
        value: '1',
        note: 'Grooming · 20 Okt',
        icon: CalendarDays,
    },
    {
        label: 'Total Pesanan',
        value: '3',
        note: 'Pesanan sepanjang waktu',
        icon: ShoppingBag,
    },
];

const reservationLink =
    'https://wa.me/6281553935555?text=Halo%20K4PetCare%2C%20saya%20ingin%20membuat%20reservasi%20untuk%20anabul.';

export function CustomerDashboardOverview() {
    return (
        <div className="min-h-svh bg-[#F0FDF4] text-slate-900">
            <CustomerSidebar activeItem="overview" />

            <main className="customer-page-main" id="overview">
                <div className="mx-auto max-w-6xl">
                    <header className="mb-8 flex flex-col justify-between gap-4 sm:mb-9 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-sm font-semibold text-emerald-800">
                                Ringkasan akun Anda
                            </p>
                            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                                Halo, Alya!
                            </h1>
                            <p className="mt-2 text-sm text-slate-600 sm:text-base">
                                Ini kabar terbaru untuk Anda dan anabul hari
                                ini.
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <CustomerNotificationsPopover />
                            <CustomerShoppingCartEntry />
                            <Link
                                className="inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-emerald-900/10 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-emerald-300 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                href="/"
                            >
                                Beranda K4PETCARE
                                <ArrowUpRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </div>
                    </header>

                    <section
                        aria-label="Ringkasan akun"
                        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {metrics.map((metric) => {
                            const Icon = metric.icon;

                            return (
                                <Card
                                    className="flex min-h-36 flex-row items-center justify-between rounded-xl border border-emerald-950/6 bg-white p-5 shadow-sm sm:p-6"
                                    key={metric.label}
                                >
                                    <div>
                                        <p className="text-sm font-medium text-slate-600">
                                            {metric.label}
                                        </p>
                                        <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
                                            {metric.value}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {metric.note}
                                        </p>
                                    </div>
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-[#10B981]">
                                        <Icon
                                            className="size-6"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </Card>
                            );
                        })}
                    </section>

                    <section
                        aria-labelledby="vaccine-reminder-title"
                        className="mt-7 sm:mt-8"
                    >
                        <Card className="relative overflow-hidden rounded-2xl border border-amber-200 bg-[#FFF9E7] p-0 shadow-sm">
                            <div
                                aria-hidden="true"
                                className="absolute -top-16 -right-10 size-56 rounded-full border-24 border-amber-100/70"
                            />
                            <div className="relative grid gap-6 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-center md:px-8">
                                <div className="flex items-start gap-4">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                                        <Syringe
                                            className="size-6"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <p className="text-xs font-bold text-amber-800">
                                            Pengingat kesehatan Milo
                                        </p>
                                        <h2
                                            className="mt-1 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                            id="vaccine-reminder-title"
                                        >
                                            Jadwal vaksin kucing sudah dekat
                                        </h2>
                                        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-700">
                                            Vaksin rabies Milo dijadwalkan pada
                                            2 November 2026. Reservasikan waktu
                                            kunjungan agar perlindungannya tetap
                                            terjaga.
                                        </p>
                                        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                                            <Clock3
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            Dalam 16 hari
                                        </p>
                                    </div>
                                </div>
                                <a
                                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    href={`${reservationLink}%20Vaksin%20rabies%20untuk%20Milo.`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    Atur Jadwal Vaksin
                                    <ChevronRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </a>
                            </div>
                        </Card>
                    </section>

                    <section
                        aria-labelledby="quick-actions-title"
                        className="mt-8 sm:mt-10"
                    >
                        <div className="mb-4 flex items-end justify-between gap-4">
                            <div>
                                <h2
                                    className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                    id="quick-actions-title"
                                >
                                    Mau melakukan apa?
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    Akses cepat untuk kebutuhan anabul Anda.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <Link
                                className="group rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                                href="/client-portal/reservations/new"
                            >
                                <Card className="flex h-full min-h-36 flex-row items-center gap-4 rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm transition-colors group-hover:border-emerald-300 sm:p-6">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                                        <Plus
                                            className="size-6"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-base font-bold text-slate-950">
                                            Buat Reservasi Baru
                                        </span>
                                        <span className="mt-1 block text-sm leading-5 text-slate-600">
                                            Pilih waktu konsultasi atau
                                            perawatan.
                                        </span>
                                    </span>
                                    <ArrowUpRight
                                        className="size-5 shrink-0 text-slate-400 transition-colors group-hover:text-emerald-700"
                                        aria-hidden="true"
                                    />
                                </Card>
                            </Link>

                            <Link
                                className="group rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                                href="/#katalog"
                            >
                                <Card className="flex h-full min-h-36 flex-row items-center gap-4 rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm transition-colors group-hover:border-emerald-300 sm:p-6">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                                        <ShoppingBag
                                            className="size-6"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-base font-bold text-slate-950">
                                            Belanja Produk
                                        </span>
                                        <span className="mt-1 block text-sm leading-5 text-slate-600">
                                            Lihat makanan dan kebutuhan pilihan
                                            untuk anabul.
                                        </span>
                                    </span>
                                    <ArrowUpRight
                                        className="size-5 shrink-0 text-slate-400 transition-colors group-hover:text-emerald-700"
                                        aria-hidden="true"
                                    />
                                </Card>
                            </Link>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}
