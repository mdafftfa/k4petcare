import {
    PawPrint,
    Scissors,
    Stethoscope,
    Users,
    Wallet,
    type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';

type RoleAccent = 'emerald' | 'sky' | 'amber' | 'violet';

type RoleAccess = {
    role: string;
    modules: string;
    icon: LucideIcon;
    accent: RoleAccent;
};

const ACCENT_CLASSES: Record<RoleAccent, string> = {
    emerald: 'bg-emerald-50 text-emerald-600',
    sky: 'bg-sky-50 text-sky-600',
    amber: 'bg-amber-50 text-amber-600',
    violet: 'bg-violet-50 text-violet-600',
};

const ROLE_ACCESS: RoleAccess[] = [
    {
        role: 'Kasir',
        modules: 'POS, verifikasi pembayaran, laporan',
        icon: Wallet,
        accent: 'amber',
    },
    {
        role: 'Dokter',
        modules: 'Antrean pasien, rekam medis, resep',
        icon: Stethoscope,
        accent: 'emerald',
    },
    {
        role: 'Groomer',
        modules: 'Kanban, status live, foto before-after',
        icon: Scissors,
        accent: 'violet',
    },
    {
        role: 'Super Admin',
        modules: 'Pegawai, shift, inventaris, master data',
        icon: Users,
        accent: 'sky',
    },
];

/** Panel kiri halaman autentikasi portal, mengikuti gaya sidebar pegawai. */
export function AuthBrandPanel() {
    return (
        <aside className="flex flex-col gap-8 bg-slate-800 px-6 py-7 text-white sm:px-10 lg:h-full lg:min-h-0 lg:justify-between lg:gap-10 lg:overflow-y-auto lg:px-10 lg:py-12 xl:px-14">
            <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm shadow-emerald-900/30">
                    <PawPrint className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                    <span className="block truncate text-base font-extrabold tracking-tight text-white">
                        K4PETCARE
                    </span>
                    <span className="block truncate text-xs font-medium text-slate-400">
                        Employee Portal
                    </span>
                </span>
            </div>

            <div className="max-w-md">
                <p className="text-xl leading-snug font-semibold tracking-tight text-white sm:text-2xl">
                    Satu portal untuk kasir, praktik dokter, dan meja grooming.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    Antrean pasien, transaksi, dan status layanan tercatat di
                    tempat yang sama, jadi serah terima antar shift tidak perlu
                    ditebak.
                </p>
            </div>

            <div className="hidden lg:block">
                <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Akses per peran
                </p>
                <ul className="mt-3 space-y-2">
                    {ROLE_ACCESS.map(
                        ({ role, modules, icon: Icon, accent }) => (
                            <li
                                key={role}
                                className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10"
                            >
                                <span
                                    className={cn(
                                        'flex size-8 shrink-0 items-center justify-center rounded-lg',
                                        ACCENT_CLASSES[accent],
                                    )}
                                >
                                    <Icon
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-white">
                                        {role}
                                    </span>
                                    <span className="block text-[11px] leading-snug text-slate-400">
                                        {modules}
                                    </span>
                                </span>
                            </li>
                        ),
                    )}
                </ul>
            </div>
        </aside>
    );
}
