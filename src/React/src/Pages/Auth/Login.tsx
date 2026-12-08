import { AuthLayout } from '@/Layouts/AuthLayout';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from '@/lib/link';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';

function LoginContent() {
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage(
            'Fitur masuk belum tersambung. Silakan hubungi tim K4PETCARE melalui WhatsApp.',
        );
    }

    return (
        <Card className="w-full gap-0 rounded-[1.6rem] border border-slate-200 bg-white p-6 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.35)] ring-0 sm:p-8 lg:h-full lg:justify-center lg:p-9">
            <CardHeader className="gap-0 px-0 pt-0 pb-6">
                <p className="text-sm font-semibold text-emerald-700">
                    Akun pelanggan
                </p>
                <CardTitle className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-[2.15rem]">
                    Selamat datang kembali
                </CardTitle>
                <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                    Masuk untuk melihat jadwal dan kabar terbaru tentang anabul
                    Anda.
                </p>
            </CardHeader>

            <CardContent className="px-0 pb-0">
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-2.5">
                        <Label
                            className="text-sm font-semibold text-slate-800 sm:text-base"
                            htmlFor="login-identifier"
                        >
                            Email / Username
                        </Label>
                        <div className="relative">
                            <Mail
                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <Input
                                autoComplete="username"
                                className="h-14 rounded-xl bg-white pl-11 text-base placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                id="login-identifier"
                                name="identifier"
                                placeholder="nama@email.com atau username"
                                required
                                type="text"
                            />
                        </div>
                    </div>

                    <div className="space-y-2.5">
                        <Label
                            className="text-sm font-semibold text-slate-800 sm:text-base"
                            htmlFor="login-password"
                        >
                            Password
                        </Label>
                        <div className="relative">
                            <LockKeyhole
                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <Input
                                autoComplete="current-password"
                                className="h-14 rounded-xl bg-white pr-12 pl-11 text-base placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                id="login-password"
                                name="password"
                                placeholder="Masukkan password"
                                required
                                type={showPassword ? 'text' : 'password'}
                            />
                            <button
                                aria-label={
                                    showPassword
                                        ? 'Sembunyikan password'
                                        : 'Tampilkan password'
                                }
                                aria-pressed={showPassword}
                                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-slate-500 transition-colors hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none focus-visible:ring-inset"
                                onClick={() =>
                                    setShowPassword((visible) => !visible)
                                }
                                type="button"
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

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <label
                            className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 sm:text-[0.95rem]"
                            htmlFor="remember-me"
                        >
                            <input
                                className="size-4 cursor-pointer rounded border-slate-300 accent-[#10B981] focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:outline-none"
                                id="remember-me"
                                name="remember"
                                type="checkbox"
                            />
                            Ingat Saya
                        </label>
                        <Link
                            className="rounded-sm text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                            href="/forgot-password"
                        >
                            Lupa Password?
                        </Link>
                    </div>

                    {message && (
                        <p
                            aria-live="polite"
                            className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm leading-5 text-amber-950"
                            role="status"
                        >
                            {message}
                        </p>
                    )}

                    <Button
                        className="h-14 w-full rounded-xl bg-[#10B981] text-base font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-emerald-700 focus-visible:ring-emerald-700"
                        type="submit"
                    >
                        Masuk ke Dashboard
                    </Button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-600 sm:text-base">
                    Belum punya akun?{' '}
                    <Link
                        className="font-bold text-emerald-700 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                        href="/register"
                    >
                        Daftar sekarang
                    </Link>
                </p>
            </CardContent>
        </Card>
    );
}

export default function LoginPage() {
    return (
        <AuthLayout>
            <LoginContent />
        </AuthLayout>
    );
}
