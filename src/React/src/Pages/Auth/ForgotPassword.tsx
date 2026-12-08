import { AuthLayout } from '@/Layouts/AuthLayout';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from '@/lib/link';
import {
    ArrowLeft,
    Eye,
    EyeOff,
    KeyRound,
    LockKeyhole,
    Mail,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';

function ForgotPasswordContent() {
    const [message, setMessage] = useState<string | null>(null);
    const [email, setEmail] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    function handleRequestCode() {
        if (!email.trim()) {
            setMessage('Masukkan email akun terlebih dahulu.');
            return;
        }

        setMessage(
            'Tampilan simulasi. Kode verifikasi belum dikirim ke email.',
        );
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage(null);

        const formData = new FormData(event.currentTarget);
        if (
            formData.get('new-password') !==
            formData.get('confirm-new-password')
        ) {
            setMessage(
                'Konfirmasi password belum sama. Periksa kembali kedua kolom.',
            );
            return;
        }

        setMessage(
            'Tampilan simulasi. Verifikasi dan perubahan password belum tersambung.',
        );
    }

    return (
        <Card className="w-full max-w-2xl gap-0 rounded-xl border border-slate-200 bg-white p-6 shadow-md ring-0 sm:p-8">
            <CardHeader className="gap-0 px-0 pt-0 pb-6">
                <div
                    aria-hidden="true"
                    className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-[#153B35] text-emerald-200"
                >
                    <KeyRound className="size-5" />
                </div>
                <CardTitle className="text-3xl font-extrabold tracking-tight text-slate-950">
                    Atur ulang password
                </CardTitle>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                    Verifikasi email Anda, lalu buat password baru untuk akun
                    K4PETCARE.
                </p>
            </CardHeader>

            <CardContent className="px-0 pb-0">
                <form className="space-y-5" onSubmit={handleSubmit}>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2 sm:col-span-2">
                            <Label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="recovery-email"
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
                                        id="recovery-email"
                                        name="email"
                                        onChange={(event) =>
                                            setEmail(event.target.value)
                                        }
                                        placeholder="nama@email.com"
                                        required
                                        type="email"
                                        value={email}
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
                                htmlFor="recovery-code"
                            >
                                Verifikasi Email
                            </Label>
                            <Input
                                autoComplete="one-time-code"
                                className="h-12 min-w-0 rounded-xl bg-white text-center text-lg font-bold tracking-[0.35em] placeholder:text-sm placeholder:font-normal placeholder:tracking-normal focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                id="recovery-code"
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
                                htmlFor="new-password"
                            >
                                Password Baru
                            </Label>
                            <div className="relative">
                                <LockKeyhole
                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    autoComplete="new-password"
                                    className="h-12 rounded-xl bg-white pr-12 pl-10 text-sm placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                    id="new-password"
                                    minLength={8}
                                    name="new-password"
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
                                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-slate-500 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none focus-visible:ring-inset"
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
                                htmlFor="confirm-new-password"
                            >
                                Konfirmasi Password Baru
                            </Label>
                            <div className="relative">
                                <LockKeyhole
                                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    autoComplete="new-password"
                                    className="h-12 rounded-xl bg-white pr-12 pl-10 text-sm placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                    id="confirm-new-password"
                                    minLength={8}
                                    name="confirm-new-password"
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
                                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-slate-500 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none focus-visible:ring-inset"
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
                        className="h-12 w-full rounded-xl bg-[#10B981] text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700"
                        type="submit"
                    >
                        Terapkan Password Baru
                    </Button>
                </form>

                <Link
                    className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-sm text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                    href="/login"
                >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Kembali ke masuk
                </Link>
            </CardContent>
        </Card>
    );
}

export default function ForgotPasswordPage() {
    return (
        <AuthLayout>
            <ForgotPasswordContent />
        </AuthLayout>
    );
}
