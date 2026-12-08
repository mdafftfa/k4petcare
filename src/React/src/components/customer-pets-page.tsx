import type { NewPetProfile } from '@/components/add-pet-form';
import { CustomerSidebar } from '@/components/customer-sidebar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    getCustomerPets,
    subscribeToCustomerPets,
} from '@/lib/customer-pets-store';
import Link from '@/lib/link';
import {
    ArrowLeft,
    ArrowUpRight,
    CalendarDays,
    Check,
    ClipboardPlus,
    PawPrint,
    Pencil,
    Stethoscope,
    Weight,
} from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';

type PetProfile = NewPetProfile;
const emptyPetProfiles: PetProfile[] = [];

export function CustomerPetsPage() {
    const petProfiles = useSyncExternalStore(
        subscribeToCustomerPets,
        getCustomerPets,
        () => emptyPetProfiles,
    );
    const [medicalPetId, setMedicalPetId] = useState<string | null>(null);
    const medicalPet =
        petProfiles.find((pet) => pet.id === medicalPetId) ?? null;

    return (
        <div className="min-h-svh bg-[#F3F4F6] text-slate-900">
            <CustomerSidebar activeItem="pets" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-6xl">
                    <Link
                        className="mb-5 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-slate-600 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        href="/client-portal/dashboard"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali ke overview
                    </Link>

                    <header className="mb-8 flex flex-col justify-between gap-5 sm:mb-9 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-sm font-semibold text-emerald-800">
                                Profil dan catatan anabul
                            </p>
                            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                                Hewan Saya
                            </h1>
                            <p className="mt-2 text-sm text-slate-600 sm:text-base">
                                Informasi penting tentang teman berbulu Anda,
                                tersimpan dalam satu tempat.
                            </p>
                        </div>
                        {petProfiles.length > 0 && (
                            <Link
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                href="/client-portal/pets/new"
                            >
                                <PawPrint
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Tambah Hewan
                            </Link>
                        )}
                    </header>

                    {petProfiles.length === 0 ? (
                        <section
                            aria-labelledby="empty-pets-title"
                            className="flex min-h-[min(62svh,42rem)] items-center justify-center py-8"
                        >
                            <Card className="w-full max-w-2xl items-center rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-12 sm:py-14">
                                <div className="relative mb-6 flex size-36 items-center justify-center rounded-full bg-slate-100 sm:size-40">
                                    <svg
                                        aria-labelledby="confused-pet-illustration-title"
                                        className="size-28 sm:size-32"
                                        fill="none"
                                        role="img"
                                        viewBox="0 0 128 128"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <title id="confused-pet-illustration-title">
                                            Ilustrasi kucing yang kebingungan
                                        </title>
                                        <path
                                            d="M30 53 24 23l27 16a42 42 0 0 1 26 0l27-16-6 31a37 37 0 0 1 5 18c0 23-18 39-42 39S19 94 19 71a37 37 0 0 1 11-18Z"
                                            fill="#D1FAE5"
                                            stroke="#047857"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="4"
                                        />
                                        <path
                                            d="m33 40-3-9 13 8m52 1 3-10-13 8"
                                            stroke="#6EE7B7"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="4"
                                        />
                                        <path
                                            d="M43 67c4-3 9-3 13 0m16 0c4-3 9-3 13 0"
                                            stroke="#1E293B"
                                            strokeLinecap="round"
                                            strokeWidth="4"
                                        />
                                        <path
                                            d="m64 75-5 5a5 5 0 0 0 10 0l-5-5Z"
                                            fill="#10B981"
                                            stroke="#047857"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                        />
                                        <path
                                            d="M64 80v5m-4 4c2 2 6 2 8 0"
                                            stroke="#1E293B"
                                            strokeLinecap="round"
                                            strokeWidth="3"
                                        />
                                        <path
                                            d="m39 78-17-3m17 10-16 3m66-10 17-3m-17 13 16 3"
                                            stroke="#64748B"
                                            strokeLinecap="round"
                                            strokeWidth="2.5"
                                        />
                                        <path
                                            d="M91 15c0-6 9-6 9 0 0 4-4 5-4 9"
                                            stroke="#F59E0B"
                                            strokeLinecap="round"
                                            strokeWidth="3.5"
                                        />
                                        <circle
                                            cx="96"
                                            cy="30"
                                            r="2"
                                            fill="#F59E0B"
                                        />
                                        <path
                                            d="M21 99c-5-4-11 2-7 7 3 4 8 1 10 5"
                                            stroke="#94A3B8"
                                            strokeLinecap="round"
                                            strokeWidth="3"
                                        />
                                        <circle
                                            cx="28"
                                            cy="113"
                                            r="2"
                                            fill="#94A3B8"
                                        />
                                    </svg>
                                    <span
                                        aria-hidden="true"
                                        className="absolute -right-1 -bottom-1 flex size-11 items-center justify-center rounded-2xl border-4 border-white bg-[#10B981] text-white shadow-sm"
                                    >
                                        <PawPrint className="size-5" />
                                    </span>
                                </div>
                                <h2
                                    className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl"
                                    id="empty-pets-title"
                                >
                                    Belum Ada Hewan Terdaftar
                                </h2>
                                <p className="mt-3 max-w-md text-sm leading-6 text-slate-600 sm:text-base">
                                    Tambahkan profil anabul Anda untuk menyimpan
                                    informasi penting, memantau catatan
                                    kesehatan, dan mengatur perawatan dengan
                                    lebih mudah.
                                </p>
                                <div className="mt-7">
                                    <Link
                                        className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        href="/client-portal/pets/new"
                                    >
                                        <PawPrint
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Tambah Hewan Pertama Anda
                                    </Link>
                                </div>
                            </Card>
                        </section>
                    ) : (
                        <section
                            aria-label="Daftar hewan peliharaan"
                            className="grid items-start gap-5 xl:grid-cols-2"
                        >
                            {petProfiles.map((pet) => {
                                return (
                                    <Card
                                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-sm"
                                        key={pet.id}
                                    >
                                        <div className="grid grid-cols-[6.25rem_minmax(0,1fr)] sm:grid-cols-[9rem_minmax(0,1fr)]">
                                            <div className="relative min-h-32 overflow-hidden bg-emerald-50 sm:min-h-48">
                                                <img
                                                    alt={pet.imageAlt}
                                                    className="absolute inset-0 size-full object-cover"
                                                    loading="lazy"
                                                    src={pet.image}
                                                />
                                                <span className="absolute bottom-2 left-2 flex size-8 items-center justify-center rounded-lg border border-white/70 bg-white/95 text-emerald-800 shadow-sm sm:bottom-3 sm:left-3 sm:size-9">
                                                    <PawPrint
                                                        className="size-4 sm:size-[1.125rem]"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                            </div>

                                            <div className="flex min-w-0 flex-col p-3.5 sm:p-5">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <h2 className="truncate text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                                                            {pet.name}
                                                        </h2>
                                                        <p className="mt-1 line-clamp-2 text-xs leading-5 font-medium text-slate-600 sm:text-sm">
                                                            {pet.breed}
                                                        </p>
                                                    </div>
                                                    <Badge
                                                        className={`h-auto shrink-0 rounded-full border-0 px-2 py-1 text-[10px] font-bold sm:px-2.5 sm:text-xs ${
                                                            pet.statusTone ===
                                                            'healthy'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : 'bg-amber-100 text-amber-900'
                                                        }`}
                                                    >
                                                        {pet.statusTone ===
                                                            'healthy' && (
                                                            <Check
                                                                className="size-3"
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                        {pet.statusTone ===
                                                            'grooming' && (
                                                            <CalendarDays
                                                                className="size-3"
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                        {pet.status}
                                                    </Badge>
                                                </div>

                                                <div className="mt-3 flex items-center gap-2 border-y border-slate-100 py-2.5 text-xs sm:mt-4 sm:py-3 sm:text-sm">
                                                    <Weight
                                                        className="size-4 shrink-0 text-emerald-700"
                                                        aria-hidden="true"
                                                    />
                                                    <span className="text-slate-500">
                                                        Berat
                                                    </span>
                                                    <span className="ml-auto font-bold text-slate-900">
                                                        {pet.weight}
                                                    </span>
                                                </div>

                                                <div className="mt-auto grid grid-cols-2 gap-2 pt-3 sm:pt-4">
                                                    <Button
                                                        className="h-9 min-w-0 rounded-lg border-slate-300 bg-white px-2 text-[11px] font-semibold text-slate-800 hover:bg-slate-50 sm:h-10 sm:px-3 sm:text-sm"
                                                        onClick={() =>
                                                            setMedicalPetId(
                                                                pet.id,
                                                            )
                                                        }
                                                        type="button"
                                                        variant="outline"
                                                    >
                                                        <Stethoscope data-icon="inline-start" />
                                                        <span className="truncate">
                                                            Detail Medis
                                                        </span>
                                                    </Button>
                                                    <Link
                                                        className="inline-flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2 text-[11px] font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none sm:h-10 sm:gap-2 sm:px-3 sm:text-sm"
                                                        href={`/client-portal/pets/${encodeURIComponent(pet.id)}/edit`}
                                                    >
                                                        <Pencil
                                                            className="size-4 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                        <span className="truncate">
                                                            Edit Data
                                                        </span>
                                                    </Link>
                                                </div>

                                                {pet.id === 'mimi' && (
                                                    <Link
                                                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none sm:text-sm"
                                                        href="/client-portal/pets/mimi"
                                                    >
                                                        Lihat Profil & Rekam
                                                        Medis
                                                        <ArrowUpRight
                                                            className="size-3.5 shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })}
                        </section>
                    )}
                </div>
            </main>

            <Dialog
                onOpenChange={(open) => {
                    if (!open) setMedicalPetId(null);
                }}
                open={medicalPet !== null}
            >
                {medicalPet && (
                    <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:max-w-lg sm:p-6">
                        <DialogHeader className="pr-10">
                            <span className="mb-1 flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                                <ClipboardPlus
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <DialogTitle className="text-xl font-extrabold tracking-tight text-slate-950">
                                Detail Medis {medicalPet.name}
                            </DialogTitle>
                            <DialogDescription className="text-sm leading-5 text-slate-600">
                                Ringkasan informasi kesehatan yang tersimpan
                                untuk {medicalPet.name}.
                            </DialogDescription>
                        </DialogHeader>

                        <dl className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
                            <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-3 text-sm">
                                <dt className="text-slate-500">Hewan</dt>
                                <dd className="font-semibold text-slate-900">
                                    {medicalPet.breed}
                                </dd>
                            </div>
                            <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-3 text-sm">
                                <dt className="text-slate-500">Berat</dt>
                                <dd className="font-semibold text-slate-900">
                                    {medicalPet.weight}
                                </dd>
                            </div>
                            {medicalPet.details.map((detail) => (
                                <div
                                    className="grid grid-cols-[7.5rem_1fr] gap-3 py-3 text-sm"
                                    key={detail.label}
                                >
                                    <dt className="text-slate-500">
                                        {detail.label}
                                    </dt>
                                    <dd className="font-medium text-slate-800">
                                        {detail.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </DialogContent>
                )}
            </Dialog>
        </div>
    );
}
