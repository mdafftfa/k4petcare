import Link from '@/lib/link';
import { useRouter } from '@/lib/navigation';
import {
    ArrowLeft,
    CheckCircle2,
    MailCheck,
    Send,
    UserRoundPen,
} from 'lucide-react';
import {
    Suspense,
    useEffect,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';

import { Button } from '@/admin-ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';
import { EmployeeAppShell } from '../../../../components/EmployeeAppShell';
import {
    ROLE_ORDER,
    readEmployees,
    saveEmployees,
    type Employee,
    type EmployeeDraft,
    type EmployeeRole,
} from '../../employee-data';

const EMPLOYEE_PATH = '/employee-portal/superadmin/employees';
const INPUT_CLASSES =
    'h-10 rounded-lg border-slate-200 bg-white text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';
const SELECT_CLASSES =
    'h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-700 outline-none hover:border-slate-400 focus-visible:border-emerald-500 focus-visible:ring-3 focus-visible:ring-emerald-500/20';
const ROLE_LABELS: Record<EmployeeRole, string> = {
    superadmin: 'Super Admin',
    cashier: 'Kasir',
    doctor: 'Dokter',
    groomer: 'Groomer',
};

export default function EditEmployeePage({ id }: { id: string }) {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-dvh items-center bg-slate-50 p-6">
                    <p className="text-sm text-slate-500">
                        Memuat data pegawai...
                    </p>
                </main>
            }
        >
            <EditEmployeeForm id={id} />
        </Suspense>
    );
}

function EditEmployeeForm({ id }: { id: string }) {
    const router = useRouter();
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [draft, setDraft] = useState<EmployeeDraft | null>(null);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [verificationMessage, setVerificationMessage] = useState<
        string | null
    >(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const currentEmployee = readEmployees().find(
                (item) => item.id === id,
            );
            if (!currentEmployee) {
                setError('Pegawai tidak ditemukan pada data lokal.');
            } else {
                setEmployee(currentEmployee);
                const { id: _id, ...employeeDraft } = currentEmployee;
                setDraft(employeeDraft);
                const nameParts = currentEmployee.name.trim().split(/\s+/);
                const lastName =
                    nameParts.length > 1 ? (nameParts.pop() ?? '') : '';
                setFirstName(nameParts.join(' '));
                setLastName(lastName);
            }
        } catch (readError) {
            setError(
                readError instanceof Error
                    ? `Data pegawai tidak dapat dimuat: ${readError.message}`
                    : 'Data pegawai tidak dapat dimuat dari penyimpanan lokal.',
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    const updateDraft = <K extends keyof EmployeeDraft>(
        key: K,
        value: EmployeeDraft[K],
    ) => {
        setDraft((current) =>
            current ? { ...current, [key]: value } : current,
        );
    };

    const handleSendCode = () => {
        setVerificationMessage(null);
        if (!draft?.email.trim() || !draft.email.includes('@')) {
            setVerificationMessage(
                'Masukkan alamat email yang valid terlebih dahulu.',
            );
            return;
        }

        setVerificationMessage(
            'Pengiriman kode belum aktif. Hubungkan layanan email untuk mengirim kode verifikasi.',
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!employee || !draft) return;
        setError(null);

        const name = `${firstName.trim()} ${lastName.trim()}`.trim();

        if (!firstName.trim() || !lastName.trim()) {
            setError('Nama depan dan nama belakang wajib diisi.');
            return;
        }

        try {
            const employees = readEmployees();
            const updatedEmployees = employees.map((item) =>
                item.id === employee.id ? { ...item, ...draft, name } : item,
            );
            saveEmployees(updatedEmployees);
            router.push(EMPLOYEE_PATH);
        } catch (saveError) {
            setError(
                saveError instanceof Error
                    ? `Perubahan belum tersimpan: ${saveError.message}`
                    : 'Perubahan belum dapat disimpan di browser ini.',
            );
        }
    };

    return (
        <EmployeeAppShell>
            <div className="w-full">
                <div className="w-full space-y-6">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                                Edit data pegawai
                            </h1>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Perbarui nama, peran, atau status akun pegawai.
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

                    {loading ? (
                        <Card className="border-slate-200 bg-white shadow-sm">
                            <CardContent className="p-6 text-sm text-slate-500">
                                Memuat data pegawai...
                            </CardContent>
                        </Card>
                    ) : !employee || !draft ? (
                        <Card className="border-slate-200 bg-white shadow-sm">
                            <CardContent className="space-y-4 p-6">
                                <p
                                    role="alert"
                                    className="text-sm text-red-700"
                                >
                                    {error ?? 'Pegawai tidak ditemukan.'}
                                </p>
                                <Button
                                    type="button"
                                    nativeButton={false}
                                    variant="outline"
                                    render={<Link href={EMPLOYEE_PATH} />}
                                >
                                    Kembali ke daftar pegawai
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <Card className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
                                <CardHeader className="border-b border-slate-100 px-5 py-4 sm:px-6">
                                    <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                                        <UserRoundPen
                                            className="size-4 text-emerald-600"
                                            aria-hidden="true"
                                        />
                                        {employee.name}
                                    </CardTitle>
                                    <CardDescription>
                                        ID pegawai:{' '}
                                        <span className="font-mono">
                                            {employee.id}
                                        </span>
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
                                            {ROLE_ORDER.filter(
                                                (role) => role !== 'superadmin',
                                            ).map((role) => (
                                                <option key={role} value={role}>
                                                    {ROLE_LABELS[role]}
                                                </option>
                                            ))}
                                            {draft.role === 'superadmin' ? (
                                                <option value="superadmin">
                                                    Super Admin
                                                </option>
                                            ) : null}
                                        </select>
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
                                            <option value="active">
                                                Aktif
                                            </option>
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
                                    Simpan Perubahan
                                </Button>
                            </div>
                            <p className="text-center text-xs text-slate-500">
                                Data demo disimpan di browser ini.
                            </p>
                        </form>
                    )}
                </div>
            </div>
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
