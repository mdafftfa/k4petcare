import {
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    TriangleAlert,
    X,
} from 'lucide-react';
import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';

import { Button } from '@/admin-ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/admin-ui/dialog';
import { Input } from '@/admin-ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/admin-ui/select';
import { cn } from '@/lib/utils';

export type EmployeeRole = 'superadmin' | 'cashier' | 'doctor' | 'groomer';
export type EmployeeShift = 'pagi' | 'sore' | 'oncall';
export type EmployeeModalMode = 'create' | 'edit';

export type EmployeeFormValues = {
    /** Nama lengkap pegawai. */
    name: string;
    /** ID pegawai (K4-SA-014) atau email login (nama@k4petcare.id). */
    identifier: string;
    /** Nomor WhatsApp aktif, boleh memakai spasi/tanda hubung. */
    whatsapp: string;
    role: EmployeeRole;
    shift: EmployeeShift;
    /** Kosong saat mode edit berarti password tidak diubah. */
    password: string;
};

export type EmployeeModalRecord = {
    /** ID pegawai, contoh: K4-SA-014. */
    id: string;
    name: string;
    identifier: string;
    whatsapp: string;
    role: EmployeeRole;
    shift: EmployeeShift;
};

export type EmployeeModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Terisi = mode edit, kosong = mode tambah pegawai. */
    employee?: EmployeeModalRecord | null;
    /** Ganti dengan panggilan API backend saat integrasi. */
    onSubmit: (
        values: EmployeeFormValues,
        mode: EmployeeModalMode,
    ) => void | Promise<void>;
    onSuccess?: (values: EmployeeFormValues, mode: EmployeeModalMode) => void;
};

type FieldErrors = Partial<Record<keyof EmployeeFormValues, string>>;

type ToastState = {
    tone: 'success' | 'error';
    title: string;
    description?: string;
};

type Option<T extends string> = { value: T; label: string };

const ROLE_OPTIONS: ReadonlyArray<Option<EmployeeRole>> = [
    { value: 'superadmin', label: 'Super Admin' },
    { value: 'cashier', label: 'Kasir' },
    { value: 'doctor', label: 'Dokter' },
    { value: 'groomer', label: 'Groomer' },
];

const SHIFT_OPTIONS: ReadonlyArray<Option<EmployeeShift>> = [
    { value: 'pagi', label: 'Shift Pagi · 07.00 - 15.00' },
    { value: 'sore', label: 'Shift Sore · 15.00 - 23.00' },
    { value: 'oncall', label: 'On-Call · Siaga 24 jam' },
];

const ROLE_LABELS: Record<EmployeeRole, string> = {
    superadmin: 'Super Admin',
    cashier: 'Kasir',
    doctor: 'Dokter',
    groomer: 'Groomer',
};

const FIELD_ORDER: ReadonlyArray<keyof EmployeeFormValues> = [
    'name',
    'identifier',
    'whatsapp',
    'password',
];

const FIELD_CLASSES =
    'h-10 rounded-lg border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-red-300 aria-invalid:ring-red-500/20';

const SELECT_CLASSES =
    'h-10 w-full rounded-lg border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-700 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-red-300 aria-invalid:ring-red-500/20';

const EMPTY_VALUES: EmployeeFormValues = {
    name: '',
    identifier: '',
    whatsapp: '',
    role: 'superadmin',
    shift: 'pagi',
    password: '',
};

function toFormValues(
    employee?: EmployeeModalRecord | null,
): EmployeeFormValues {
    if (!employee) return EMPTY_VALUES;

    return {
        name: employee.name,
        identifier: employee.identifier,
        whatsapp: employee.whatsapp,
        role: employee.role,
        shift: employee.shift,
        password: '',
    };
}

function validate(values: EmployeeFormValues, mode: EmployeeModalMode) {
    const errors: FieldErrors = {};
    const name = values.name.trim();
    const identifier = values.identifier.trim();

    if (!name) {
        errors.name = 'Nama lengkap wajib diisi.';
    } else if (name.length < 3) {
        errors.name = 'Nama lengkap minimal 3 karakter.';
    }

    if (!identifier) {
        errors.identifier = 'ID atau email pegawai wajib diisi.';
    } else if (identifier.includes('@')) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(identifier)) {
            errors.identifier =
                'Format email belum valid, contoh: nama@k4petcare.id.';
        }
    } else if (
        identifier.length < 4 ||
        !/^[A-Za-z0-9]+(?:[-_.][A-Za-z0-9]+)*$/.test(identifier)
    ) {
        errors.identifier =
            'ID pegawai minimal 4 karakter (huruf, angka, atau tanda hubung).';
    }

    const digits = values.whatsapp.replace(/\D/g, '');
    const normalized = digits.startsWith('62')
        ? digits
        : digits.replace(/^0/, '62');

    if (!digits) {
        errors.whatsapp = 'Nomor WhatsApp wajib diisi.';
    } else if (!/^\d{9,15}$/.test(normalized)) {
        errors.whatsapp = 'Nomor WhatsApp tidak valid. Contoh: 0812-3456-7890.';
    }

    const passwordRequired = mode === 'create' || values.password.trim() !== '';

    if (passwordRequired) {
        if (!values.password) {
            errors.password = 'Password awal wajib diisi.';
        } else if (values.password.length < 8) {
            errors.password = 'Password minimal 8 karakter.';
        } else if (
            !/[A-Za-z]/.test(values.password) ||
            !/\d/.test(values.password)
        ) {
            errors.password = 'Gunakan kombinasi huruf dan angka.';
        }
    }

    return errors;
}

function Field({
    id,
    label,
    required,
    hint,
    error,
    children,
}: {
    id: string;
    label: string;
    required?: boolean;
    hint?: string;
    error?: string;
    children: ReactNode;
}) {
    return (
        <div className="min-w-0">
            <label
                htmlFor={id}
                className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700"
            >
                {label}
                {required ? (
                    <span className="text-red-500" aria-hidden="true">
                        *
                    </span>
                ) : null}
            </label>

            {children}

            {error ? (
                <p
                    id={`${id}-error`}
                    className="mt-1 flex items-start gap-1 text-[11px] font-medium text-red-600"
                >
                    <TriangleAlert
                        className="mt-px size-3 shrink-0"
                        aria-hidden="true"
                    />
                    {error}
                </p>
            ) : hint ? (
                <p
                    id={`${id}-hint`}
                    className="mt-1 text-[11px] text-slate-500"
                >
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

export function EmployeeModal({
    open,
    onOpenChange,
    employee,
    onSubmit,
    onSuccess,
}: EmployeeModalProps) {
    const mode: EmployeeModalMode = employee ? 'edit' : 'create';

    const [values, setValues] = useState<EmployeeFormValues>(() =>
        toFormValues(employee),
    );
    const [errors, setErrors] = useState<FieldErrors>({});
    const [submitting, setSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [toast, setToast] = useState<ToastState | null>(null);

    const fieldRefs = useRef<
        Partial<Record<keyof EmployeeFormValues, HTMLInputElement | null>>
    >({});
    const wasOpen = useRef(false);
    const closeTimer = useRef<number | null>(null);

    useEffect(() => {
        if (open) {
            // Reset hanya saat modal dibuka, bukan saat data induk berubah.
            if (wasOpen.current) return;

            wasOpen.current = true;
            setValues(toFormValues(employee));
            setErrors({});
            setSubmitting(false);
            setShowPassword(false);
            setToast(null);
            return;
        }

        wasOpen.current = false;
        if (closeTimer.current !== null) {
            window.clearTimeout(closeTimer.current);
            closeTimer.current = null;
        }
    }, [open, employee]);

    useEffect(() => {
        if (!toast || toast.tone !== 'error') return;

        const timer = window.setTimeout(() => setToast(null), 5000);
        return () => window.clearTimeout(timer);
    }, [toast]);

    const updateValue = <K extends keyof EmployeeFormValues>(
        key: K,
        value: EmployeeFormValues[K],
    ) => {
        setValues((current) => ({ ...current, [key]: value }));
        setErrors((current) => {
            if (!current[key]) return current;

            const next = { ...current };
            delete next[key];
            return next;
        });
        if (toast?.tone === 'error') setToast(null);
    };

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen && submitting) return;
        onOpenChange(nextOpen);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting) return;

        const nextErrors = validate(values, mode);
        setErrors(nextErrors);

        const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);

        if (firstInvalid) {
            fieldRefs.current[firstInvalid]?.focus();
            setToast({
                tone: 'error',
                title: 'Periksa kembali data pegawai',
                description:
                    'Beberapa kolom belum valid. Perbaiki lalu simpan ulang.',
            });
            return;
        }

        const payload: EmployeeFormValues = {
            ...values,
            name: values.name.trim(),
            identifier: values.identifier.trim(),
            whatsapp: values.whatsapp.trim(),
        };
        const roleLabel = ROLE_LABELS[payload.role];

        setSubmitting(true);
        setToast(null);

        try {
            await onSubmit(payload, mode);
            onSuccess?.(payload, mode);

            setToast({
                tone: 'success',
                title:
                    mode === 'create'
                        ? 'Pegawai berhasil ditambahkan'
                        : 'Data pegawai berhasil diperbarui',
                description:
                    mode === 'create'
                        ? `Akun ${payload.name} sebagai ${roleLabel} siap digunakan.`
                        : `Perubahan profil ${payload.name} sudah disimpan.`,
            });

            closeTimer.current = window.setTimeout(() => {
                closeTimer.current = null;
                onOpenChange(false);
            }, 1200);
        } catch (error) {
            setSubmitting(false);
            setToast({
                tone: 'error',
                title: 'Gagal menyimpan data pegawai',
                description:
                    error instanceof Error
                        ? error.message
                        : 'Terjadi kesalahan pada server. Coba lagi beberapa saat.',
            });
        }
    };

    const passwordHint =
        mode === 'edit'
            ? 'Kosongkan jika tidak ingin mengubah password.'
            : 'Minimal 8 karakter, kombinasi huruf dan angka.';

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                showCloseButton={false}
                initialFocus={() => fieldRefs.current.name ?? null}
                aria-labelledby="employee-modal-title"
                className="max-w-lg gap-0 overflow-hidden p-0 sm:max-w-lg"
            >
                <form onSubmit={handleSubmit} noValidate className="contents">
                    <DialogHeader className="relative gap-1 border-b border-slate-100 px-5 py-4">
                        <DialogTitle
                            id="employee-modal-title"
                            className="pr-9 text-base font-bold text-slate-900"
                        >
                            {mode === 'create'
                                ? 'Tambah Pegawai Baru'
                                : 'Edit Data Pegawai'}
                        </DialogTitle>
                        <DialogDescription className="text-xs leading-5 text-slate-500">
                            {mode === 'edit' && employee
                                ? `Perbarui profil ${employee.name} (${employee.id}).`
                                : 'Lengkapi data akun pegawai. ID pegawai akan dibuat otomatis oleh sistem.'}
                        </DialogDescription>

                        <DialogClose
                            render={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="absolute top-3 right-3 text-slate-400 hover:text-slate-700"
                                />
                            }
                            aria-label="Tutup formulir pegawai"
                        >
                            <X className="size-4" aria-hidden="true" />
                        </DialogClose>
                    </DialogHeader>

                    <div className="max-h-[68dvh] space-y-4 overflow-y-auto px-5 py-4">
                        <Field
                            id="employee-modal-name"
                            label="Nama Lengkap"
                            required
                            error={errors.name}
                        >
                            <Input
                                ref={(node) => {
                                    fieldRefs.current.name = node;
                                }}
                                id="employee-modal-name"
                                name="name"
                                value={values.name}
                                onChange={(event) =>
                                    updateValue('name', event.target.value)
                                }
                                placeholder="Contoh: drh. Ayu Lestari"
                                autoComplete="off"
                                aria-invalid={errors.name ? true : undefined}
                                aria-describedby={
                                    errors.name
                                        ? 'employee-modal-name-error'
                                        : undefined
                                }
                                className={cn(FIELD_CLASSES, 'w-full')}
                            />
                        </Field>

                        <Field
                            id="employee-modal-identifier"
                            label="ID / Email Pegawai"
                            required
                            hint="Boleh ID pegawai (K4-SA-014) atau email kantor."
                            error={errors.identifier}
                        >
                            <Input
                                ref={(node) => {
                                    fieldRefs.current.identifier = node;
                                }}
                                id="employee-modal-identifier"
                                name="identifier"
                                value={values.identifier}
                                onChange={(event) =>
                                    updateValue(
                                        'identifier',
                                        event.target.value,
                                    )
                                }
                                placeholder="K4-SA-014 atau nama@k4petcare.id"
                                autoComplete="off"
                                autoCapitalize="none"
                                spellCheck={false}
                                aria-invalid={
                                    errors.identifier ? true : undefined
                                }
                                aria-describedby={
                                    errors.identifier
                                        ? 'employee-modal-identifier-error'
                                        : 'employee-modal-identifier-hint'
                                }
                                className={cn(FIELD_CLASSES, 'w-full')}
                            />
                        </Field>

                        <Field
                            id="employee-modal-whatsapp"
                            label="Nomor WhatsApp"
                            required
                            hint="Gunakan nomor aktif untuk notifikasi jadwal shift."
                            error={errors.whatsapp}
                        >
                            <Input
                                ref={(node) => {
                                    fieldRefs.current.whatsapp = node;
                                }}
                                id="employee-modal-whatsapp"
                                name="whatsapp"
                                type="tel"
                                inputMode="tel"
                                value={values.whatsapp}
                                onChange={(event) =>
                                    updateValue('whatsapp', event.target.value)
                                }
                                placeholder="0812-3456-7890"
                                autoComplete="off"
                                aria-invalid={
                                    errors.whatsapp ? true : undefined
                                }
                                aria-describedby={
                                    errors.whatsapp
                                        ? 'employee-modal-whatsapp-error'
                                        : 'employee-modal-whatsapp-hint'
                                }
                                className={cn(FIELD_CLASSES, 'w-full')}
                            />
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="min-w-0">
                                <label
                                    htmlFor="employee-modal-role"
                                    className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700"
                                >
                                    Role
                                    <span
                                        className="text-red-500"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </label>
                                <Select<EmployeeRole>
                                    items={ROLE_OPTIONS}
                                    value={values.role}
                                    onValueChange={(value) => {
                                        if (value) updateValue('role', value);
                                    }}
                                >
                                    <SelectTrigger
                                        id="employee-modal-role"
                                        className={SELECT_CLASSES}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ROLE_OPTIONS.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="min-w-0">
                                <label
                                    htmlFor="employee-modal-shift"
                                    className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700"
                                >
                                    Shift
                                    <span
                                        className="text-red-500"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </label>
                                <Select<EmployeeShift>
                                    items={SHIFT_OPTIONS}
                                    value={values.shift}
                                    onValueChange={(value) => {
                                        if (value) updateValue('shift', value);
                                    }}
                                >
                                    <SelectTrigger
                                        id="employee-modal-shift"
                                        className={SELECT_CLASSES}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {SHIFT_OPTIONS.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <Field
                            id="employee-modal-password"
                            label="Password Awal"
                            required={mode === 'create'}
                            hint={passwordHint}
                            error={errors.password}
                        >
                            <div className="relative">
                                <KeyRound
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    ref={(node) => {
                                        fieldRefs.current.password = node;
                                    }}
                                    id="employee-modal-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={values.password}
                                    onChange={(event) =>
                                        updateValue(
                                            'password',
                                            event.target.value,
                                        )
                                    }
                                    placeholder={
                                        mode === 'edit'
                                            ? 'Kosongkan jika tidak diubah'
                                            : 'Minimal 8 karakter'
                                    }
                                    autoComplete="new-password"
                                    aria-invalid={
                                        errors.password ? true : undefined
                                    }
                                    aria-describedby={
                                        errors.password
                                            ? 'employee-modal-password-error'
                                            : 'employee-modal-password-hint'
                                    }
                                    className={cn(
                                        FIELD_CLASSES,
                                        'w-full pr-10 pl-9',
                                    )}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((current) => !current)
                                    }
                                    aria-label={
                                        showPassword
                                            ? 'Sembunyikan password'
                                            : 'Tampilkan password'
                                    }
                                    aria-pressed={showPassword}
                                    className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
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
                        </Field>
                    </div>

                    <DialogFooter className="gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={submitting}
                            onClick={() => handleOpenChange(false)}
                            className="h-9 rounded-lg border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            Batal
                        </Button>

                        <Button
                            type="submit"
                            disabled={submitting}
                            className="h-9 gap-2 rounded-lg bg-[#10B981] px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-500/30 hover:bg-emerald-600 disabled:bg-emerald-500/70"
                        >
                            {submitting ? (
                                <Loader2
                                    className="size-4 animate-spin"
                                    aria-hidden="true"
                                />
                            ) : (
                                <CheckCircle2
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            )}
                            {submitting
                                ? 'Menyimpan...'
                                : mode === 'create'
                                  ? 'Tambah Pegawai'
                                  : 'Simpan Perubahan'}
                        </Button>
                    </DialogFooter>
                </form>

                {toast ? (
                    <div className="pointer-events-none absolute inset-x-4 bottom-16 z-20 flex justify-center">
                        <div
                            role={toast.tone === 'error' ? 'alert' : 'status'}
                            aria-live={
                                toast.tone === 'error' ? 'assertive' : 'polite'
                            }
                            className={cn(
                                'pointer-events-auto flex w-full max-w-sm animate-in items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs shadow-lg shadow-slate-900/5 duration-200 fade-in-0 slide-in-from-bottom-2',
                                toast.tone === 'error'
                                    ? 'border-red-200 bg-red-50 text-red-700'
                                    : 'border-emerald-200 bg-emerald-50 text-emerald-800',
                            )}
                        >
                            {toast.tone === 'error' ? (
                                <TriangleAlert
                                    className="mt-0.5 size-4 shrink-0"
                                    aria-hidden="true"
                                />
                            ) : (
                                <CheckCircle2
                                    className="mt-0.5 size-4 shrink-0"
                                    aria-hidden="true"
                                />
                            )}

                            <div className="min-w-0 flex-1">
                                <p className="font-semibold">{toast.title}</p>
                                {toast.description ? (
                                    <p className="mt-0.5 leading-5 opacity-90">
                                        {toast.description}
                                    </p>
                                ) : null}
                            </div>

                            <button
                                type="button"
                                onClick={() => setToast(null)}
                                aria-label="Tutup notifikasi"
                                className="flex size-6 shrink-0 items-center justify-center rounded-md opacity-70 transition-colors hover:bg-black/5 hover:opacity-100 focus-visible:ring-2 focus-visible:ring-current/30 focus-visible:outline-none"
                            >
                                <X className="size-3.5" aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                ) : null}
            </DialogContent>
        </Dialog>
    );
}

export default EmployeeModal;
