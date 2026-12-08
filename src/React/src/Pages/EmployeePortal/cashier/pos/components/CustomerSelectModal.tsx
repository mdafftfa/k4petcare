import {
    ChevronRight,
    Phone,
    Search,
    SearchX,
    UserRound,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Badge } from '@/admin-ui/badge';
import { Button } from '@/admin-ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/admin-ui/dialog';
import { Input } from '@/admin-ui/input';
import { cn } from '@/lib/utils';
import { PetProfileCard } from '@/Pages/EmployeePortal/components/PetProfileCard';

export type CustomerPet = {
    id: string;
    name: string;
    species: string;
    breed?: string;
};

export type PosCustomer = {
    id: string;
    name: string;
    /** Nomor WhatsApp tanpa kode negara, format `08xx-xxxx-xxxx`. */
    whatsapp: string;
    email: string | null;
    /** `null` berarti pelanggan non-member. */
    membership: 'Gold' | 'Silver' | null;
    pets: CustomerPet[];
};

/** Opsi cepat untuk transaksi tanpa data pelanggan. */
export const WALK_IN_CUSTOMER: PosCustomer = {
    id: 'walk-in',
    name: 'Tamu Walk-in',
    whatsapp: '',
    email: null,
    membership: null,
    pets: [],
};

/**
 * Salinan data pelanggan terdaftar dari database `k4petcare-client`
 * (profil pelanggan + hewan peliharaan). Nama pertama mengikuti profil default
 * di `k4petcare-client/lib/customer-profile.ts`.
 *
 * TODO(integration): ganti dengan `fetch(`${K4_API_URL}/customers`)` lalu
 * petakan hasilnya ke `PosCustomer`.
 */
export const DEMO_CUSTOMERS: PosCustomer[] = [
    {
        id: 'cust-alya',
        name: 'Alya Pratama',
        whatsapp: '0812-3456-7890',
        email: 'alya.pratama@example.com',
        membership: 'Gold',
        pets: [
            {
                id: 'pet-mimi',
                name: 'Mimi',
                species: 'Kucing',
                breed: 'Anggora',
            },
            {
                id: 'pet-milo',
                name: 'Milo',
                species: 'Anjing',
                breed: 'Golden Retriever',
            },
        ],
    },
    {
        id: 'cust-rina',
        name: 'Rina Kusuma',
        whatsapp: '0813-2211-4455',
        email: 'rina.kusuma@example.com',
        membership: 'Silver',
        pets: [
            {
                id: 'pet-chiko',
                name: 'Chiko',
                species: 'Kucing',
                breed: 'Persia',
            },
        ],
    },
    {
        id: 'cust-fajar',
        name: 'Fajar Nugraha',
        whatsapp: '0857-8899-1020',
        email: 'fajar.nugraha@example.com',
        membership: 'Gold',
        pets: [
            {
                id: 'pet-luna',
                name: 'Luna',
                species: 'Anjing',
                breed: 'Poodle',
            },
            {
                id: 'pet-boni',
                name: 'Boni',
                species: 'Kucing',
                breed: 'Domestik',
            },
        ],
    },
    {
        id: 'cust-sinta',
        name: 'Sinta Wulandari',
        whatsapp: '0821-4455-7788',
        email: 'sinta.wulandari@example.com',
        membership: null,
        pets: [
            { id: 'pet-coco', name: 'Coco', species: 'Kelinci', breed: 'Rex' },
        ],
    },
    {
        id: 'cust-dimas',
        name: 'Dimas Prakoso',
        whatsapp: '0896-1122-3344',
        email: 'dimas.prakoso@example.com',
        membership: 'Silver',
        pets: [
            {
                id: 'pet-rocky',
                name: 'Rocky',
                species: 'Anjing',
                breed: 'Beagle',
            },
        ],
    },
    {
        id: 'cust-nadia',
        name: 'Nadia Safira',
        whatsapp: '0819-3344-5566',
        email: 'nadia.safira@example.com',
        membership: 'Gold',
        pets: [
            {
                id: 'pet-oreo',
                name: 'Oreo',
                species: 'Kucing',
                breed: 'British Shorthair',
            },
            {
                id: 'pet-mochi',
                name: 'Mochi',
                species: 'Kucing',
                breed: 'Scottish Fold',
            },
        ],
    },
    {
        id: 'cust-yuni',
        name: 'Yuni Kartika',
        whatsapp: '0878-5566-9911',
        email: 'yuni.kartika@example.com',
        membership: null,
        pets: [
            {
                id: 'pet-bruno',
                name: 'Bruno',
                species: 'Anjing',
                breed: 'Shih Tzu',
            },
        ],
    },
];

const MEMBERSHIP_STYLES: Record<'Gold' | 'Silver', string> = {
    Gold: 'border-amber-200 bg-amber-50 text-amber-700',
    Silver: 'border-slate-200 bg-slate-100 text-slate-600',
};

const SEARCH_CLASSES =
    'h-9 rounded-lg border-slate-200 bg-white pl-8 pr-8 text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';

function getInitials(name: string) {
    const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');

    return initials || 'K4';
}

function onlyDigits(value: string) {
    return value.replace(/\D/g, '');
}

function matchesQuery(customer: PosCustomer, query: string) {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;

    const haystack = [
        customer.name,
        customer.email ?? '',
        customer.whatsapp,
        ...customer.pets.map((pet) => pet.name),
        ...customer.pets.map((pet) => pet.species),
        ...customer.pets.map((pet) => pet.breed ?? ''),
    ]
        .join(' ')
        .toLowerCase();

    if (haystack.includes(needle)) return true;

    const digits = onlyDigits(needle);
    return digits.length >= 3 && onlyDigits(customer.whatsapp).includes(digits);
}

export type CustomerSelectModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (customer: PosCustomer) => void;
    /** ID pelanggan yang sedang dipakai, ditandai dengan ikon centang. */
    selectedCustomerId?: string;
};

export function CustomerSelectModal({
    open,
    onOpenChange,
    onSelect,
    selectedCustomerId,
}: CustomerSelectModalProps) {
    const [query, setQuery] = useState('');
    const searchRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (open) setQuery('');
    }, [open]);

    const results = useMemo(
        () =>
            DEMO_CUSTOMERS.filter((customer) => matchesQuery(customer, query)),
        [query],
    );

    const isWalkInSelected = selectedCustomerId === WALK_IN_CUSTOMER.id;

    const choose = (customer: PosCustomer) => {
        onSelect(customer);
        onOpenChange(false);
    };

    const chooseFirstResult = () => {
        const first = results[0];
        if (first) choose(first);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                showCloseButton={false}
                initialFocus={() => searchRef.current}
                className="max-w-xl gap-0 overflow-hidden rounded-2xl p-0"
            >
                <DialogHeader className="relative gap-1 border-b border-slate-100 px-5 py-4">
                    <div className="flex items-start gap-3 pr-8">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <Users className="size-4.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <DialogTitle className="text-base font-bold text-slate-900">
                                Pilih Pelanggan
                            </DialogTitle>
                            <DialogDescription className="mt-0.5 text-xs leading-5 text-slate-500">
                                Hubungkan transaksi POS dengan pelanggan
                                terdaftar dari database k4petcare-client, atau
                                pilih Tamu Walk-in.
                            </DialogDescription>
                        </div>
                    </div>

                    <DialogClose
                        render={
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="absolute top-3 right-3 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            />
                        }
                    >
                        <X />
                        <span className="sr-only">Tutup</span>
                    </DialogClose>
                </DialogHeader>

                <div className="border-b border-slate-100 px-5 py-3">
                    <label htmlFor="pos-customer-search" className="sr-only">
                        Cari pelanggan berdasarkan nama, nomor WhatsApp, atau
                        nama hewan
                    </label>
                    <div className="relative">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                        />
                        <Input
                            id="pos-customer-search"
                            ref={searchRef}
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    chooseFirstResult();
                                }
                            }}
                            placeholder="Cari nama, No. WA, atau nama hewan…"
                            autoComplete="off"
                            className={SEARCH_CLASSES}
                        />
                        {query ? (
                            <button
                                type="button"
                                onClick={() => setQuery('')}
                                aria-label="Hapus kata kunci pencarian pelanggan"
                                className="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                            >
                                <X className="size-3" aria-hidden="true" />
                            </button>
                        ) : null}
                    </div>
                    <p className="mt-1.5 text-[10px] leading-4 text-slate-400">
                        {query.trim()
                            ? `${results.length} pelanggan cocok dengan pencarian`
                            : `${DEMO_CUSTOMERS.length} pelanggan terdaftar · pencarian juga mencakup nama hewan`}
                    </p>
                </div>

                <div className="max-h-[52vh] overflow-y-auto p-2">
                    <button
                        type="button"
                        onClick={() => choose(WALK_IN_CUSTOMER)}
                        aria-pressed={isWalkInSelected}
                        className={cn(
                            'flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                            isWalkInSelected
                                ? 'border-emerald-300 bg-emerald-50/70'
                                : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/40',
                        )}
                    >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                            <UserRound className="size-4" aria-hidden="true" />
                        </span>

                        <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-slate-900">
                                Tamu Walk-in
                            </span>
                            <span className="block text-[11px] text-slate-500">
                                Transaksi cepat tanpa data pelanggan
                            </span>
                        </span>

                        <span className="shrink-0 text-[10px] font-bold tracking-wide text-emerald-600 uppercase">
                            Opsi cepat
                        </span>
                        <ChevronRight
                            className="size-4 shrink-0 text-slate-400"
                            aria-hidden="true"
                        />
                    </button>

                    <div className="my-2 flex items-center gap-2 px-1">
                        <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                            Pelanggan terdaftar
                        </span>
                        <span
                            className="h-px flex-1 bg-slate-100"
                            aria-hidden="true"
                        />
                    </div>

                    {results.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center">
                            <span className="flex size-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                <SearchX
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-3 text-sm font-semibold text-slate-900">
                                Pelanggan tidak ditemukan
                            </p>
                            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                                Coba nama lain, nomor WhatsApp tanpa tanda baca,
                                atau nama hewan peliharaan.
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setQuery('')}
                                className="mt-3 h-8 rounded-lg border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Reset pencarian
                            </Button>
                        </div>
                    ) : (
                        <ul className="space-y-1">
                            {results.map((customer) => {
                                const selected =
                                    customer.id === selectedCustomerId;
                                const visiblePets = customer.pets.slice(0, 3);
                                const hiddenPets =
                                    customer.pets.length - visiblePets.length;

                                return (
                                    <li key={customer.id}>
                                        <button
                                            type="button"
                                            onClick={() => choose(customer)}
                                            aria-pressed={selected}
                                            className={cn(
                                                'flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                                                selected
                                                    ? 'border-emerald-300 bg-emerald-50/70'
                                                    : 'border-transparent bg-white hover:border-slate-200 hover:bg-slate-50',
                                            )}
                                        >
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700">
                                                {getInitials(customer.name)}
                                            </span>

                                            <span className="min-w-0 flex-1">
                                                <span className="flex flex-wrap items-center gap-1.5">
                                                    <span className="truncate text-sm font-semibold text-slate-900">
                                                        {customer.name}
                                                    </span>
                                                    {customer.membership ? (
                                                        <span
                                                            className={cn(
                                                                'inline-flex items-center rounded-full border px-1.5 py-0.5 text-[9px] font-bold',
                                                                MEMBERSHIP_STYLES[
                                                                    customer
                                                                        .membership
                                                                ],
                                                            )}
                                                        >
                                                            {
                                                                customer.membership
                                                            }
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                                                            Non-member
                                                        </span>
                                                    )}
                                                </span>

                                                <span className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                                                    <Phone
                                                        className="size-3"
                                                        aria-hidden="true"
                                                    />
                                                    {customer.whatsapp}
                                                </span>

                                                {visiblePets.length > 0 ? (
                                                    <span className="mt-1 flex flex-wrap items-center gap-1">
                                                        {visiblePets.map(
                                                            (pet) => (
                                                                <Badge
                                                                    key={pet.id}
                                                                    variant="outline"
                                                                    className="rounded-full border-slate-200 bg-white px-1.5 text-[9px] font-semibold text-slate-600"
                                                                >
                                                                    {pet.name} ·{' '}
                                                                    {
                                                                        pet.species
                                                                    }
                                                                </Badge>
                                                            ),
                                                        )}
                                                        {hiddenPets > 0 ? (
                                                            <span className="text-[9px] font-semibold text-slate-400">
                                                                +{hiddenPets}{' '}
                                                                hewan
                                                            </span>
                                                        ) : null}
                                                    </span>
                                                ) : null}
                                            </span>

                                            <span className="flex size-5 shrink-0 items-center justify-center self-center">
                                                {selected ? (
                                                    <span className="flex size-5 items-center justify-center rounded-full bg-emerald-600 text-white">
                                                        <ChevronRight
                                                            className="size-3"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                ) : (
                                                    <ChevronRight
                                                        className="size-4 text-slate-300"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </span>
                                        </button>
                                        {selected && visiblePets.length > 0 ? (
                                            <div className="mt-2 ml-12 space-y-2">
                                                {visiblePets.map((pet) => (
                                                    <PetProfileCard
                                                        key={pet.id}
                                                        compact
                                                        petName={pet.name}
                                                        species={pet.species}
                                                        breed={pet.breed}
                                                        ownerName={
                                                            customer.name
                                                        }
                                                        ownerPhone={
                                                            customer.whatsapp
                                                        }
                                                    />
                                                ))}
                                            </div>
                                        ) : null}
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                <DialogFooter className="gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:justify-between">
                    <p className="text-[10px] leading-4 text-slate-400">
                        Tekan Enter untuk memilih hasil teratas.
                    </p>
                    <DialogClose
                        render={
                            <Button
                                type="button"
                                variant="outline"
                                className="h-9 rounded-lg border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            />
                        }
                    >
                        Batal
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default CustomerSelectModal;
