import Link from '@/lib/link';
import {
    CheckCircle2,
    Copy,
    CreditCard,
    Mail,
    MoreHorizontal,
    PawPrint,
    Pencil,
    Phone,
    Search,
    SearchX,
    ShieldCheck,
    Stethoscope,
    TriangleAlert,
    UserCheck,
    UserPlus,
    Users,
    UserX,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Avatar, AvatarFallback } from '@/admin-ui/avatar';
import { Badge } from '@/admin-ui/badge';
import { Button } from '@/admin-ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/admin-ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/admin-ui/dropdown-menu';
import { Input } from '@/admin-ui/input';
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../../components/EmployeeAppShell';
import {
    INITIAL_EMPLOYEES,
    readEmployees,
    ROLE_ORDER,
    saveEmployees,
    type Employee,
    type EmployeeRole,
    type EmployeeStatus,
} from './employee-data';

type Feedback = { tone: 'success' | 'error'; message: string };

type RoleMeta = {
    label: string;
    prefix: string;
    icon: LucideIcon;
    badge: string;
    avatar: string;
};

const ROLE_META: Record<EmployeeRole, RoleMeta> = {
    superadmin: {
        label: 'Super Admin',
        prefix: 'SA',
        icon: Users,
        badge: 'border-sky-200 bg-sky-50 text-sky-700',
        avatar: 'bg-sky-100 text-sky-700',
    },
    cashier: {
        label: 'Kasir',
        prefix: 'KS',
        icon: CreditCard,
        badge: 'border-amber-200 bg-amber-50 text-amber-700',
        avatar: 'bg-amber-100 text-amber-700',
    },
    doctor: {
        label: 'Dokter',
        prefix: 'DR',
        icon: Stethoscope,
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        avatar: 'bg-emerald-100 text-emerald-700',
    },
    groomer: {
        label: 'Groomer',
        prefix: 'GR',
        icon: PawPrint,
        badge: 'border-violet-200 bg-violet-50 text-violet-700',
        avatar: 'bg-violet-100 text-violet-700',
    },
};

const FIELD_CLASSES =
    'h-10 rounded-lg border-slate-200 bg-white text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';

function getInitials(name: string) {
    const initials = name
        .trim()
        .replace(/^drh\.\s*/i, '')
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');

    return initials || 'K4';
}

function getWhatsAppHref(phone: string) {
    const digits = phone.replace(/\D/g, '').replace(/^0/, '62');
    return `https://wa.me/${digits}`;
}

export default function EmployeeManagement() {
    const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
    const [query, setQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState<EmployeeRole | 'all'>('all');
    const [statusFilter, setStatusFilter] = useState<EmployeeStatus | 'all'>(
        'all',
    );
    const [pendingStatusChange, setPendingStatusChange] =
        useState<Employee | null>(null);
    const [feedback, setFeedback] = useState<Feedback | null>(null);

    const activeCount = employees.filter(
        (item) => item.status === 'active',
    ).length;
    const inactiveCount = employees.length - activeCount;
    const hasFilter =
        query.trim() !== '' || roleFilter !== 'all' || statusFilter !== 'all';
    const filteredEmployees = useMemo(() => {
        const needle = query.trim().toLowerCase();

        return employees.filter((employee) => {
            if (roleFilter !== 'all' && employee.role !== roleFilter)
                return false;
            if (statusFilter !== 'all' && employee.status !== statusFilter)
                return false;
            if (!needle) return true;

            return [
                employee.id,
                employee.name,
                employee.email,
                employee.phone,
                ROLE_META[employee.role].label,
            ]
                .join(' ')
                .toLowerCase()
                .includes(needle);
        });
    }, [employees, query, roleFilter, statusFilter]);

    useEffect(() => {
        try {
            setEmployees(readEmployees());
        } catch (readError) {
            setFeedback({
                tone: 'error',
                message:
                    readError instanceof Error
                        ? `Data pegawai tidak dapat dimuat: ${readError.message}`
                        : 'Data pegawai tidak dapat dimuat dari penyimpanan lokal.',
            });
        }
    }, []);

    useEffect(() => {
        if (!feedback) return;

        const timer = window.setTimeout(() => setFeedback(null), 6000);
        return () => window.clearTimeout(timer);
    }, [feedback]);

    const resetFilters = () => {
        setQuery('');
        setRoleFilter('all');
        setStatusFilter('all');
    };

    const confirmStatusChange = () => {
        if (!pendingStatusChange) return;
        const employee = pendingStatusChange;
        const nextStatus: EmployeeStatus =
            employee.status === 'active' ? 'inactive' : 'active';
        const updatedEmployees = employees.map((item) =>
            item.id === employee.id ? { ...item, status: nextStatus } : item,
        );
        try {
            saveEmployees(updatedEmployees);
            setEmployees(updatedEmployees);
            setPendingStatusChange(null);
        } catch (saveError) {
            setFeedback({
                tone: 'error',
                message:
                    saveError instanceof Error
                        ? `Status pegawai belum tersimpan: ${saveError.message}`
                        : 'Status pegawai belum dapat disimpan di browser ini.',
            });
            setPendingStatusChange(null);
            return;
        }
        setFeedback({
            tone: 'success',
            message:
                nextStatus === 'active'
                    ? `Akun ${employee.name} diaktifkan kembali dan dapat login ke portal.`
                    : `Akun ${employee.name} dinonaktifkan. Akses portal dicabut sementara.`,
        });
    };

    const requestStatusChange = (employee: Employee) => {
        setPendingStatusChange(employee);
    };

    const copyEmployeeId = async (employee: Employee) => {
        try {
            await navigator.clipboard.writeText(employee.id);
            setFeedback({
                tone: 'success',
                message: `ID pegawai ${employee.id} disalin ke papan klip.`,
            });
        } catch {
            setFeedback({
                tone: 'error',
                message: `Gagal menyalin ID. Salin manual: ${employee.id}.`,
            });
        }
    };

    const summary = [
        {
            label: 'Total Pegawai',
            value: employees.length,
            hint: 'Akun terdaftar di portal',
            icon: Users,
            tone: 'bg-slate-100 text-slate-600',
        },
        {
            label: 'Pegawai Aktif',
            value: activeCount,
            hint: 'Dapat login dan bertugas',
            icon: UserCheck,
            tone: 'bg-emerald-50 text-emerald-600',
        },
        {
            label: 'Pegawai Nonaktif',
            value: inactiveCount,
            hint: 'Akses portal dicabut',
            icon: UserX,
            tone: 'bg-amber-50 text-amber-600',
        },
    ];

    return (
        <EmployeeAppShell>
            <div className="space-y-6">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Kelola Data Pegawai
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Kelola akun pegawai Kasir, Dokter, dan Groomer
                            beserta peran dan status keaktifannya di Employee
                            Portal.
                        </p>
                    </div>

                    <Badge
                        variant="outline"
                        className="w-fit gap-1.5 rounded-lg border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                    >
                        <ShieldCheck
                            className="text-emerald-600"
                            aria-hidden="true"
                        />
                        {activeCount} akun aktif · {employees.length} terdaftar
                    </Badge>
                </header>

                <section aria-label="Ringkasan kepegawaian">
                    <div className="grid gap-4 sm:grid-cols-3">
                        {summary.map((item) => {
                            const Icon = item.icon;

                            return (
                                <Card
                                    key={item.label}
                                    className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm"
                                >
                                    <CardContent>
                                        <div className="flex items-start justify-between gap-3">
                                            <p className="text-sm leading-snug font-medium text-slate-600">
                                                {item.label}
                                            </p>
                                            <span
                                                className={cn(
                                                    'flex size-10 shrink-0 items-center justify-center rounded-2xl',
                                                    item.tone,
                                                )}
                                            >
                                                <Icon
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                        </div>
                                        <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">
                                            {item.value}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {item.hint}
                                        </p>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </section>

                {feedback ? (
                    <div
                        role={feedback.tone === 'error' ? 'alert' : 'status'}
                        className={cn(
                            'flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm',
                            feedback.tone === 'error'
                                ? 'border-red-200 bg-red-50 text-red-700'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-800',
                        )}
                    >
                        {feedback.tone === 'error' ? (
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
                        <p>{feedback.message}</p>
                    </div>
                ) : null}

                <Card className="gap-0 rounded-xl border border-slate-200/70 bg-white shadow-sm">
                    <CardHeader className="gap-3 border-b border-slate-100">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <CardTitle className="text-base font-bold text-slate-900">
                                        Daftar Pegawai
                                    </CardTitle>
                                    <Badge
                                        variant="outline"
                                        className="rounded-full border-slate-200 bg-slate-50 px-2 text-[10px] font-semibold text-slate-600 tabular-nums"
                                    >
                                        {filteredEmployees.length} dari{' '}
                                        {employees.length} akun
                                    </Badge>
                                </div>
                                <CardDescription className="mt-1 text-xs leading-5">
                                    Klik ikon aksi pada baris tabel untuk
                                    mengubah data atau status akun pegawai.
                                </CardDescription>
                            </div>

                            <Button
                                type="button"
                                nativeButton={false}
                                render={
                                    <Link href="/employee-portal/superadmin/employees/new" />
                                }
                                className="h-10 shrink-0 gap-2 rounded-lg bg-[#10B981] px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-500/30 transition-colors hover:bg-emerald-600"
                            >
                                <UserPlus
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Tambah Pegawai Baru
                            </Button>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_168px_148px]">
                            <div className="relative">
                                <label
                                    htmlFor="employee-search"
                                    className="sr-only"
                                >
                                    Cari pegawai berdasarkan nama, ID, email,
                                    atau nomor WhatsApp
                                </label>
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    id="employee-search"
                                    type="search"
                                    value={query}
                                    onChange={(event) =>
                                        setQuery(event.target.value)
                                    }
                                    placeholder="Cari nama, ID pegawai, email, atau no. WA..."
                                    className={cn(FIELD_CLASSES, 'pr-9 pl-9')}
                                />
                                {query ? (
                                    <button
                                        type="button"
                                        onClick={() => setQuery('')}
                                        aria-label="Hapus kata kunci pencarian"
                                        className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
                                    >
                                        <X
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                    </button>
                                ) : null}
                            </div>

                            <div>
                                <label
                                    htmlFor="employee-role-filter"
                                    className="sr-only"
                                >
                                    Filter berdasarkan peran
                                </label>
                                <select
                                    id="employee-role-filter"
                                    value={roleFilter}
                                    onChange={(event) =>
                                        setRoleFilter(
                                            event.target.value as
                                                EmployeeRole | 'all',
                                        )
                                    }
                                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-700 transition-colors outline-none focus-visible:border-emerald-500 focus-visible:ring-3 focus-visible:ring-emerald-500/20"
                                >
                                    <option value="all">Semua peran</option>
                                    {ROLE_ORDER.map((role) => (
                                        <option key={role} value={role}>
                                            {ROLE_META[role].label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="employee-status-filter"
                                    className="sr-only"
                                >
                                    Filter berdasarkan status
                                </label>
                                <select
                                    id="employee-status-filter"
                                    value={statusFilter}
                                    onChange={(event) =>
                                        setStatusFilter(
                                            event.target.value as
                                                EmployeeStatus | 'all',
                                        )
                                    }
                                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-700 transition-colors outline-none focus-visible:border-emerald-500 focus-visible:ring-3 focus-visible:ring-emerald-500/20"
                                >
                                    <option value="all">Semua status</option>
                                    <option value="active">Aktif</option>
                                    <option value="inactive">Nonaktif</option>
                                </select>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="px-0">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[940px] border-collapse text-left">
                                <caption className="sr-only">
                                    Daftar akun pegawai K4PetCare beserta ID,
                                    kontak, peran, status keaktifan, dan aksi
                                    pengelolaan.
                                </caption>
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/80">
                                        {[
                                            'ID Pegawai',
                                            'Nama Lengkap',
                                            'Email / No. WA',
                                            'Peran',
                                            'Status',
                                        ].map((heading) => (
                                            <th
                                                key={heading}
                                                scope="col"
                                                className="px-4 py-2.5 text-[10px] font-semibold tracking-wider whitespace-nowrap text-slate-500 uppercase sm:px-5"
                                            >
                                                {heading}
                                            </th>
                                        ))}
                                        <th
                                            scope="col"
                                            className="px-4 py-2.5 text-right text-[10px] font-semibold tracking-wider text-slate-500 uppercase sm:px-5"
                                        >
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredEmployees.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-6 py-14 text-center"
                                            >
                                                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                                    <SearchX
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <p className="mt-3 text-sm font-semibold text-slate-900">
                                                    Tidak ada pegawai yang cocok
                                                </p>
                                                <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-slate-500">
                                                    Coba kata kunci lain, atau
                                                    reset filter untuk
                                                    menampilkan seluruh akun
                                                    pegawai.
                                                </p>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={resetFilters}
                                                    className="mt-4 h-8 rounded-lg border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                                >
                                                    Reset filter
                                                </Button>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredEmployees.map((employee) => {
                                            const role =
                                                ROLE_META[employee.role];
                                            const RoleIcon = role.icon;
                                            const isActive =
                                                employee.status === 'active';

                                            return (
                                                <tr
                                                    key={employee.id}
                                                    className="transition-colors hover:bg-slate-50/70"
                                                >
                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <span className="font-mono text-[11px] font-semibold text-slate-500">
                                                            {employee.id}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 sm:px-5">
                                                        <div className="flex items-center gap-2.5">
                                                            <Avatar className="size-9">
                                                                <AvatarFallback
                                                                    className={cn(
                                                                        'text-[11px] font-bold',
                                                                        role.avatar,
                                                                    )}
                                                                >
                                                                    {getInitials(
                                                                        employee.name,
                                                                    )}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <span className="min-w-0">
                                                                <span className="block max-w-44 truncate text-sm font-semibold text-slate-900">
                                                                    {
                                                                        employee.name
                                                                    }
                                                                </span>
                                                                <span className="block text-[11px] text-slate-500">
                                                                    {isActive
                                                                        ? 'Akun portal aktif'
                                                                        : 'Akses dicabut'}
                                                                </span>
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td className="px-4 py-3 sm:px-5">
                                                        <div className="space-y-0.5">
                                                            {employee.email ? (
                                                                <a
                                                                    href={`mailto:${employee.email}`}
                                                                    className="flex items-center gap-1.5 text-xs font-medium text-slate-700 transition-colors hover:text-emerald-700 hover:underline"
                                                                >
                                                                    <Mail
                                                                        className="size-3.5 shrink-0 text-slate-400"
                                                                        aria-hidden="true"
                                                                    />
                                                                    <span className="max-w-52 truncate">
                                                                        {
                                                                            employee.email
                                                                        }
                                                                    </span>
                                                                </a>
                                                            ) : (
                                                                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                                                                    <Mail
                                                                        className="size-3.5 shrink-0"
                                                                        aria-hidden="true"
                                                                    />
                                                                    Email belum
                                                                    diisi
                                                                </span>
                                                            )}

                                                            {employee.phone ? (
                                                                <a
                                                                    href={getWhatsAppHref(
                                                                        employee.phone,
                                                                    )}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="flex items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-emerald-700 hover:underline"
                                                                >
                                                                    <Phone
                                                                        className="size-3.5 shrink-0 text-slate-400"
                                                                        aria-hidden="true"
                                                                    />
                                                                    <span className="truncate">
                                                                        {
                                                                            employee.phone
                                                                        }
                                                                    </span>
                                                                </a>
                                                            ) : (
                                                                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                                                                    <Phone
                                                                        className="size-3.5 shrink-0"
                                                                        aria-hidden="true"
                                                                    />
                                                                    No. WA belum
                                                                    diisi
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>

                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <Badge
                                                            variant="outline"
                                                            className={cn(
                                                                'gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                                                                role.badge,
                                                            )}
                                                        >
                                                            <RoleIcon aria-hidden="true" />
                                                            {role.label}
                                                        </Badge>
                                                    </td>

                                                    <td className="px-4 py-3 whitespace-nowrap sm:px-5">
                                                        <span
                                                            className={cn(
                                                                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                                                                isActive
                                                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                                    : 'border-slate-200 bg-slate-100 text-slate-500',
                                                            )}
                                                        >
                                                            <span
                                                                className={cn(
                                                                    'size-1.5 rounded-full',
                                                                    isActive
                                                                        ? 'bg-emerald-500'
                                                                        : 'bg-slate-400',
                                                                )}
                                                            />
                                                            {isActive
                                                                ? 'Aktif'
                                                                : 'Nonaktif'}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-3 text-right whitespace-nowrap sm:px-5">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger
                                                                aria-label={`Aksi untuk ${employee.name}, ${employee.id}`}
                                                                className="ml-auto flex size-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none aria-expanded:bg-slate-100"
                                                            >
                                                                <MoreHorizontal
                                                                    className="size-4"
                                                                    aria-hidden="true"
                                                                />
                                                            </DropdownMenuTrigger>

                                                            <DropdownMenuContent
                                                                align="end"
                                                                className="w-52"
                                                            >
                                                                <DropdownMenuItem
                                                                    render={
                                                                        <Link
                                                                            href={`/employee-portal/superadmin/employees/${encodeURIComponent(employee.id)}/edit`}
                                                                        />
                                                                    }
                                                                >
                                                                    <Pencil aria-hidden="true" />
                                                                    Edit Data
                                                                    Pegawai
                                                                </DropdownMenuItem>

                                                                <DropdownMenuItem
                                                                    onClick={() =>
                                                                        requestStatusChange(
                                                                            employee,
                                                                        )
                                                                    }
                                                                >
                                                                    {isActive ? (
                                                                        <UserX aria-hidden="true" />
                                                                    ) : (
                                                                        <UserCheck aria-hidden="true" />
                                                                    )}
                                                                    {isActive
                                                                        ? 'Nonaktifkan Akun'
                                                                        : 'Aktifkan Akun'}
                                                                </DropdownMenuItem>

                                                                <DropdownMenuSeparator />

                                                                <DropdownMenuItem
                                                                    onClick={() =>
                                                                        copyEmployeeId(
                                                                            employee,
                                                                        )
                                                                    }
                                                                >
                                                                    <Copy aria-hidden="true" />
                                                                    Salin ID
                                                                    Pegawai
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col gap-2 border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                            <p>
                                Menampilkan{' '}
                                <span className="font-semibold text-slate-700 tabular-nums">
                                    {filteredEmployees.length}
                                </span>{' '}
                                dari{' '}
                                <span className="font-semibold text-slate-700 tabular-nums">
                                    {employees.length}
                                </span>{' '}
                                akun pegawai
                                {hasFilter ? ' (difilter)' : ''}.
                            </p>

                            <div className="flex items-center gap-2">
                                {hasFilter ? (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={resetFilters}
                                        className="h-7 rounded-lg px-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                                    >
                                        <X
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                        Reset filter
                                    </Button>
                                ) : null}
                                <p className="text-slate-400">
                                    Data demo · belum terhubung API backend
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Dialog
                open={pendingStatusChange !== null}
                onOpenChange={(open) => {
                    if (!open) setPendingStatusChange(null);
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {pendingStatusChange?.status === 'active'
                                ? 'Nonaktifkan akun pegawai?'
                                : 'Aktifkan kembali akun pegawai?'}
                        </DialogTitle>
                        <DialogDescription>
                            {pendingStatusChange
                                ? pendingStatusChange.status === 'active'
                                    ? `Akun ${pendingStatusChange.name} (${pendingStatusChange.id}) tidak dapat digunakan untuk mengakses portal sampai diaktifkan kembali.`
                                    : `Akun ${pendingStatusChange.name} (${pendingStatusChange.id}) akan dapat mengakses portal kembali.`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPendingStatusChange(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            onClick={confirmStatusChange}
                            className={
                                pendingStatusChange?.status === 'active'
                                    ? 'bg-red-600 text-white hover:bg-red-700'
                                    : 'bg-[#10B981] text-white hover:bg-emerald-600'
                            }
                        >
                            {pendingStatusChange?.status === 'active' ? (
                                <UserX aria-hidden="true" />
                            ) : (
                                <UserCheck aria-hidden="true" />
                            )}
                            {pendingStatusChange?.status === 'active'
                                ? 'Nonaktifkan akun'
                                : 'Aktifkan akun'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </EmployeeAppShell>
    );
}
