import { CustomerSidebar } from '@/components/customer-sidebar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    defaultCustomerProfile,
    readCustomerProfile,
    saveCustomerProfile,
} from '@/lib/customer-profile';
import { ImagePlus } from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;

export function CustomerSettingsPage() {
    const [avatar, setAvatar] = useState<string | null>(null);
    const [fullName, setFullName] = useState(defaultCustomerProfile.fullName);
    const [email, setEmail] = useState(defaultCustomerProfile.email);
    const [avatarError, setAvatarError] = useState<string | null>(null);
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [announcement, setAnnouncement] = useState<string | null>(null);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const initials = fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');

    useEffect(() => {
        const profile = readCustomerProfile();
        setAvatar(profile.avatar);
        setFullName(profile.fullName);
        setEmail(profile.email);
    }, []);

    function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        setAvatarError(null);
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setAvatarError('Pilih file gambar untuk foto profil.');
            return;
        }
        if (file.size > MAX_AVATAR_SIZE) {
            setAvatarError('Ukuran foto maksimal 2 MB.');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result !== 'string') return;

            setAvatar(reader.result);
            try {
                saveCustomerProfile({ fullName, email, avatar: reader.result });
            } catch {
                setAvatarError(
                    'Foto dipilih, tetapi tidak dapat disimpan di perangkat ini.',
                );
            }
        };
        reader.onerror = () =>
            setAvatarError('Foto tidak dapat dibaca. Coba pilih file lain.');
        reader.readAsDataURL(file);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const current = String(formData.get('current-password')).trim();
        const next = String(formData.get('new-password')).trim();
        const confirmation = String(formData.get('confirm-password')).trim();
        const submittedName = String(formData.get('full-name')).trim();
        const submittedEmail = String(formData.get('email')).trim();
        const changingPassword = current || next || confirmation;

        setPasswordError(null);
        setAnnouncement(null);

        if (changingPassword && (!current || !next || !confirmation)) {
            setPasswordError(
                'Isi kata sandi lama, kata sandi baru, dan konfirmasi untuk mengganti kata sandi.',
            );
            return;
        }
        if (next && next.length < 8) {
            setPasswordError(
                'Kata sandi baru harus terdiri dari minimal 8 karakter.',
            );
            return;
        }
        if (next && next !== confirmation) {
            setPasswordError(
                'Konfirmasi kata sandi belum sama dengan kata sandi baru.',
            );
            return;
        }

        try {
            saveCustomerProfile({
                fullName: submittedName,
                email: submittedEmail,
                avatar,
            });
            setFullName(submittedName);
            setEmail(submittedEmail);
        } catch {
            setAnnouncement(
                'Profil tidak dapat disimpan di perangkat ini. Coba lagi.',
            );
            return;
        }

        setAnnouncement(
            changingPassword
                ? 'Profil tersimpan di perangkat ini. Sinkronisasi akun dan perubahan kata sandi memerlukan layanan akun.'
                : 'Profil tersimpan di perangkat ini. Sinkronisasi ke akun memerlukan layanan akun.',
        );
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
    }

    return (
        <div className="min-h-svh bg-[#F0FDF4] text-slate-900">
            <CustomerSidebar activeItem="settings" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-4xl">
                    <header className="mb-7 sm:mb-8">
                        <p className="text-sm font-semibold text-emerald-800">
                            Kelola informasi akun
                        </p>
                        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Pengaturan Akun Saya
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                            Pastikan informasi kontak Anda selalu benar agar
                            kami mudah menghubungi Anda.
                        </p>
                    </header>

                    {announcement && (
                        <p
                            aria-live="polite"
                            className="mb-5 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm leading-6 font-medium text-emerald-900"
                            role="status"
                        >
                            {announcement}
                        </p>
                    )}

                    <form onSubmit={handleSubmit}>
                        <Card className="overflow-hidden rounded-xl border border-emerald-950/[0.07] bg-white p-0 shadow-sm">
                            <section
                                aria-labelledby="profile-section-title"
                                className="p-5 sm:p-8"
                            >
                                <div className="flex flex-col gap-5 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
                                    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-emerald-50 bg-emerald-100 text-2xl font-extrabold text-emerald-800">
                                        {avatar ? (
                                            <img
                                                alt="Pratinjau foto profil"
                                                className="size-full object-cover"
                                                src={avatar}
                                            />
                                        ) : (
                                            initials || 'P'
                                        )}
                                    </div>
                                    <div>
                                        <h2
                                            className="text-lg font-bold text-slate-950"
                                            id="profile-section-title"
                                        >
                                            Foto dan informasi profil
                                        </h2>
                                        <p className="mt-1 text-sm leading-5 text-slate-600">
                                            Gunakan foto yang jelas dan
                                            informasi kontak yang aktif.
                                        </p>
                                        <Label className="mt-3 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition-colors focus-within:ring-2 focus-within:ring-emerald-700 hover:bg-slate-50">
                                            <ImagePlus
                                                className="size-4 text-emerald-700"
                                                aria-hidden="true"
                                            />
                                            Unggah foto
                                            <input
                                                accept="image/*"
                                                aria-label="Unggah foto profil"
                                                className="sr-only"
                                                onChange={handleAvatarChange}
                                                type="file"
                                            />
                                        </Label>
                                        <p className="mt-1.5 text-xs text-slate-500">
                                            JPG atau PNG, maksimal 2 MB
                                        </p>
                                        {avatarError && (
                                            <p
                                                className="mt-2 text-sm text-rose-700"
                                                role="alert"
                                            >
                                                {avatarError}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="full-name">
                                            Nama Lengkap
                                        </Label>
                                        <Input
                                            autoComplete="name"
                                            className="h-11 rounded-lg bg-white text-sm"
                                            id="full-name"
                                            name="full-name"
                                            onChange={(event) =>
                                                setFullName(event.target.value)
                                            }
                                            required
                                            value={fullName}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            autoComplete="email"
                                            className="h-11 rounded-lg bg-white text-sm"
                                            id="email"
                                            name="email"
                                            onChange={(event) =>
                                                setEmail(event.target.value)
                                            }
                                            required
                                            type="email"
                                            value={email}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="whatsapp">
                                            WhatsApp
                                        </Label>
                                        <Input
                                            autoComplete="tel"
                                            className="h-11 rounded-lg bg-white text-sm"
                                            defaultValue="+62 812-3456-7890"
                                            id="whatsapp"
                                            name="whatsapp"
                                            required
                                            type="tel"
                                        />
                                    </div>
                                    <div className="space-y-2 sm:row-span-2">
                                        <Label htmlFor="address">
                                            Alamat Domisili
                                        </Label>
                                        <Textarea
                                            autoComplete="street-address"
                                            className="min-h-32 rounded-lg bg-white text-sm"
                                            defaultValue="Jl. Melati No. 24, Bandung, Jawa Barat"
                                            id="address"
                                            name="address"
                                            required
                                            rows={4}
                                        />
                                    </div>
                                </div>
                            </section>

                            <section
                                aria-labelledby="password-section-title"
                                className="border-t border-slate-100 bg-[#F8FCF9] p-5 sm:p-8"
                            >
                                <h2
                                    className="text-lg font-bold text-slate-950"
                                    id="password-section-title"
                                >
                                    Ganti kata sandi
                                </h2>
                                <p className="mt-1 text-sm leading-5 text-slate-600">
                                    Kosongkan bagian ini jika Anda tidak ingin
                                    mengganti kata sandi.
                                </p>
                                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                    <div className="space-y-2 sm:col-span-2">
                                        <Label htmlFor="current-password">
                                            Kata Sandi Lama
                                        </Label>
                                        <Input
                                            autoComplete="current-password"
                                            className="h-11 rounded-lg bg-white text-sm"
                                            id="current-password"
                                            name="current-password"
                                            onChange={(event) =>
                                                setCurrentPassword(
                                                    event.target.value,
                                                )
                                            }
                                            type="password"
                                            value={currentPassword}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="new-password">
                                            Kata Sandi Baru
                                        </Label>
                                        <Input
                                            autoComplete="new-password"
                                            className="h-11 rounded-lg bg-white text-sm"
                                            id="new-password"
                                            minLength={8}
                                            name="new-password"
                                            onChange={(event) =>
                                                setNewPassword(
                                                    event.target.value,
                                                )
                                            }
                                            type="password"
                                            value={newPassword}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="confirm-password">
                                            Konfirmasi Kata Sandi Baru
                                        </Label>
                                        <Input
                                            autoComplete="new-password"
                                            className="h-11 rounded-lg bg-white text-sm"
                                            id="confirm-password"
                                            name="confirm-password"
                                            onChange={(event) =>
                                                setConfirmPassword(
                                                    event.target.value,
                                                )
                                            }
                                            type="password"
                                            value={confirmPassword}
                                        />
                                    </div>
                                </div>
                                {passwordError && (
                                    <p
                                        aria-live="polite"
                                        className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-800"
                                        role="alert"
                                    >
                                        {passwordError}
                                    </p>
                                )}
                            </section>

                            <div className="flex justify-end border-t border-slate-100 px-5 py-5 sm:px-8">
                                <Button
                                    className="min-h-11 w-full rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700 sm:w-auto"
                                    type="submit"
                                >
                                    Simpan Perubahan Profil
                                </Button>
                            </div>
                        </Card>
                    </form>
                </div>
            </main>
        </div>
    );
}
