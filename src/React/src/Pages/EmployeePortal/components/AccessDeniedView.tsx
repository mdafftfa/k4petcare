import Link from '@/lib/link';
import { ArrowLeft, ArrowRight, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import {
    EMPLOYEE_ROLE_LABELS,
    EMPLOYEE_ROLE_PATHS,
    type EmployeeRole,
} from '@/Pages/EmployeePortal/components/EmployeeAppShell';

export type AccessDeniedViewProps = {
    currentRole: EmployeeRole;
    requiredRole: EmployeeRole;
    children?: ReactNode;
};

export function AccessDeniedView({
    currentRole,
    requiredRole,
    children,
}: AccessDeniedViewProps) {
    if (currentRole === requiredRole) return children ?? null;

    return (
        <main className="flex min-h-[65dvh] items-center justify-center px-4 py-10 sm:px-6">
            <section
                aria-labelledby="access-denied-title"
                className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5"
            >
                <div className="h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />
                <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
                    <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
                        <ShieldAlert className="size-8" aria-hidden="true" />
                    </span>

                    <p className="mt-5 text-[10px] font-bold tracking-[0.16em] text-amber-700 uppercase">
                        Akses Rute Terbatas
                    </p>
                    <h1
                        id="access-denied-title"
                        className="mt-2 text-2xl font-black tracking-tight text-slate-950"
                    >
                        Halaman ini tidak tersedia untuk Anda
                    </h1>
                    <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
                        Rute ini hanya dapat diakses oleh{' '}
                        <span className="font-bold text-slate-800">
                            {EMPLOYEE_ROLE_LABELS[requiredRole]}
                        </span>
                        . Peran Anda saat ini adalah{' '}
                        <span className="font-bold text-slate-800">
                            {EMPLOYEE_ROLE_LABELS[currentRole]}
                        </span>
                        .
                    </p>

                    <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
                        <Link
                            href={EMPLOYEE_ROLE_PATHS[currentRole]}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#10B981] px-4 text-sm font-bold text-white shadow-sm shadow-emerald-600/20 transition-colors hover:bg-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Kembali ke Dashboard Saya
                        </Link>
                        <Link
                            href="/employee-portal/login"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            Ganti akun
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                    </div>
                </div>

                <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-3 text-center text-[10px] leading-relaxed text-slate-500">
                    Jika Anda memerlukan akses ini untuk tugas kerja, hubungi
                    administrator portal.
                </div>
            </section>
        </main>
    );
}

export default AccessDeniedView;
