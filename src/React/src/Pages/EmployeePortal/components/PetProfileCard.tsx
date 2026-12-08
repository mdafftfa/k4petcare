import { AlertCircle, PawPrint, Phone, Scale, UserRound } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/lib/utils';

export type PetProfileCardProps = {
    petName: string;
    species: string;
    breed?: string | null;
    age?: string | null;
    weightKg?: number | null;
    allergies?: string | string[] | null;
    photoUrl?: string | null;
    ownerName?: string | null;
    ownerPhone?: string | null;
    className?: string;
    compact?: boolean;
};

function getAllergies(allergies: PetProfileCardProps['allergies']) {
    if (Array.isArray(allergies)) {
        return allergies.map((allergy) => allergy.trim()).filter(Boolean);
    }
    return allergies?.trim() ? [allergies.trim()] : [];
}

function hasNoKnownAllergies(allergies: string[]) {
    return (
        allergies.length > 0 &&
        allergies.every((allergy) =>
            /^(tidak ada|tidak diketahui|none|no known allergies)/i.test(
                allergy,
            ),
        )
    );
}

export function PetProfileCard({
    petName,
    species,
    breed,
    age,
    weightKg,
    allergies,
    photoUrl,
    ownerName,
    ownerPhone,
    className,
    compact = false,
}: PetProfileCardProps) {
    const [photoFailed, setPhotoFailed] = useState(false);
    const allergyItems = getAllergies(allergies);
    const knownNoAllergies = hasNoKnownAllergies(allergyItems);
    const hasAllergies = allergyItems.length > 0 && !knownNoAllergies;
    const formattedPhone = ownerPhone?.trim() ?? '';
    const phoneHref = formattedPhone.replace(/[^\d+]/g, '');

    return (
        <article
            aria-label={`Profil ${petName}`}
            className={cn(
                'overflow-hidden rounded-xl border border-slate-200 bg-white',
                compact ? 'p-3' : 'p-4 sm:p-5',
                className,
            )}
        >
            <div
                className={cn('flex items-start', compact ? 'gap-3' : 'gap-4')}
            >
                <div
                    className={cn(
                        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-violet-50 font-extrabold text-violet-700',
                        compact ? 'size-12 text-base' : 'size-16 text-xl',
                    )}
                >
                    <span aria-hidden="true">
                        {petName.trim().charAt(0).toUpperCase() || '?'}
                    </span>
                    {photoUrl && !photoFailed ? (
                        <img
                            src={photoUrl}
                            alt={`Foto ${petName}`}
                            loading="lazy"
                            onError={() => setPhotoFailed(true)}
                            className="absolute inset-0 size-full object-cover"
                        />
                    ) : null}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h3 className="truncate text-base font-extrabold text-slate-900">
                            {petName}
                        </h3>
                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                            <PawPrint className="size-3" aria-hidden="true" />
                            {species}
                        </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-medium text-slate-500">
                        Ras:{' '}
                        <span className="font-semibold text-slate-700">
                            {breed || 'Belum tersedia'}
                        </span>
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="rounded-lg bg-slate-50 px-2.5 py-2">
                            <p className="text-[9px] font-bold tracking-wide text-slate-400 uppercase">
                                Umur
                            </p>
                            <p className="mt-0.5 truncate text-xs font-semibold text-slate-800">
                                {age || 'Belum tersedia'}
                            </p>
                        </div>
                        <div className="rounded-lg bg-slate-50 px-2.5 py-2">
                            <p className="flex items-center gap-1 text-[9px] font-bold tracking-wide text-slate-400 uppercase">
                                <Scale className="size-3" aria-hidden="true" />
                                Berat badan
                            </p>
                            <p className="mt-0.5 truncate text-xs font-semibold text-slate-800">
                                {typeof weightKg === 'number' &&
                                Number.isFinite(weightKg)
                                    ? `${weightKg} kg`
                                    : 'Belum tersedia'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div
                className={cn(
                    'grid gap-2',
                    compact ? 'mt-3' : 'mt-4 sm:grid-cols-2',
                )}
            >
                <div
                    className={cn(
                        'rounded-lg border px-3 py-2.5',
                        hasAllergies
                            ? 'border-rose-200 bg-rose-50'
                            : knownNoAllergies
                              ? 'border-emerald-200 bg-emerald-50'
                              : 'border-slate-200 bg-slate-50',
                    )}
                >
                    <p
                        className={cn(
                            'flex items-center gap-1.5 text-[9px] font-bold tracking-wide uppercase',
                            hasAllergies
                                ? 'text-rose-700'
                                : knownNoAllergies
                                  ? 'text-emerald-700'
                                  : 'text-slate-500',
                        )}
                    >
                        <AlertCircle className="size-3" aria-hidden="true" />
                        Alergi
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                        {allergyItems.length > 0 ? (
                            allergyItems.map((allergy) => (
                                <span
                                    key={allergy}
                                    className={cn(
                                        'inline-flex max-w-full items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                                        hasAllergies
                                            ? 'border-rose-200 bg-white text-rose-800'
                                            : 'border-emerald-200 bg-white text-emerald-800',
                                    )}
                                >
                                    <span className="truncate">{allergy}</span>
                                </span>
                            ))
                        ) : (
                            <span className="text-[11px] font-medium text-slate-500">
                                Belum ada data alergi
                            </span>
                        )}
                    </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                    <p className="flex items-center gap-1.5 text-[9px] font-bold tracking-wide text-slate-500 uppercase">
                        <UserRound className="size-3" aria-hidden="true" />
                        Kontak pemilik
                    </p>
                    <p className="mt-1.5 truncate text-xs font-semibold text-slate-800">
                        {ownerName || 'Belum tersedia'}
                    </p>
                    {formattedPhone ? (
                        <a
                            href={`tel:${phoneHref}`}
                            className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-[11px] font-medium text-slate-600 underline-offset-2 hover:text-emerald-700 hover:underline focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                        >
                            <Phone
                                className="size-3 shrink-0"
                                aria-hidden="true"
                            />
                            <span className="truncate">{formattedPhone}</span>
                        </a>
                    ) : (
                        <p className="mt-0.5 text-[11px] text-slate-500">
                            Nomor kontak belum tersedia
                        </p>
                    )}
                </div>
            </div>
        </article>
    );
}
