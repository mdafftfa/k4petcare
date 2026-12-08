import Link from '@/lib/link';
import { useRouter } from '@/lib/navigation';
import {
    ArrowLeft,
    CheckCircle2,
    ChevronDown,
    MailCheck,
    Send,
    UserPlus,
} from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';

import { Button } from '@/admin-ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';

import { EmployeeAppShell } from '../../../components/EmployeeAppShell';
import {
    createEmployeeId,
    readEmployees,
    saveEmployees,
    type EmployeeDraft,
    type EmployeeRole,
} from '../employee-data';

const EMPLOYEE_PATH = '/employee-portal/superadmin/employees';
const INPUT_CLASSES =
    'h-10 rounded-lg border-slate-200 bg-white text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';
const ROLE_LABELS: Record<EmployeeRole, string> = {
    superadmin: 'Super Admin',
    cashier: 'Kasir',
    doctor: 'Dokter',
    groomer: 'Groomer',
};
const NEW_EMPLOYEE_ROLES: EmployeeRole[] = ['doctor', 'cashier', 'groomer'];
const SELECT_CLASSES =
    'h-10 w-full appearance-none rounded-lg border border-slate-300 bg-white px-3 pr-9 text-sm font-medium text-slate-700 shadow-sm outline-none transition-colors hover:border-slate-400 focus-visible:border-emerald-500 focus-visible:ring-3 focus-visible:ring-emerald-500/20';

const EMPTY_DRAFT: EmployeeDraft = {
    name: '',
    email: '',
    phone: '',
    role: 'doctor',
    shift: 'morning',
    status: 'active',
};

export default function AddEmployeePage() {
    const router = useRouter();
    const [draft, setDraft] = useState<EmployeeDraft>(EMPTY_DRAFT);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [verificationMessage, setVerificationMessage] = useState<
        string | null
    >(null);

    const updateDraft = <K extends keyof EmployeeDraft>(
        key: K,
        value: EmployeeDraft[K],
    ) => {
        setDraft((current) => ({ ...current, [key]: value }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);

        const name = `${firstName.trim()} ${lastName.trim()}`.trim();
        const email = draft.email.trim();

        if (!firstName.trim() || !lastName.trim()) {
            setError('Nama depan dan nama belakang wajib diisi.');
            return;
        }
        if (!email) {
            setError('Email wajib diisi.');
            return;
        }
        if (email && !email.includes('@')) {
            setError('Format email belum valid, contoh: nama@k4petcare.id.');
            return;
        }

        try {
            const employees = readEmployees();
            const newEmployee = {
                ...draft,
                name,
                email,
                phone: '',
                id: createEmployeeId(employees, draft.role),
            };
            saveEmployees([newEmployee, ...employees]);
            router.push(EMPLOYEE_PATH);
        } catch (saveError) {
            setError(
                saveError instanceof Error
                    ? `Pegawai belum dapat disimpan: ${saveError.message}`
                    : 'Pegawai belum dapat disimpan di browser ini.',
            );
        }
    };

    const handleSendCode = () => {
        setVerificationMessage(null);
        if (!draft.email.trim() || !draft.email.includes('@')) {
            setVerificationMessage(
                'Masukkan alamat email yang valid terlebih dahulu.',
            );
            return;
        }
        setVerificationMessage(
            'Kode verifikasi akan dikirim ke alamat email di atas.',
        );
    };

    return (
        <EmployeeAppShell>
            <main className="min-h-full bg-slate-50">
                <div className="w-full space-y-6">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                                Tambah pegawai baru
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                                Masukkan informasi akun dan peran pegawai.
                            </p>
                        </div>
                        <Button
                            type="button"
                            nativeButton={false}
                            variant="outline"
                            render={<Link href={EMPLOYEE_PATH} />}
                            className="w-fit gap-2 border-slate-200 bg-white"
                        >
                            <ArrowLeft aria-hidden="true" />
                            Kembali ke daftar pegawai
                        </Button>
                    </header>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <Card className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
                            <CardHeader className="border-b border-slate-100 px-5 py-4 sm:px-6">
                                <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                                    <UserPlus
                                        className="size-4 text-emerald-600"
                                        aria-hidden="true"
                                    />
                                    Informasi pegawai
                                </CardTitle>
                                <CardDescription>
                                    ID pegawai dibuat otomatis setelah data
                                    disimpan.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                                <Field
                                    label="Nama depan"
                                    htmlFor="employee-first-name"
                                    required
                                >
                                    <Input
                                        id="employee-first-name"
                                        value={firstName}
                                        onChange={(event) =>
                                            setFirstName(event.target.value)
                                        }
                                        placeholder="Contoh: Ayu"
                                        autoComplete="given-name"
                                        required
                                        className={INPUT_CLASSES}
                                    />
                                </Field>
                                <Field
                                    label="Nama belakang"
                                    htmlFor="employee-last-name"
                                    required
                                >
                                    <Input
                                        id="employee-last-name"
                                        value={lastName}
                                        onChange={(event) =>
                                            setLastName(event.target.value)
                                        }
                                        placeholder="Contoh: Lestari"
                                        autoComplete="family-name"
                                        required
                                        className={INPUT_CLASSES}
                                    />
                                </Field>
                                <div className="space-y-3 sm:col-span-2">
                                    <Field
                                        label="Email"
                                        htmlFor="employee-email"
                                        required
                                    >
                                        <div className="flex flex-col gap-2 sm:flex-row">
                                            <Input
                                                id="employee-email"
                                                type="email"
                                                value={draft.email}
                                                onChange={(event) => {
                                                    updateDraft(
                                                        'email',
                                                        event.target.value,
                                                    );
                                                    setVerificationMessage(
                                                        null,
                                                    );
                                                }}
                                                placeholder="nama@k4petcare.id"
                                                autoComplete="email"
                                                required
                                                className={INPUT_CLASSES}
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={handleSendCode}
                                                className="h-10 shrink-0 gap-2 border-slate-300 bg-white px-4 font-semibold text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-50 sm:min-w-36"
                                            >
                                                <Send aria-hidden="true" />
                                                Send Code
                                            </Button>
                                        </div>
                                    </Field>
                                    <Field
                                        label="Verifikasi email"
                                        htmlFor="employee-email-code"
                                    >
                                        <Input
                                            id="employee-email-code"
                                            inputMode="numeric"
                                            autoComplete="one-time-code"
                                            maxLength={6}
                                            placeholder="Masukkan kode 6 digit"
                                            className={INPUT_CLASSES}
                                        />
                                    </Field>
                                    <p
                                        id="email-verification-note"
                                        aria-live="polite"
                                        className="flex items-start gap-1.5 text-xs leading-5 text-slate-500"
                                    >
                                        <MailCheck
                                            className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                                            aria-hidden="true"
                                        />
                                        {verificationMessage ??
                                            'Kode verifikasi akan dikirim ke alamat email di atas.'}
                                    </p>
                                </div>
                                <Field
                                    label="Peran"
                                    htmlFor="employee-role"
                                    required
                                >
                                    <div className="relative">
                                        <select
                                            id="employee-role"
                                            value={draft.role}
                                            onChange={(event) =>
                                                updateDraft(
                                                    'role',
                                                    event.target
                                                        .value as EmployeeRole,
                                                )
                                            }
                                            className={SELECT_CLASSES}
                                        >
                                            {NEW_EMPLOYEE_ROLES.map((role) => (
                                                <option key={role} value={role}>
                                                    {ROLE_LABELS[role]}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-500"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </Field>
                                <Field
                                    label="Status akun"
                                    htmlFor="employee-status"
                                >
                                    <select
                                        id="employee-status"
                                        value={draft.status}
                                        onChange={(event) =>
                                            updateDraft(
                                                'status',
                                                event.target
                                                    .value as EmployeeDraft['status'],
                                            )
                                        }
                                        className={SELECT_CLASSES}
                                    >
                                        <option value="active">Aktif</option>
                                        <option value="inactive">
                                            Nonaktif
                                        </option>
                                    </select>
                                </Field>
                            </CardContent>
                        </Card>

                        {error ? (
                            <p
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
                            >
                                {error}
                            </p>
                        ) : null}

                        <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
                            <Button
                                type="button"
                                nativeButton={false}
                                variant="outline"
                                render={<Link href={EMPLOYEE_PATH} />}
                                className="h-10 border-slate-200 bg-white px-4"
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                className="h-10 gap-2 bg-[#10B981] px-4 font-semibold text-white hover:bg-emerald-600"
                            >
                                <CheckCircle2 aria-hidden="true" />
                                Tambah Pegawai
                            </Button>
                        </div>
                        <p className="text-center text-xs text-slate-500">
                            Data demo tersimpan di browser ini dan belum
                            tersinkron ke server.
                        </p>
                    </form>
                </div>
            </main>
        </EmployeeAppShell>
    );
}

function Field({
    label,
    htmlFor,
    required = false,
    children,
}: {
    label: string;
    htmlFor: string;
    required?: boolean;
    children: ReactNode;
}) {
    return (
        <div className="min-w-0">
            <label
                htmlFor={htmlFor}
                className="mb-1.5 block text-sm font-medium text-slate-700"
            >
                {label}
                {required ? <span className="ml-1 text-red-600">*</span> : null}
            </label>
            {children}
        </div>
    );
}
