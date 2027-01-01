import { useForm, usePage } from '@inertiajs/react';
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
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';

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
import { cn } from '@/lib/utils';

const ACCEPTED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const WEEKDAY_NAMES = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

type EmployeeProfileForm = {
    role?: string;
    name: string;
    email: string;
    phone: string;
    employeeId: string;
    jobTitle: string;
    avatarUrl: string;
};

type ProfileFormData = {
    name: string;
    email: string;
    phone: string;
    avatar: File | null;
};

type PasswordFormData = {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
};

type Feedback = { tone: 'success' | 'error'; message: string };
type ShiftName = 'Pagi' | 'Sore' | 'Libur';

const ROLE_JOB_TITLES: Record<EmployeeRole, string> = {
    admin: 'Admin',
    cashier: 'Kasir',
    doctor: 'Dokter Hewan',
    groomer: 'Groomer',
};

const ROLE_BADGE_CLASSES: Record<EmployeeRole, string> = {
    admin: 'border-sky-200 bg-sky-50 text-sky-700',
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
        role,
        name: employee?.name ?? '',
        email: employee?.email ?? '',
        phone: employee?.phone ?? '',
        employeeId: employee?.id ?? '',
        jobTitle: ROLE_JOB_TITLES[role],
        avatarUrl: '',
    };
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
        admin: ['Pagi', 'Pagi', 'Pagi', 'Pagi', 'Sore', 'Sore', 'Libur'],
        cashier: ['Pagi', 'Pagi', 'Sore', 'Sore', 'Sore', 'Pagi', 'Libur'],
        doctor: ['Pagi', 'Pagi', 'Sore', 'Pagi', 'Sore', 'Pagi', 'Libur'],
        groomer: ['Sore', 'Pagi', 'Pagi', 'Sore', 'Pagi', 'Sore', 'Libur'],
    };
    return patterns[role];
}

function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <p role="alert" className="text-[11px] font-medium text-red-700">
            {message}
        </p>
    );
}

export function EmployeeProfileSettings() {
    const pathname = usePathname();
    const role = getEmployeeRoleFromPathname(pathname);
    const page = usePage<{
        profile?: Partial<EmployeeProfileForm>;
        flash?: { success?: string; error?: string };
    }>();
    const fallbackProfile = getDefaultProfile(role);
    const incomingProfile: EmployeeProfileForm = {
        ...fallbackProfile,
        ...page.props.profile,
        avatarUrl: page.props.profile?.avatarUrl ?? '',
    };

    const profileForm = useForm<ProfileFormData>({
        name: incomingProfile.name,
        email: incomingProfile.email,
        phone: incomingProfile.phone,
        avatar: null,
    });
    const passwordForm = useForm<PasswordFormData>({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [avatarError, setAvatarError] = useState<string | null>(null);
    const [showPasswords, setShowPasswords] = useState(false);
    const avatarInputRef = useRef<HTMLInputElement>(null);

    const profile: EmployeeProfileForm = {
        ...incomingProfile,
        name: profileForm.data.name,
        email: profileForm.data.email,
        phone: profileForm.data.phone,
    };
    const password = passwordForm.data;
    const setPassword = (
        updater: (current: PasswordFormData) => PasswordFormData,
    ) => {
        passwordForm.setData(updater(passwordForm.data));
    };

    useEffect(() => {
        return () => {
            if (avatarPreview) URL.revokeObjectURL(avatarPreview);
        };
    }, [avatarPreview]);

    const updateProfile = (key: 'name' | 'email' | 'phone', value: string) => {
        profileForm.setData(key, value);
        profileForm.clearErrors(key);
    };

    const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        if (!ACCEPTED_AVATAR_TYPES.includes(file.type)) {
            setAvatarError('Format foto harus JPG, PNG, atau WebP.');
            return;
        }
        if (file.size > MAX_AVATAR_SIZE) {
            setAvatarError('Ukuran foto maksimal 5 MB.');
            return;
        }

        if (avatarPreview) URL.revokeObjectURL(avatarPreview);
        setAvatarError(null);
        profileForm.setData('avatar', file);
        profileForm.clearErrors('avatar');
        setAvatarPreview(URL.createObjectURL(file));
    };

    const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setAvatarError(null);
        profileForm.post('/employee-portal/profile', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setAvatarPreview(null);
                profileForm.setData('avatar', null);
            },
        });
    };

    const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        passwordForm.post('/employee-portal/profile/password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const weeklyShifts = getWeeklyShifts(role);
    const avatarUrl = avatarPreview ?? incomingProfile.avatarUrl;
    const profileSaving = profileForm.processing;
    const passwordSaving = passwordForm.processing;
    const flash = page.props.flash;
    const flashFeedback: Feedback | null = flash?.success
        ? { tone: 'success', message: flash.success }
        : flash?.error
          ? { tone: 'error', message: flash.error }
          : profileForm.hasErrors
            ? {
                  tone: 'error',
                  message:
                      Object.values(profileForm.errors)[0] ??
                      'Periksa kembali data profil.',
              }
            : passwordForm.hasErrors
              ? {
                    tone: 'error',
                    message:
                        Object.values(passwordForm.errors)[0] ??
                        'Periksa kembali data password.',
                }
              : null;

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

                {flashFeedback ? (
                    <FeedbackMessage feedback={flashFeedback} />
                ) : null}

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
                                                name="avatar"
                                                onChange={handleAvatarChange}
                                            />
                                            <FieldError
                                                message={
                                                    avatarError ??
                                                    profileForm.errors.avatar
                                                }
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
                                            <FieldError
                                                message={
                                                    profileForm.errors.name
                                                }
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
                                            <FieldError
                                                message={
                                                    profileForm.errors.email
                                                }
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
                                            <FieldError
                                                message={
                                                    profileForm.errors.phone
                                                }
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
                                        value={password.currentPassword}
                                        visible={showPasswords}
                                        disabled={passwordSaving}
                                        onChange={(value) =>
                                            setPassword((current) => ({
                                                ...current,
                                                currentPassword: value,
                                            }))
                                        }
                                    />
                                    <FieldError
                                        message={
                                            passwordForm.errors.currentPassword
                                        }
                                    />
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <PasswordInput
                                            id="employee-new-password"
                                            label="Password baru"
                                            value={password.newPassword}
                                            visible={showPasswords}
                                            disabled={passwordSaving}
                                            onChange={(value) =>
                                                setPassword((current) => ({
                                                    ...current,
                                                    newPassword: value,
                                                }))
                                            }
                                        />
                                        <FieldError
                                            message={
                                                passwordForm.errors.newPassword
                                            }
                                        />
                                        <PasswordInput
                                            id="employee-confirm-password"
                                            label="Konfirmasi password baru"
                                            value={password.confirmPassword}
                                            visible={showPasswords}
                                            disabled={passwordSaving}
                                            onChange={(value) =>
                                                setPassword((current) => ({
                                                    ...current,
                                                    confirmPassword: value,
                                                }))
                                            }
                                        />
                                        <FieldError
                                            message={
                                                passwordForm.errors
                                                    .confirmPassword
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
                                Admin.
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
