import { useEmployeePortalChrome } from '@/lib/employee-portal-theme';
import Link from '@/lib/link';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    LoaderCircle,
    Mail,
    ShieldCheck,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';

import { AuthBrandPanel } from '@/Pages/EmployeePortal/components/AuthBrandPanel';
import { Button } from '@/admin-ui/button';
import { Card, CardContent } from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';

const REMEMBER_KEY = 'k4petcare.employee.identifier';

/**
 * Placeholder pengajuan reset password. Ganti dengan request ke API
 * (mis. POST /api/employee-portal/password-reset) saat backend tersedia.
 */
async function requestPasswordReset(identifier: string) {
    await new Promise((resolve) => setTimeout(resolve, 600));

    if (!identifier) {
        throw new Error('Email atau ID pegawai wajib diisi.');
    }
}

export default function ForgotPasswordView() {
    useEmployeePortalChrome();
    const [identifier, setIdentifier] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sent, setSent] = useState(false);

    useEffect(() => {
        const savedIdentifier = window.localStorage.getItem(REMEMBER_KEY);
        if (savedIdentifier) setIdentifier(savedIdentifier);
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;

        setError(null);
        setLoading(true);

        try {
            await requestPasswordReset(identifier.trim());
            setSent(true);
        } catch {
            setError(
                'Permintaan reset belum bisa dikirim. Coba lagi beberapa saat.',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900 lg:grid lg:h-dvh lg:grid-cols-2">
            <AuthBrandPanel />

            <main className="flex flex-1 flex-col px-4 py-8 sm:px-8 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:px-12 lg:py-10 xl:px-16">
                <div className="m-auto w-full max-w-lg">
                    <Link
                        href="/employee-portal/login"
                        className="mb-6 inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-emerald-700 underline-offset-4 transition-colors hover:text-emerald-800 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali ke halaman masuk
                    </Link>

                    <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                        Reset password
                    </h1>
                    <p className="mt-2 text-[15px] leading-7 text-slate-600">
                        Minta password sementara baru untuk akun pegawai Anda.
                    </p>

                    <Card className="mt-8 rounded-xl border-0 bg-white shadow-sm ring-1 ring-slate-200/70 [--card-spacing:--spacing(7)] sm:[--card-spacing:--spacing(9)]">
                        <CardContent className="flex flex-col">
                            {sent ? (
                                <div className="mt-7 space-y-6">
                                    <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3.5">
                                        <CheckCircle2
                                            className="mt-0.5 size-4 shrink-0 text-emerald-700"
                                            aria-hidden="true"
                                        />
                                        <div>
                                            <p className="text-[13px] font-semibold text-emerald-900">
                                                Permintaan reset terkirim
                                            </p>
                                            <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                                                Super Admin akan membuatkan
                                                password sementara untuk{' '}
                                                <span className="font-semibold">
                                                    {identifier.trim()}
                                                </span>
                                                . Password disampaikan lewat
                                                jalur internal, bukan email.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="border-t border-slate-100 pt-7">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="h-13 w-full gap-2 rounded-lg border-slate-300 bg-white text-sm font-semibold text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-50"
                                            render={
                                                <Link href="/employee-portal/login" />
                                            }
                                        >
                                            <ArrowLeft
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            Kembali ke halaman masuk
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="mt-7">
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="reset-identifier"
                                            className="flex items-center gap-2 text-[13px] font-semibold text-slate-700"
                                        >
                                            <Mail
                                                className="size-4 shrink-0 text-slate-400"
                                                aria-hidden="true"
                                            />
                                            Email / ID Pegawai
                                        </label>
                                        <Input
                                            id="reset-identifier"
                                            name="reset-identifier"
                                            type="text"
                                            inputMode="email"
                                            autoComplete="username"
                                            autoCapitalize="none"
                                            spellCheck={false}
                                            placeholder="nama@k4petcare.id atau K4-SA-014"
                                            value={identifier}
                                            onChange={(e) => {
                                                setIdentifier(e.target.value);
                                                setError(null);
                                            }}
                                            aria-invalid={Boolean(error)}
                                            aria-describedby={
                                                error
                                                    ? 'reset-error'
                                                    : 'reset-hint'
                                            }
                                            className="h-15 border-slate-300 bg-white px-3.5 text-base placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                            required
                                        />
                                    </div>

                                    {error ? (
                                        <p
                                            role="alert"
                                            id="reset-error"
                                            className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] font-medium text-red-700"
                                        >
                                            <AlertCircle
                                                className="mt-px size-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                            {error}
                                        </p>
                                    ) : null}

                                    <div className="mt-7 flex flex-col gap-3 border-t border-slate-100 pt-7 sm:flex-row sm:items-center sm:justify-end">
                                        <Button
                                            type="submit"
                                            disabled={loading}
                                            className="h-13 w-full gap-2 rounded-lg bg-[#10B981] px-6 text-[15px] font-semibold text-white shadow-sm shadow-emerald-500/30 transition-colors hover:bg-emerald-600 disabled:opacity-70 sm:w-auto sm:min-w-40"
                                        >
                                            {loading ? (
                                                <>
                                                    <LoaderCircle
                                                        className="size-4 animate-spin"
                                                        aria-hidden="true"
                                                    />
                                                    Mengirim
                                                </>
                                            ) : (
                                                'Send Code'
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            )}
                        </CardContent>
                    </Card>

                    <div className="mt-7 flex flex-col gap-2 text-[13px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                        <p className="flex items-center gap-1.5">
                            <ShieldCheck
                                className="size-4 shrink-0 text-emerald-600"
                                aria-hidden="true"
                            />
                            Akses hanya untuk pegawai K4PetCare.
                        </p>
                        <p className="text-xs text-slate-400">
                            © K4PetCare. Hak cipta dilindungi.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
