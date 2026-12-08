import { useEmployeePortalChrome } from '@/lib/employee-portal-theme';
import Link from '@/lib/link';
import { useRouter } from '@/lib/navigation';
import {
    AlertCircle,
    Eye,
    EyeOff,
    LoaderCircle,
    Lock,
    Mail,
    ShieldCheck,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';

import { AuthBrandPanel } from '@/Pages/EmployeePortal/components/AuthBrandPanel';
import { Button } from '@/admin-ui/button';
import { Card, CardContent } from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';

type EmployeeRole = 'superadmin' | 'cashier' | 'doctor' | 'groomer';

const REMEMBER_KEY = 'k4petcare.employee.identifier';

/**
 * Placeholder autentikasi. Backend yang memverifikasi credentials dan
 * mengembalikan role pegawai; di sini role hanya diturunkan dari identifier
 * agar alur redirect bisa diuji sebelum API tersedia.
 */
async function verifyEmployeeCredentials(
    identifier: string,
): Promise<EmployeeRole> {
    await new Promise((resolve) => setTimeout(resolve, 700));

    const value = identifier.toLowerCase();
    if (value.includes('kasir') || value.includes('cashier')) return 'cashier';
    if (value.includes('dokter') || value.includes('doctor')) return 'doctor';
    if (value.includes('groomer')) return 'groomer';
    return 'superadmin';
}

export default function EmployeeLoginView() {
    useEmployeePortalChrome();
    const router = useRouter();
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberSession, setRememberSession] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const savedIdentifier = window.localStorage.getItem(REMEMBER_KEY);
        if (savedIdentifier) {
            setIdentifier(savedIdentifier);
            setRememberSession(true);
        }
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;

        setError(null);
        setLoading(true);

        try {
            const value = identifier.trim();
            const role = await verifyEmployeeCredentials(value);

            if (rememberSession) {
                window.localStorage.setItem(REMEMBER_KEY, value);
            } else {
                window.localStorage.removeItem(REMEMBER_KEY);
            }

            router.push(`/employee-portal/${role}`);
        } catch {
            setError(
                'Akun belum bisa diverifikasi. Periksa email atau ID pegawai, lalu coba lagi.',
            );
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900 lg:grid lg:h-dvh lg:grid-cols-2">
            <AuthBrandPanel />

            <main className="flex flex-1 flex-col px-4 py-8 sm:px-8 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:px-12 lg:py-10 xl:px-16">
                <div className="m-auto w-full max-w-lg">
                    <h1 className="text-3xl font-semibold tracking-tight text-balance text-slate-950 sm:text-4xl">
                        Masuk ke portal pegawai
                    </h1>
                    <p className="mt-2 text-[15px] leading-7 text-pretty text-slate-600">
                        Gunakan akun pegawai untuk membuka modul sesuai peran
                        dan memulai shift hari ini.
                    </p>

                    <Card className="mt-8 rounded-xl border-0 bg-white shadow-sm ring-1 ring-slate-200/70 [--card-spacing:--spacing(7)] sm:[--card-spacing:--spacing(9)]">
                        <CardContent className="flex flex-col">
                            <form
                                onSubmit={handleLogin}
                                className="flex flex-col"
                            >
                                <div className="mt-7 space-y-6">
                                    <div className="space-y-2">
                                        <label
                                            htmlFor="identifier"
                                            className="flex items-center gap-2 text-[13px] font-semibold text-slate-700"
                                        >
                                            <Mail
                                                className="size-4 shrink-0 text-slate-400"
                                                aria-hidden="true"
                                            />
                                            Email / ID Pegawai
                                        </label>
                                        <Input
                                            id="identifier"
                                            name="identifier"
                                            type="text"
                                            inputMode="email"
                                            autoComplete="username"
                                            autoCapitalize="none"
                                            spellCheck={false}
                                            placeholder="nama@k4petcare.id"
                                            value={identifier}
                                            onChange={(e) => {
                                                setIdentifier(e.target.value);
                                                setError(null);
                                            }}
                                            aria-invalid={Boolean(error)}
                                            aria-describedby={
                                                error
                                                    ? 'login-error'
                                                    : 'identifier-hint'
                                            }
                                            className="h-15 border-slate-300 bg-white px-3.5 text-base placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label
                                            htmlFor="password"
                                            className="flex items-center gap-2 text-[13px] font-semibold text-slate-700"
                                        >
                                            <Lock
                                                className="size-4 shrink-0 text-slate-400"
                                                aria-hidden="true"
                                            />
                                            Password
                                        </label>
                                        <div className="relative">
                                            <Input
                                                id="password"
                                                name="password"
                                                type={
                                                    showPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                autoComplete="current-password"
                                                placeholder="Masukkan password"
                                                value={password}
                                                onChange={(e) => {
                                                    setPassword(e.target.value);
                                                    setError(null);
                                                }}
                                                aria-invalid={Boolean(error)}
                                                aria-describedby={
                                                    error
                                                        ? 'login-error'
                                                        : undefined
                                                }
                                                className="h-15 border-slate-300 bg-white px-3.5 pr-14 text-base placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword(
                                                        (value) => !value,
                                                    )
                                                }
                                                aria-label={
                                                    showPassword
                                                        ? 'Sembunyikan password'
                                                        : 'Tampilkan password'
                                                }
                                                aria-pressed={showPassword}
                                                className="absolute top-1/2 right-3 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                                            >
                                                {showPassword ? (
                                                    <EyeOff
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <Eye
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                                    <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm text-slate-600 select-none">
                                        <input
                                            type="checkbox"
                                            name="remember-session"
                                            checked={rememberSession}
                                            onChange={(e) =>
                                                setRememberSession(
                                                    e.target.checked,
                                                )
                                            }
                                            className="size-4 rounded border-slate-300 accent-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                                        />
                                        Ingat sesi saya selama 30 hari
                                    </label>

                                    <Link
                                        href="/employee-portal/forgot-password"
                                        className="shrink-0 text-[13px] font-semibold whitespace-nowrap text-emerald-700 underline-offset-4 transition-colors hover:text-emerald-800 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                                    >
                                        Lupa password?
                                    </Link>
                                </div>

                                {error ? (
                                    <p
                                        role="alert"
                                        id="login-error"
                                        className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] font-medium text-red-700"
                                    >
                                        <AlertCircle
                                            className="mt-px size-4 shrink-0"
                                            aria-hidden="true"
                                        />
                                        {error}
                                    </p>
                                ) : null}

                                <div className="mt-7 flex flex-col border-t border-slate-100 pt-7 sm:flex-row sm:items-center sm:justify-end">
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
                                                Memverifikasi
                                            </>
                                        ) : (
                                            'Masuk'
                                        )}
                                    </Button>
                                </div>
                            </form>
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
