import { usePathname } from '@/lib/navigation';
import {
    AlertCircle,
    Camera,
    CheckCircle2,
    Clock3,
    Eye,
    EyeOff,
    KeyRound,
    LoaderCircle,
    Mail,
    Phone,
    Save,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from 'react';

import {
    EMPLOYEE_ROLE_LABELS,
    EmployeeAppShell,
    getEmployeeRoleFromPathname,
    type EmployeeRole,
} from '@/Pages/EmployeePortal/components/EmployeeAppShell';
import { Avatar, AvatarFallback, AvatarImage } from '@/admin-ui/avatar';
import { Badge } from '@/admin-ui/badge';
import { Button } from '@/admin-ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';
import { MOCK_EMPLOYEES } from '@/lib/admin-mock-data';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const PROFILE_STORAGE_KEY = 'k4petcare.employee.profile';
const PROFILE_UPDATED_EVENT = 'k4petcare:employee-profile-updated';
const ACCEPTED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const WEEKDAY_NAMES = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

type EmployeeProfileForm = {
    name: string;
    email: string;
    phone: string;
    employeeId: string;
    jobTitle: string;
    avatarUrl: string;
};

type Feedback = { tone: 'success' | 'error'; message: string };
type ShiftName = 'Pagi' | 'Sore' | 'Libur';

const ROLE_JOB_TITLES: Record<EmployeeRole, string> = {
    superadmin: 'Super Admin',
    cashier: 'Kasir',
    doctor: 'Dokter Hewan',
    groomer: 'Groomer',
};

const ROLE_BADGE_CLASSES: Record<EmployeeRole, string> = {
    superadmin: 'border-sky-200 bg-sky-50 text-sky-700',
    cashier: 'border-amber-200 bg-amber-50 text-amber-700',
    doctor: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    groomer: 'border-violet-200 bg-violet-50 text-violet-700',
};

const SHIFT_STYLES: Record<ShiftName, string> = {
    Pagi: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    Sore: 'border-sky-200 bg-sky-50 text-sky-700',
    Libur: 'border-slate-200 bg-slate-50 text-slate-500',
};

function getDefaultProfile(role: EmployeeRole): EmployeeProfileForm {
    const employee = MOCK_EMPLOYEES.find((item) => item.role === role);
    return {
        name: employee?.name ?? '',
        email: employee?.email ?? '',
        phone: employee?.phone ?? '',
        employeeId: employee?.id ?? '',
        jobTitle: ROLE_JOB_TITLES[role],
        avatarUrl: '',
    };
}

function readProfile(role: EmployeeRole): EmployeeProfileForm {
    const profile = getDefaultProfile(role);
    try {
        const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
        if (!raw) return profile;

        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return profile;
        const stored = parsed as Record<string, unknown>;
        if (stored.role !== role) return profile;

        return {
            ...profile,
            ...(typeof stored.name === 'string' ? { name: stored.name } : {}),
            ...(typeof stored.email === 'string'
                ? { email: stored.email }
                : {}),
            ...(typeof stored.phone === 'string'
                ? { phone: stored.phone }
                : {}),
            ...(typeof stored.employeeId === 'string'
                ? { employeeId: stored.employeeId }
                : {}),
            ...(typeof stored.jobTitle === 'string'
                ? { jobTitle: stored.jobTitle }
                : {}),
            ...(typeof stored.avatarUrl === 'string'
                ? { avatarUrl: stored.avatarUrl }
                : {}),
        };
    } catch {
        return profile;
    }
}

function getInitials(name: string) {
    return (
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join('') || 'K4'
    );
}

function getWeeklyShifts(role: EmployeeRole): ShiftName[] {
    const patterns: Record<EmployeeRole, ShiftName[]> = {
        superadmin: ['Pagi', 'Pagi', 'Pagi', 'Pagi', 'Sore', 'Sore', 'Libur'],
        cashier: ['Pagi', 'Pagi', 'Sore', 'Sore', 'Sore', 'Pagi', 'Libur'],
        doctor: ['Pagi', 'Pagi', 'Sore', 'Pagi', 'Sore', 'Pagi', 'Libur'],
        groomer: ['Sore', 'Pagi', 'Pagi', 'Sore', 'Pagi', 'Sore', 'Libur'],
    };
    return patterns[role];
}

async function uploadAvatar(file: File) {
    const ticket = await apiClient.post<unknown>('/api/uploads/r2', {
        fileName: file.name,
        contentType: file.type,
        folder: 'employee-avatars',
    });

    if (
        !ticket ||
        typeof ticket !== 'object' ||
        !('uploadUrl' in ticket) ||
        typeof ticket.uploadUrl !== 'string' ||
        !('publicUrl' in ticket) ||
        typeof ticket.publicUrl !== 'string'
    ) {
        throw new Error('Respons URL unggah avatar dari server tidak valid.');
    }

    const uploadUrl = new URL(ticket.uploadUrl);
    const publicUrl = new URL(ticket.publicUrl);
    if (
        !['https:', 'http:'].includes(uploadUrl.protocol) ||
        !['https:', 'http:'].includes(publicUrl.protocol)
    ) {
        throw new Error('Server memberikan URL avatar yang tidak valid.');
    }

    const response = await fetch(uploadUrl.toString(), {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
    });
    if (!response.ok) {
        throw new Error(`Unggah avatar gagal (HTTP ${response.status}).`);
    }

    return publicUrl.toString();
}

export function EmployeeProfileSettings() {
    const pathname = usePathname();
    const role = getEmployeeRoleFromPathname(pathname);
    const [profile, setProfile] = useState(() => getDefaultProfile(role));
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [profileFeedback, setProfileFeedback] = useState<Feedback | null>(
        null,
    );
    const [profileSaving, setProfileSaving] = useState(false);
    const [password, setPassword] = useState({
        current: '',
        next: '',
        confirm: '',
    });
    const [showPasswords, setShowPasswords] = useState(false);
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [passwordFeedback, setPasswordFeedback] = useState<Feedback | null>(
        null,
    );
    const avatarInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setProfile(readProfile(role));
    }, [role]);

    useEffect(() => {
        return () => {
            if (avatarPreview) URL.revokeObjectURL(avatarPreview);
        };
    }, [avatarPreview]);

    const updateProfile = (key: 'name' | 'email' | 'phone', value: string) => {
        setProfile((current) => ({ ...current, [key]: value }));
        setProfileFeedback(null);
    };

    const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        if (!ACCEPTED_AVATAR_TYPES.includes(file.type)) {
            setProfileFeedback({
                tone: 'error',
                message: 'Format foto harus JPG, PNG, atau WebP.',
            });
            return;
        }
        if (file.size > MAX_AVATAR_SIZE) {
            setProfileFeedback({
                tone: 'error',
                message: 'Ukuran foto maksimal 5 MB.',
            });
            return;
        }

        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
        setProfileFeedback(null);
    };

    const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (profileSaving) return;

        const name = profile.name.trim();
        const email = profile.email.trim();
        const phone = profile.phone.trim();
        if (name.length < 2) {
            setProfileFeedback({
                tone: 'error',
                message: 'Nama lengkap minimal 2 karakter.',
            });
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            setProfileFeedback({
                tone: 'error',
                message: 'Format email belum valid.',
            });
            return;
        }
        const phoneDigits = phone.replace(/\D/g, '');
        if (phoneDigits.length < 9 || phoneDigits.length > 15) {
            setProfileFeedback({
                tone: 'error',
                message: 'Masukkan nomor WhatsApp yang valid.',
            });
            return;
        }

        setProfileSaving(true);
        setProfileFeedback(null);
        try {
            const avatarUrl = avatarFile
                ? await uploadAvatar(avatarFile)
                : profile.avatarUrl;
            const nextProfile = {
                ...profile,
                name,
                email,
                phone,
                avatarUrl,
            };
            window.localStorage.setItem(
                PROFILE_STORAGE_KEY,
                JSON.stringify({ ...nextProfile, role }),
            );
            window.dispatchEvent(
                new CustomEvent(PROFILE_UPDATED_EVENT, {
                    detail: { ...nextProfile, role },
                }),
            );
            setProfile(nextProfile);
            setAvatarFile(null);
            setAvatarPreview(null);
            setProfileFeedback({
                tone: 'success',
                message: 'Profil pegawai berhasil disimpan.',
            });
        } catch (error) {
            setProfileFeedback({
                tone: 'error',
                message:
                    error instanceof Error
                        ? error.message
                        : 'Profil gagal disimpan. Silakan coba lagi.',
            });
        } finally {
            setProfileSaving(false);
        }
    };

    const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (passwordSaving) return;
        setPasswordFeedback(null);

        if (!password.current) {
            setPasswordFeedback({
                tone: 'error',
                message: 'Password saat ini wajib diisi.',
            });
            return;
        }
        if (password.next.length < 8) {
            setPasswordFeedback({
                tone: 'error',
                message: 'Password baru minimal 8 karakter.',
            });
            return;
        }
        if (password.next === password.current) {
            setPasswordFeedback({
                tone: 'error',
                message: 'Password baru harus berbeda dari password saat ini.',
            });
            return;
        }
        if (password.next !== password.confirm) {
            setPasswordFeedback({
                tone: 'error',
                message: 'Konfirmasi password baru belum cocok.',
            });
            return;
        }

        setPasswordSaving(true);
        try {
            await apiClient.post<unknown>(
                '/api/employee-portal/profile/password',
                {
                    currentPassword: password.current,
                    newPassword: password.next,
                },
            );
            setPassword({ current: '', next: '', confirm: '' });
            setPasswordFeedback({
                tone: 'success',
                message: 'Password berhasil diperbarui.',
            });
        } catch (error) {
            setPasswordFeedback({
                tone: 'error',
                message:
                    error instanceof Error
                        ? error.message
                        : 'Password gagal diperbarui. Silakan coba lagi.',
            });
        } finally {
            setPasswordSaving(false);
        }
    };

    const weeklyShifts = getWeeklyShifts(role);
    const avatarUrl = avatarPreview ?? profile.avatarUrl;

    return (
        <EmployeeAppShell>
            <div className="w-full space-y-6">
                <header>
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                        Profil Pegawai
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                        Perbarui informasi kontak, tinjau jadwal mingguan, dan
                        kelola password akun Anda.
                    </p>
                </header>

                <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
                    <div className="space-y-5">
                        <Card className="gap-0 rounded-2xl border-slate-200 shadow-sm">
                            <CardHeader className="border-b border-slate-100 px-5 py-4 sm:px-6">
                                <CardTitle className="flex items-center gap-2 text-base font-bold">
                                    <UserRound
                                        className="size-4 text-emerald-600"
                                        aria-hidden="true"
                                    />
                                    Informasi Profil
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Informasi ini digunakan pada dashboard dan
                                    komunikasi layanan.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-5 sm:p-6">
                                <form
                                    onSubmit={handleProfileSubmit}
                                    className="space-y-5"
                                >
                                    <div className="flex flex-col gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
                                        <Avatar className="size-20 rounded-2xl bg-emerald-100">
                                            {avatarUrl ? (
                                                <AvatarImage
                                                    src={avatarUrl}
                                                    alt={`Foto profil ${profile.name}`}
                                                    className="rounded-2xl"
                                                />
                                            ) : null}
                                            <AvatarFallback className="rounded-2xl bg-emerald-100 text-xl font-bold text-emerald-800">
                                                {getInitials(profile.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-bold text-slate-900">
                                                Foto avatar
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                JPG, PNG, atau WebP · maksimal 5
                                                MB. Foto disimpan di Cloudflare
                                                R2.
                                            </p>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() =>
                                                    avatarInputRef.current?.click()
                                                }
                                                className="mt-3 h-8 gap-2 text-xs"
                                            >
                                                <Camera
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                Pilih foto
                                            </Button>
                                            <input
                                                ref={avatarInputRef}
                                                type="file"
                                                accept={ACCEPTED_AVATAR_TYPES.join(
                                                    ',',
                                                )}
                                                className="sr-only"
                                                onChange={handleAvatarChange}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5 sm:col-span-2">
                                            <label
                                                htmlFor="employee-profile-name"
                                                className="text-xs font-semibold text-slate-700"
                                            >
                                                Nama lengkap
                                            </label>
                                            <Input
                                                id="employee-profile-name"
                                                autoComplete="name"
                                                value={profile.name}
                                                onChange={(event) =>
                                                    updateProfile(
                                                        'name',
                                                        event.target.value,
                                                    )
                                                }
                                                maxLength={100}
                                                required
                                                className="h-10"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="employee-profile-email"
                                                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                                            >
                                                <Mail
                                                    className="size-3.5 text-slate-400"
                                                    aria-hidden="true"
                                                />
                                                Email
                                            </label>
                                            <Input
                                                id="employee-profile-email"
                                                type="email"
                                                autoComplete="email"
                                                value={profile.email}
                                                onChange={(event) =>
                                                    updateProfile(
                                                        'email',
                                                        event.target.value,
                                                    )
                                                }
                                                maxLength={254}
                                                required
                                                className="h-10"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="employee-profile-phone"
                                                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                                            >
                                                <Phone
                                                    className="size-3.5 text-slate-400"
                                                    aria-hidden="true"
                                                />
                                                No. WhatsApp
                                            </label>
                                            <Input
                                                id="employee-profile-phone"
                                                type="tel"
                                                autoComplete="tel"
                                                value={profile.phone}
                                                onChange={(event) =>
                                                    updateProfile(
                                                        'phone',
                                                        event.target.value,
                                                    )
                                                }
                                                maxLength={24}
                                                required
                                                className="h-10"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge
                                                variant="outline"
                                                className={cn(
                                                    'gap-1.5',
                                                    ROLE_BADGE_CLASSES[role],
                                                )}
                                            >
                                                <ShieldCheck
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                {EMPLOYEE_ROLE_LABELS[role]}
                                            </Badge>
                                            <span className="font-mono text-[11px] text-slate-400">
                                                {profile.employeeId}
                                            </span>
                                        </div>
                                        <Button
                                            type="submit"
                                            disabled={profileSaving}
                                            className="gap-2 bg-[#10B981] text-white hover:bg-emerald-600"
                                        >
                                            {profileSaving ? (
                                                <LoaderCircle
                                                    className="size-4 animate-spin"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <Save
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            {profileSaving
                                                ? 'Menyimpan...'
                                                : 'Simpan profil'}
                                        </Button>
                                    </div>

                                    {profileFeedback ? (
                                        <FeedbackMessage
                                            feedback={profileFeedback}
                                        />
                                    ) : null}
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 rounded-2xl border-slate-200 shadow-sm">
                            <CardHeader className="border-b border-slate-100 px-5 py-4 sm:px-6">
                                <CardTitle className="flex items-center gap-2 text-base font-bold">
                                    <KeyRound
                                        className="size-4 text-violet-600"
                                        aria-hidden="true"
                                    />
                                    Ganti Password Sesi
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Gunakan password unik dengan minimal 8
                                    karakter.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-5 sm:p-6">
                                <form
                                    onSubmit={handlePasswordSubmit}
                                    className="space-y-4"
                                >
                                    <PasswordInput
                                        id="employee-current-password"
                                        label="Password saat ini"
                                        value={password.current}
                                        visible={showPasswords}
                                        disabled={passwordSaving}
                                        onChange={(value) =>
                                            setPassword((current) => ({
                                                ...current,
                                                current: value,
                                            }))
                                        }
                                    />
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <PasswordInput
                                            id="employee-new-password"
                                            label="Password baru"
                                            value={password.next}
                                            visible={showPasswords}
                                            disabled={passwordSaving}
                                            onChange={(value) =>
                                                setPassword((current) => ({
                                                    ...current,
                                                    next: value,
                                                }))
                                            }
                                        />
                                        <PasswordInput
                                            id="employee-confirm-password"
                                            label="Konfirmasi password baru"
                                            value={password.confirm}
                                            visible={showPasswords}
                                            disabled={passwordSaving}
                                            onChange={(value) =>
                                                setPassword((current) => ({
                                                    ...current,
                                                    confirm: value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPasswords(
                                                    (current) => !current,
                                                )
                                            }
                                            className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
                                        >
                                            {showPasswords ? (
                                                <EyeOff
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <Eye
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            {showPasswords
                                                ? 'Sembunyikan password'
                                                : 'Tampilkan password'}
                                        </button>
                                        <Button
                                            type="submit"
                                            disabled={passwordSaving}
                                            variant="outline"
                                            className="gap-2"
                                        >
                                            {passwordSaving ? (
                                                <LoaderCircle
                                                    className="size-4 animate-spin"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <KeyRound
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            {passwordSaving
                                                ? 'Memperbarui...'
                                                : 'Perbarui password'}
                                        </Button>
                                    </div>
                                    {passwordFeedback ? (
                                        <FeedbackMessage
                                            feedback={passwordFeedback}
                                        />
                                    ) : null}
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="gap-0 rounded-2xl border-slate-200 shadow-sm">
                        <CardHeader className="border-b border-slate-100 px-5 py-4">
                            <CardTitle className="flex items-center gap-2 text-base font-bold">
                                <Clock3
                                    className="size-4 text-sky-600"
                                    aria-hidden="true"
                                />
                                Ringkasan Shift Mingguan
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Pratinjau jadwal kerja berdasarkan peran Anda.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-4">
                            <div className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
                                <div>
                                    <p className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                                        Peran
                                    </p>
                                    <p className="mt-0.5 text-sm font-bold text-slate-800">
                                        {profile.jobTitle}
                                    </p>
                                </div>
                                <span className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-500">
                                    7 hari
                                </span>
                            </div>
                            <ul className="space-y-2">
                                {WEEKDAY_NAMES.map((day, index) => {
                                    const shift = weeklyShifts[index];
                                    const timeRange =
                                        shift === 'Pagi'
                                            ? '07.00 – 15.00'
                                            : shift === 'Sore'
                                              ? '15.00 – 23.00'
                                              : 'Tidak bertugas';
                                    return (
                                        <li
                                            key={day}
                                            className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2"
                                        >
                                            <span className="w-9 text-xs font-bold text-slate-700">
                                                {day}
                                            </span>
                                            <span className="flex-1 text-right text-[10px] text-slate-500">
                                                {timeRange}
                                            </span>
                                            <Badge
                                                variant="outline"
                                                className={cn(
                                                    'w-14 justify-center text-[9px]',
                                                    SHIFT_STYLES[shift],
                                                )}
                                            >
                                                {shift}
                                            </Badge>
                                        </li>
                                    );
                                })}
                            </ul>
                            <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
                                Jadwal aktual mengikuti roster yang ditetapkan
                                Super Admin.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </EmployeeAppShell>
    );
}

function PasswordInput({
    id,
    label,
    value,
    visible,
    disabled,
    onChange,
}: {
    id: string;
    label: string;
    value: string;
    visible: boolean;
    disabled: boolean;
    onChange: (value: string) => void;
}) {
    return (
        <div className="space-y-1.5">
            <label
                htmlFor={id}
                className="text-xs font-semibold text-slate-700"
            >
                {label}
            </label>
            <Input
                id={id}
                type={visible ? 'text' : 'password'}
                autoComplete="current-password"
                value={value}
                minLength={8}
                disabled={disabled}
                required
                onChange={(event) => onChange(event.target.value)}
                className="h-10"
            />
        </div>
    );
}

function FeedbackMessage({ feedback }: { feedback: Feedback }) {
    const isSuccess = feedback.tone === 'success';
    const Icon = isSuccess ? CheckCircle2 : AlertCircle;
    return (
        <p
            role={isSuccess ? 'status' : 'alert'}
            className={cn(
                'flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium',
                isSuccess
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-700',
            )}
        >
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {feedback.message}
        </p>
    );
}

export default EmployeeProfileSettings;
