import { AuthLayout } from '@/Layouts/AuthLayout';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from '@/lib/link';
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';

function RegisterContent() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [messageIsError, setMessageIsError] = useState(false);

    function handleRequestCode() {
        setMessage(null);
        setMessageIsError(false);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage(null);
        setMessageIsError(false);

        const formData = new FormData(event.currentTarget);
        if (formData.get('password') !== formData.get('confirm-password')) {
            setMessage(
                'Konfirmasi password belum sama. Periksa kembali kedua kolom.',
            );
            setMessageIsError(true);
            return;
        }

        if (!formData.get('verification-code')) {
            setMessage('Masukkan kode verifikasi untuk melanjutkan.');
            setMessageIsError(true);
            return;
        }

        setMessage(
            'Tampilan saja: verifikasi dan pendaftaran belum tersambung, jadi data Anda belum dikirim.',
        );
    }

    return (
        <Card className="w-full max-w-2xl gap-0 rounded-[1.6rem] border border-slate-200 bg-white p-6 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.35)] ring-0 sm:p-8 lg:h-full lg:justify-center lg:p-9">
            <CardHeader className="gap-0 px-0 pt-0 pb-6">
                <p className="text-sm font-semibold text-emerald-700">
                    Mulai di K4PETCARE
                </p>
                <CardTitle className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
                    Buat akun pelanggan
                </CardTitle>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                    Daftarkan diri Anda agar lebih mudah mengatur perawatan
                    anabul.
                </p>
            </CardHeader>

            <CardContent className="px-0 pb-0">
                <form className="space-y-5" onSubmit={handleSubmit}>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="first-name"
                            >
                                Nama Depan
                            </Label>
                            <div className="relative">
                                <UserRound
                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    autoComplete="given-name"
                                    className="h-12 rounded-xl bg-white pl-10 text-sm placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                    id="first-name"
                                    name="first-name"
                                    placeholder="Nama depan"
                                    required
                                    type="text"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="last-name"
                            >
                                Nama Belakang
                            </Label>
                            <div className="relative">
                                <UserRound
                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    autoComplete="family-name"
                                    className="h-12 rounded-xl bg-white pl-10 text-sm placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                    id="last-name"
                                    name="last-name"
                                    placeholder="Nama belakang"
                                    required
                                    type="text"
                                />
                            </div>
                        </div>

                        <div className="space-y-2 sm:col-span-2">
                            <Label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="register-email"
                            >
                                Email
                            </Label>
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <div className="relative min-w-0 flex-1">
                                    <Mail
                                        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <Input
                                        autoComplete="email"
                                        className="h-12 rounded-xl bg-white pl-10 text-sm placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                        id="register-email"
                                        name="email"
                                        placeholder="nama@email.com"
                                        required
                                        type="email"
                                    />
                                </div>
                                <Button
                                    className="h-12 w-full shrink-0 rounded-xl border border-emerald-700 bg-transparent px-5 text-sm font-bold text-emerald-800 hover:bg-transparent hover:text-emerald-900 focus-visible:ring-emerald-700 sm:w-auto"
                                    onClick={handleRequestCode}
                                    type="button"
                                    variant="outline"
                                >
                                    <Mail
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Kirim kode
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-2 sm:col-span-2">
                            <Label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="verification-code"
                            >
                                Verifikasi Email
                            </Label>
                            <Input
                                autoComplete="one-time-code"
                                className="h-12 min-w-0 rounded-xl bg-white text-center text-lg font-bold tracking-[0.35em] placeholder:text-sm placeholder:font-normal placeholder:tracking-normal focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                id="verification-code"
                                inputMode="numeric"
                                maxLength={6}
                                name="verification-code"
                                pattern="[0-9]{6}"
                                placeholder="Masukkan 6 digit kode"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="register-password"
                            >
                                Password
                            </Label>
                            <div className="relative">
                                <LockKeyhole
                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    autoComplete="new-password"
                                    className="h-12 rounded-xl bg-white pr-12 pl-10 text-sm placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                    id="register-password"
                                    minLength={8}
                                    name="password"
                                    placeholder="Minimal 8 karakter"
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

                        <div className="space-y-2">
                            <Label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="confirm-password"
                            >
                                Konfirmasi Password
                            </Label>
                            <div className="relative">
                                <LockKeyhole
                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    autoComplete="new-password"
                                    className="h-12 rounded-xl bg-white pr-12 pl-10 text-sm placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                    id="confirm-password"
                                    minLength={8}
                                    name="confirm-password"
                                    placeholder="Masukkan kembali password"
                                    required
                                    type={
                                        showConfirmation ? 'text' : 'password'
                                    }
                                />
                                <button
                                    aria-label={
                                        showConfirmation
                                            ? 'Sembunyikan konfirmasi password'
                                            : 'Tampilkan konfirmasi password'
                                    }
                                    aria-pressed={showConfirmation}
                                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-slate-500 transition-colors hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none focus-visible:ring-inset"
                                    onClick={() =>
                                        setShowConfirmation(
                                            (visible) => !visible,
                                        )
                                    }
                                    type="button"
                                >
                                    {showConfirmation ? (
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

                    <label
                        className="flex cursor-pointer items-start gap-2.5 text-sm leading-5 text-slate-700"
                        htmlFor="terms"
                    >
                        <input
                            className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#10B981] focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:outline-none"
                            id="terms"
                            name="terms"
                            required
                            type="checkbox"
                        />
                        <span>
                            Saya menyetujui{' '}
                            <strong className="font-semibold text-slate-900">
                                Syarat & Ketentuan
                            </strong>{' '}
                            K4PETCARE.
                        </span>
                    </label>

                    {message && (
                        <p
                            aria-live="polite"
                            className={`rounded-xl border px-3.5 py-3 text-sm leading-5 ${
                                messageIsError
                                    ? 'border-rose-200 bg-rose-50 text-rose-900'
                                    : 'border-amber-200 bg-amber-50 text-amber-950'
                            }`}
                            role={messageIsError ? 'alert' : 'status'}
                        >
                            {message}
                        </p>
                    )}

                    <Button
                        className="h-12 w-full rounded-xl bg-[#10B981] text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700"
                        type="submit"
                    >
                        Daftar Akun Baru
                    </Button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-600">
                    Sudah punya akun?{' '}
                    <Link
                        className="font-bold text-emerald-700 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                        href="/login"
                    >
                        Masuk di sini
                    </Link>
                </p>
            </CardContent>
        </Card>
    );
}

export default function RegisterPage() {
    return (
        <AuthLayout>
            <RegisterContent />
        </AuthLayout>
    );
}
