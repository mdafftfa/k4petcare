import { useEmployeePortalChrome } from '@/lib/employee-portal-theme';
import Link from '@/lib/link';
import { usePathname, useRouter } from '@/lib/navigation';
import {
    Activity,
    BadgePercent,
    BedDouble,
    CalendarClock,
    ChartColumn,
    ChevronDown,
    Clock,
    CreditCard,
    Database,
    Gauge,
    Images,
    LayoutDashboard,
    ListOrdered,
    LogOut,
    Menu,
    Package,
    PawPrint,
    Pill,
    ReceiptText,
    Scissors,
    Search,
    ShieldCheck,
    Sparkles,
    SquareKanban,
    Stethoscope,
    Tags,
    TicketPercent,
    UserRound,
    Users,
    X,
    type LucideIcon,
} from 'lucide-react';
import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/admin-ui/avatar';
import { Badge } from '@/admin-ui/badge';
import { Button } from '@/admin-ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/admin-ui/dropdown-menu';
import { Input } from '@/admin-ui/input';
import { cn } from '@/lib/utils';
import {
    NotificationDrawer,
    type SystemNotification,
} from '@/Pages/EmployeePortal/components/NotificationDrawer';

export type EmployeeRole = 'superadmin' | 'cashier' | 'doctor' | 'groomer';

type NavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    masterDataService?: MasterDataService;
};

type MasterDataService =
    'Pet Shop' | 'Pet Grooming' | 'Pet Medical' | 'Pet Hotel';

type MasterDataItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    masterDataService: MasterDataService;
};

type EmployeeProfile = {
    name: string;
    employeeId: string;
    email: string;
    phone?: string;
    jobTitle: string;
    avatarUrl?: string;
};

type Shift = {
    label: string;
    range: string;
};

const IDENTIFIER_STORAGE_KEY = 'k4petcare.employee.identifier';
const PROFILE_STORAGE_KEY = 'k4petcare.employee.profile';
const SEARCH_INPUT_ID = 'employee-portal-global-search';

export const EMPLOYEE_ROLE_LABELS: Record<EmployeeRole, string> = {
    superadmin: 'Super Admin',
    cashier: 'Kasir',
    doctor: 'Dokter',
    groomer: 'Groomer',
};

export const EMPLOYEE_ROLE_PATHS: Record<EmployeeRole, string> = {
    superadmin: '/employee-portal/superadmin',
    cashier: '/employee-portal/cashier',
    doctor: '/employee-portal/doctor',
    groomer: '/employee-portal/groomer',
};

const MASTER_DATA_SERVICES: MasterDataService[] = [
    'Pet Shop',
    'Pet Grooming',
    'Pet Medical',
    'Pet Hotel',
];

const MASTER_DATA_ITEMS: MasterDataItem[] = [
    {
        label: 'Inventaris',
        href: '/employee-portal/superadmin/inventory',
        icon: Package,
        masterDataService: 'Pet Shop',
    },
    {
        label: 'Kategori Produk',
        href: '/employee-portal/superadmin/categories',
        icon: Tags,
        masterDataService: 'Pet Shop',
    },
    {
        label: 'Layanan & Paket',
        href: '/employee-portal/superadmin/master-data/grooming/services',
        icon: Scissors,
        masterDataService: 'Pet Grooming',
    },
    {
        label: 'Add-ons Grooming',
        href: '/employee-portal/superadmin/master-data/grooming/addons',
        icon: Sparkles,
        masterDataService: 'Pet Grooming',
    },
    {
        label: 'Tindakan & tarif',
        href: '/employee-portal/superadmin/master-data/medical-services',
        icon: Stethoscope,
        masterDataService: 'Pet Medical',
    },
    {
        label: 'Kamar & tarif',
        href: '/employee-portal/superadmin/hotel',
        icon: BedDouble,
        masterDataService: 'Pet Hotel',
    },
];

const NAVIGATION: Record<EmployeeRole, NavItem[]> = {
    superadmin: [
        {
            label: 'Overview',
            href: '/employee-portal/superadmin',
            icon: LayoutDashboard,
        },
        {
            label: 'Kuota Layanan',
            href: '/employee-portal/superadmin/quota',
            icon: Gauge,
        },
        {
            label: 'Kelola Pegawai',
            href: '/employee-portal/superadmin/employees',
            icon: Users,
        },
        {
            label: 'Shift Roster',
            href: '/employee-portal/superadmin/shifts',
            icon: CalendarClock,
        },
        {
            label: 'Inventaris',
            href: '/employee-portal/superadmin/inventory',
            icon: Package,
            masterDataService: 'Pet Shop',
        },
        {
            label: 'Kategori Produk',
            href: '/employee-portal/superadmin/categories',
            icon: Tags,
            masterDataService: 'Pet Shop',
        },
        {
            label: 'Promo',
            href: '/employee-portal/superadmin/promos',
            icon: TicketPercent,
        },
        {
            label: 'Diskon',
            href: '/employee-portal/superadmin/discounts',
            icon: BadgePercent,
        },
    ],
    cashier: [
        {
            label: 'POS Kasir',
            href: '/employee-portal/cashier/pos',
            icon: CreditCard,
        },
        {
            label: 'Verifikasi Midtrans',
            href: '/employee-portal/cashier/payments',
            icon: ShieldCheck,
        },
        {
            label: 'Riwayat Transaksi',
            href: '/employee-portal/cashier/transactions',
            icon: ReceiptText,
        },
        {
            label: 'Laporan Keuangan',
            href: '/employee-portal/cashier/reports',
            icon: ChartColumn,
        },
    ],
    doctor: [
        {
            label: 'Antrean Pasien',
            href: '/employee-portal/doctor',
            icon: ListOrdered,
        },
        {
            label: 'Rekam Medis Digital',
            href: '/employee-portal/doctor/rekam-medis',
            icon: Stethoscope,
        },
        {
            label: 'Manajemen Resep',
            href: '/employee-portal/doctor/manajemen-resep',
            icon: Pill,
        },
    ],
    groomer: [
        {
            label: 'Papan Kanban Grooming',
            href: '/employee-portal/groomer',
            icon: SquareKanban,
        },
        {
            label: 'Live Status Tracker',
            href: '/employee-portal/groomer/status',
            icon: Activity,
        },
        {
            label: 'Foto Before-After',
            href: '/employee-portal/groomer/photos',
            icon: Images,
        },
    ],
};

const ROLE_ICONS: Record<EmployeeRole, LucideIcon> = {
    superadmin: Users,
    cashier: CreditCard,
    doctor: Stethoscope,
    groomer: PawPrint,
};

const ROLE_BADGE_CLASSES: Record<EmployeeRole, string> = {
    superadmin: 'border-sky-200 bg-sky-50 text-sky-700',
    cashier: 'border-amber-200 bg-amber-50 text-amber-700',
    doctor: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    groomer: 'border-violet-200 bg-violet-50 text-violet-700',
};

const DEFAULT_PROFILES: Record<EmployeeRole, EmployeeProfile> = {
    superadmin: {
        name: 'Rani Puspita',
        employeeId: 'K4-SA-014',
        email: 'rani.puspita@k4petcare.id',
        jobTitle: 'Super Admin',
    },
    cashier: {
        name: 'Bagas Nugroho',
        employeeId: 'K4-KS-007',
        email: 'bagas.nugroho@k4petcare.id',
        jobTitle: 'Kasir',
    },
    doctor: {
        name: 'drh. Ayu Lestari',
        employeeId: 'K4-DR-003',
        email: 'ayu.lestari@k4petcare.id',
        jobTitle: 'Dokter Hewan',
    },
    groomer: {
        name: 'Sinta Maharani',
        employeeId: 'K4-GR-011',
        email: 'sinta.maharani@k4petcare.id',
        jobTitle: 'Groomer',
    },
};

const INITIAL_NOTIFICATIONS: SystemNotification[] = [
    {
        id: 'online-booking-new',
        type: 'booking',
        title: 'Booking online baru masuk',
        description: 'Mochi (Kucing) memesan sesi grooming pukul 15.30.',
        time: 'Baru saja',
        read: false,
    },
    {
        id: 'emergency-arrival',
        type: 'emergency',
        title: 'Pasien darurat tiba',
        description:
            'Anjing datang dengan kondisi lemas dan perlu triase segera.',
        time: '3 menit lalu',
        read: false,
    },
    {
        id: 'low-stock-shampoo',
        type: 'low_stock',
        title: 'Stok inventaris menipis',
        description:
            'Sampo medis tersisa 4 unit — stok di bawah batas minimum.',
        time: '12 menit lalu',
        read: true,
    },
    {
        id: 'midtrans-confirmation',
        type: 'payment',
        title: 'Konfirmasi pembayaran Midtrans',
        description: 'Invoice INV-2049 sebesar Rp450.000 telah terkonfirmasi.',
        time: '18 menit lalu',
        read: true,
    },
];

const REALTIME_NOTIFICATIONS: Omit<SystemNotification, 'id' | 'read'>[] = [
    {
        type: 'booking',
        title: 'Booking online baru masuk',
        description: 'Pelanggan memesan sesi grooming baru melalui aplikasi.',
        time: 'Baru saja',
    },
    {
        type: 'emergency',
        title: 'Pasien darurat tiba',
        description: 'Pasien darurat telah tiba dan menunggu triase dokter.',
        time: 'Baru saja',
    },
    {
        type: 'low_stock',
        title: 'Stok inventaris menipis',
        description: 'Ada barang dengan stok di bawah 5 unit.',
        time: 'Baru saja',
    },
    {
        type: 'payment',
        title: 'Konfirmasi pembayaran Midtrans',
        description: 'Pembayaran pelanggan telah dikonfirmasi.',
        time: 'Baru saja',
    },
];

export function getEmployeeRoleFromPathname(
    pathname: string | null,
): EmployeeRole {
    const segment = (pathname ?? '').split('/')[2];

    if (
        segment === 'cashier' ||
        segment === 'doctor' ||
        segment === 'groomer'
    ) {
        return segment;
    }

    return 'superadmin';
}

function getShift(date: Date): Shift {
    const hour = date.getHours();

    if (hour >= 7 && hour < 15) {
        return { label: 'Shift Pagi', range: '07.00 - 15.00' };
    }

    if (hour >= 15 && hour < 23) {
        return { label: 'Shift Siang', range: '15.00 - 23.00' };
    }

    return { label: 'Shift Malam', range: '23.00 - 07.00' };
}

function pad(value: number) {
    return value.toString().padStart(2, '0');
}

function getInitials(name: string) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function readStoredProfile(
    role: EmployeeRole,
): Partial<EmployeeProfile> | null {
    try {
        const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
        if (!raw) return null;

        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;

        const record = parsed as Record<string, unknown>;
        if (typeof record.role === 'string' && record.role !== role)
            return null;

        const profile: Partial<EmployeeProfile> = {};
        if (typeof record.name === 'string' && record.name.trim()) {
            profile.name = record.name.trim();
        }
        if (typeof record.employeeId === 'string' && record.employeeId.trim()) {
            profile.employeeId = record.employeeId.trim();
        }
        if (typeof record.email === 'string' && record.email.trim()) {
            profile.email = record.email.trim();
        }
        if (typeof record.phone === 'string' && record.phone.trim()) {
            profile.phone = record.phone.trim();
        }
        if (typeof record.jobTitle === 'string' && record.jobTitle.trim()) {
            profile.jobTitle = record.jobTitle.trim();
        }
        if (typeof record.avatarUrl === 'string' && record.avatarUrl.trim()) {
            profile.avatarUrl = record.avatarUrl.trim();
        }

        return profile;
    } catch {
        return null;
    }
}

export type EmployeeAppShellProps = {
    children: ReactNode;
    /** Override profile dari halaman/API; default mengikuti role aktif. */
    employee?: Partial<EmployeeProfile>;
};

export function EmployeeAppShell({
    children,
    employee: employeeOverride,
}: EmployeeAppShellProps) {
    const pathname = usePathname();
    const router = useRouter();
    useEmployeePortalChrome();
    const role = getEmployeeRoleFromPathname(pathname);
    const roleLabel = EMPLOYEE_ROLE_LABELS[role];
    const homeHref = EMPLOYEE_ROLE_PATHS[role];
    const navItems = NAVIGATION[role];
    const RoleIcon = ROLE_ICONS[role];

    const [storedProfile, setStoredProfile] =
        useState<Partial<EmployeeProfile> | null>(null);
    const [now, setNow] = useState<Date | null>(null);
    const [notifications, setNotifications] = useState<SystemNotification[]>(
        INITIAL_NOTIFICATIONS,
    );
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [masterDataOpen, setMasterDataOpen] = useState(true);
    const [openMasterDataServices, setOpenMasterDataServices] = useState<
        MasterDataService[]
    >(['Pet Shop', 'Pet Grooming', 'Pet Medical', 'Pet Hotel']);
    const realtimeIndex = useRef(0);

    const employee: EmployeeProfile = {
        ...DEFAULT_PROFILES[role],
        ...storedProfile,
        ...employeeOverride,
    };

    const activeHref = useMemo(() => {
        const matches = navItems
            .filter(
                (item) =>
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`),
            )
            .sort((a, b) => b.href.length - a.href.length);

        return matches[0]?.href;
    }, [navItems, pathname]);

    useEffect(() => {
        setStoredProfile(readStoredProfile(role));
    }, [role]);

    useEffect(() => {
        const refreshProfile = () => setStoredProfile(readStoredProfile(role));
        const handleStorage = (event: StorageEvent) => {
            if (event.key === PROFILE_STORAGE_KEY) refreshProfile();
        };

        window.addEventListener(
            'k4petcare:employee-profile-updated',
            refreshProfile,
        );
        window.addEventListener('storage', handleStorage);
        return () => {
            window.removeEventListener(
                'k4petcare:employee-profile-updated',
                refreshProfile,
            );
            window.removeEventListener('storage', handleStorage);
        };
    }, [role]);

    useEffect(() => {
        const tick = () => setNow(new Date());
        tick();

        const timer = window.setInterval(tick, 1000);
        return () => window.clearInterval(timer);
    }, []);

    useEffect(() => {
        setMobileNavOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!mobileNavOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setMobileNavOpen(false);
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [mobileNavOpen]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                !(event.metaKey || event.ctrlKey) ||
                event.key.toLowerCase() !== 'k'
            ) {
                return;
            }

            const input = document.getElementById(SEARCH_INPUT_ID);
            if (!(input instanceof HTMLInputElement)) return;

            event.preventDefault();
            input.focus();
            input.select();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Placeholder stream real-time: ganti dengan subscription WebSocket/SSE backend.
    useEffect(() => {
        const timer = window.setInterval(() => {
            const template =
                REALTIME_NOTIFICATIONS[
                    realtimeIndex.current % REALTIME_NOTIFICATIONS.length
                ];
            realtimeIndex.current += 1;

            setNotifications((current) => [
                {
                    ...template,
                    id: `realtime-${realtimeIndex.current}`,
                    read: false,
                },
                ...current,
            ]);
        }, 45000);

        return () => window.clearInterval(timer);
    }, []);

    const showShiftInfo = role !== 'superadmin';
    const shift = showShiftInfo && now ? getShift(now) : null;
    const clockTime = now
        ? `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
        : '--:--:--';
    const clockDate = now
        ? now.toLocaleDateString('id-ID', {
              weekday: 'long',
              day: 'numeric',
              month: 'short',
          })
        : 'Memuat tanggal';
    const initials = getInitials(employee.name) || 'K4';

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmed = query.trim();
        router.push(
            trimmed ? `${homeHref}?q=${encodeURIComponent(trimmed)}` : homeHref,
        );
    };

    const handleLogout = () => {
        window.localStorage.removeItem(IDENTIFIER_STORAGE_KEY);
        window.localStorage.removeItem(PROFILE_STORAGE_KEY);
        router.push('/employee-portal/login');
    };

    const markNotificationRead = (notificationId: string) => {
        setNotifications((current) =>
            current.map((item) =>
                item.id === notificationId ? { ...item, read: true } : item,
            ),
        );
    };

    const markAllRead = () => {
        setNotifications((current) =>
            current.map((item) => ({ ...item, read: true })),
        );
    };

    const profileMenu = (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label={`Menu profil ${employee.name}, ${roleLabel}`}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-left transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none aria-expanded:bg-slate-50"
            >
                <Avatar className="size-10 bg-emerald-100">
                    {employee.avatarUrl ? (
                        <AvatarImage
                            alt={employee.name}
                            src={employee.avatarUrl}
                        />
                    ) : null}
                    <AvatarFallback className="bg-emerald-100 text-sm font-semibold text-emerald-700">
                        {initials}
                    </AvatarFallback>
                </Avatar>
                <span className="hidden min-w-0 leading-tight sm:block">
                    <span className="block max-w-40 truncate text-sm font-semibold text-slate-900">
                        {employee.name}
                    </span>
                    <span className="block text-xs font-medium text-emerald-600">
                        {employee.jobTitle}
                    </span>
                </span>
                <ChevronDown
                    className="hidden size-4 shrink-0 text-slate-400 sm:block"
                    aria-hidden="true"
                />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-64">
                <div className="flex items-center gap-2.5 px-1.5 py-2">
                    <Avatar size="lg" className="bg-emerald-100">
                        {employee.avatarUrl ? (
                            <AvatarImage
                                alt={employee.name}
                                src={employee.avatarUrl}
                            />
                        ) : null}
                        <AvatarFallback className="bg-emerald-100 text-sm font-semibold text-emerald-700">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-slate-900">
                            {employee.name}
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                            {employee.email}
                        </span>
                        <Badge
                            variant="outline"
                            className={cn('mt-1', ROLE_BADGE_CLASSES[role])}
                        >
                            <RoleIcon aria-hidden="true" />
                            {roleLabel}
                        </Badge>
                    </span>
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    render={<Link href="/employee-portal/profile" />}
                >
                    <UserRound aria-hidden="true" />
                    Pengaturan Profil
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {showShiftInfo ? (
                    <div className="px-1.5 py-1.5 text-xs text-slate-500">
                        <p className="flex items-center gap-1.5">
                            <Clock
                                className="size-3.5 text-slate-400"
                                aria-hidden="true"
                            />
                            {shift
                                ? `${shift.label} · ${shift.range}`
                                : 'Shift belum tersedia'}
                        </p>
                        <p className="mt-0.5 pl-5 font-mono text-[11px] text-slate-400">
                            {employee.employeeId}
                        </p>
                    </div>
                ) : (
                    <div className="px-1.5 py-1.5 text-xs text-slate-500">
                        <p className="flex items-center gap-1.5">
                            <Clock
                                className="size-3.5 text-slate-400"
                                aria-hidden="true"
                            />
                            Mode supervisi operasional
                        </p>
                        <p className="mt-0.5 pl-5 font-mono text-[11px] text-slate-400">
                            {employee.employeeId}
                        </p>
                    </div>
                )}

                <DropdownMenuSeparator />

                <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                    <LogOut aria-hidden="true" />
                    Keluar dari Portal
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    const sidebarContent = (onNavigate?: () => void) => {
        const masterDataMenu =
            role === 'superadmin' ? (
                <div>
                    <button
                        type="button"
                        aria-expanded={masterDataOpen}
                        aria-controls="employee-portal-master-data-menu"
                        onClick={() => setMasterDataOpen((current) => !current)}
                        className={cn(
                            'group flex min-h-12 w-full items-center gap-4 rounded-xl px-4 py-3 text-base font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none',
                            masterDataOpen
                                ? 'bg-white/10 text-white'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white',
                        )}
                    >
                        <Database
                            className="size-5 shrink-0 text-emerald-200"
                            aria-hidden="true"
                        />
                        <span className="flex-1 text-left">Master Data</span>
                        <ChevronDown
                            className={cn(
                                'size-5 text-slate-400 transition-transform',
                                masterDataOpen && 'rotate-180',
                            )}
                            aria-hidden="true"
                        />
                    </button>

                    {masterDataOpen ? (
                        <div
                            id="employee-portal-master-data-menu"
                            className="mt-1 ml-2 border-l border-white/15 pl-2"
                        >
                            {MASTER_DATA_SERVICES.map((service) => {
                                const serviceItems = MASTER_DATA_ITEMS.filter(
                                    (item) =>
                                        item.masterDataService === service,
                                );
                                const serviceOpen =
                                    openMasterDataServices.includes(service);
                                const serviceMenuId = `master-data-${service
                                    .toLowerCase()
                                    .replaceAll(' ', '-')}`;

                                return (
                                    <div
                                        key={service}
                                        className="flex flex-col gap-1"
                                    >
                                        <button
                                            type="button"
                                            aria-expanded={serviceOpen}
                                            aria-controls={serviceMenuId}
                                            onClick={() => {
                                                setOpenMasterDataServices(
                                                    (current) =>
                                                        current.includes(
                                                            service,
                                                        )
                                                            ? current.filter(
                                                                  (item) =>
                                                                      item !==
                                                                      service,
                                                              )
                                                            : [
                                                                  ...current,
                                                                  service,
                                                              ],
                                                );
                                            }}
                                            className={cn(
                                                'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none',
                                                serviceOpen
                                                    ? 'text-emerald-100'
                                                    : 'text-slate-300 hover:bg-white/10 hover:text-white',
                                            )}
                                        >
                                            <span className="flex-1">
                                                {service}
                                            </span>
                                            <ChevronDown
                                                className={cn(
                                                    'size-4 text-slate-400 transition-transform',
                                                    serviceOpen && 'rotate-180',
                                                )}
                                                aria-hidden="true"
                                            />
                                        </button>

                                        {serviceOpen ? (
                                            <div
                                                id={serviceMenuId}
                                                className="mb-1 ml-2 flex flex-col gap-1 border-l border-white/10 pl-2"
                                            >
                                                {serviceItems.map((item) => {
                                                    const active =
                                                        pathname ===
                                                            item.href ||
                                                        pathname.startsWith(
                                                            `${item.href}/`,
                                                        );
                                                    const Icon = item.icon;

                                                    return (
                                                        <Link
                                                            key={item.href}
                                                            href={item.href}
                                                            onClick={onNavigate}
                                                            aria-current={
                                                                active
                                                                    ? 'page'
                                                                    : undefined
                                                            }
                                                            className={cn(
                                                                'group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-base font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none',
                                                                active
                                                                    ? 'bg-emerald-500 text-white'
                                                                    : 'text-slate-400 hover:bg-white/10 hover:text-white',
                                                            )}
                                                        >
                                                            <Icon
                                                                className="size-5 shrink-0"
                                                                aria-hidden="true"
                                                            />
                                                            <span className="truncate">
                                                                {item.label}
                                                            </span>
                                                        </Link>
                                                    );
                                                })}
                                            </div>
                                        ) : null}
                                    </div>
                                );
                            })}
                        </div>
                    ) : null}
                </div>
            ) : null;

        return (
            <div className="flex h-full flex-col bg-slate-800 text-white">
                <div className="flex items-center justify-between gap-3 px-5 py-6">
                    <Link
                        href={homeHref}
                        onClick={onNavigate}
                        aria-label="K4PetCare - Employee Portal"
                        className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                    >
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm shadow-emerald-900/30">
                            <PawPrint className="size-6" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-base font-extrabold tracking-tight text-white">
                                K4PETCARE
                            </span>
                            <span className="block truncate text-xs font-medium text-slate-400">
                                Employee Portal
                            </span>
                        </span>
                    </Link>

                    {onNavigate ? (
                        <button
                            type="button"
                            onClick={onNavigate}
                            aria-label="Tutup navigasi"
                            className="flex size-10 shrink-0 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                        >
                            <X className="size-5" aria-hidden="true" />
                        </button>
                    ) : null}
                </div>

                <div className="mx-5 mb-6 rounded-xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                        Peran Aktif
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-base font-semibold text-white">
                        <RoleIcon
                            className="size-5 text-emerald-300"
                            aria-hidden="true"
                        />
                        {roleLabel}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-400">
                        {employee.employeeId} · {employee.name}
                    </p>
                </div>

                <nav
                    aria-label={`Navigasi ${roleLabel}`}
                    className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-4 pb-5"
                >
                    {navItems
                        .filter((item) => item.masterDataService === undefined)
                        .map((item) => {
                            const active = item.href === activeHref;
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.href}
                                    className="flex flex-col gap-1"
                                >
                                    <Link
                                        href={item.href}
                                        onClick={onNavigate}
                                        aria-current={
                                            active ? 'page' : undefined
                                        }
                                        className={cn(
                                            'group flex min-h-12 items-center gap-4 rounded-xl px-4 py-3 text-base font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none',
                                            active
                                                ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-900/20'
                                                : 'text-slate-300 hover:bg-white/10 hover:text-white',
                                        )}
                                    >
                                        <Icon
                                            className={cn(
                                                'size-5 shrink-0',
                                                active
                                                    ? 'text-white'
                                                    : 'text-slate-400 group-hover:text-white',
                                            )}
                                            aria-hidden="true"
                                        />
                                        <span className="truncate">
                                            {item.label}
                                        </span>
                                    </Link>
                                    {item.href ===
                                    '/employee-portal/superadmin/employees'
                                        ? masterDataMenu
                                        : null}
                                </div>
                            );
                        })}
                </nav>

                {showShiftInfo ? (
                    <div className="border-t border-white/10 p-5">
                        <div className="rounded-xl bg-white/5 p-4">
                            <p className="text-xs font-semibold text-slate-400">
                                Jadwal shift
                            </p>
                            <p className="mt-0.5 text-base font-semibold text-white">
                                {shift ? shift.label : 'Menghitung shift...'}
                            </p>
                            <p className="text-xs text-slate-400">
                                {shift ? shift.range : '--'}
                            </p>
                        </div>
                    </div>
                ) : null}
            </div>
        );
    };

    return (
        <div className="min-h-dvh bg-slate-50 text-slate-900">
            <a
                href="#employee-portal-main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-emerald-700 focus:shadow-md"
            >
                Lewati ke konten utama
            </a>

            <aside className="fixed inset-y-0 left-0 z-40 hidden w-[19rem] lg:block">
                {sidebarContent()}
            </aside>

            {mobileNavOpen ? (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                        onClick={() => setMobileNavOpen(false)}
                    />
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Navigasi Employee Portal"
                        className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col shadow-xl"
                    >
                        {sidebarContent(() => setMobileNavOpen(false))}
                    </div>
                </div>
            ) : null}

            <div className="relative z-10 flex min-h-dvh flex-col lg:pl-[19rem]">
                <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur">
                    <div className="flex h-20 w-full items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:px-8">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-lg"
                            aria-label="Buka navigasi"
                            aria-expanded={mobileNavOpen}
                            onClick={() => setMobileNavOpen(true)}
                            className="size-11 shrink-0 rounded-xl text-slate-600 lg:hidden"
                        >
                            <Menu className="size-6" aria-hidden="true" />
                        </Button>

                        <form
                            role="search"
                            onSubmit={handleSearch}
                            className="relative hidden min-w-0 flex-1 md:block md:max-w-sm"
                        >
                            <label
                                htmlFor={SEARCH_INPUT_ID}
                                className="sr-only"
                            >
                                Pencarian cepat global
                            </label>
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <Input
                                id={SEARCH_INPUT_ID}
                                type="search"
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                                placeholder="Cari pasien, transaksi, pegawai..."
                                className="h-12 rounded-lg border-slate-300 bg-white pr-16 pl-10 text-base text-slate-800 caret-emerald-700 transition-colors placeholder:text-slate-400 hover:border-slate-400 focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600/25"
                            />
                            <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-slate-200 bg-white px-2 py-1 font-sans text-xs font-medium text-slate-400">
                                ⌘K
                            </kbd>
                        </form>

                        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
                            {showShiftInfo ? (
                                <div
                                    title={`${clockDate} · ${shift ? shift.label : ''}`}
                                    className="hidden items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 md:flex"
                                >
                                    <Clock
                                        className="size-5 text-emerald-600"
                                        aria-hidden="true"
                                    />
                                    <div className="leading-tight">
                                        <p
                                            className="font-mono text-base font-semibold text-slate-900 tabular-nums"
                                            aria-label="Jam digital shift kerja"
                                        >
                                            {clockTime}
                                        </p>
                                        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                            {shift
                                                ? `${shift.label} · ${shift.range}`
                                                : 'Shift'}
                                        </p>
                                    </div>
                                </div>
                            ) : null}

                            <NotificationDrawer
                                notifications={notifications}
                                onMarkRead={markNotificationRead}
                                onMarkAllRead={markAllRead}
                            />
                            {profileMenu}
                        </div>
                    </div>
                </header>

                <main
                    id="employee-portal-main"
                    className="flex min-h-0 w-full flex-1 flex-col px-3 py-5 sm:px-5 sm:py-6 lg:px-8"
                >
                    <div className="flex-1">{children}</div>
                </main>

                <footer className="mt-auto border-t border-slate-200 bg-white py-4">
                    <div className="flex w-full flex-col gap-3 px-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 lg:px-8">
                        <div className="flex items-center gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                <PawPrint
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <p className="text-sm font-semibold text-slate-800">
                                    K4PetCare
                                </p>
                                <p className="text-xs text-slate-500">
                                    Portal pegawai untuk {roleLabel}
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-col gap-1 text-xs text-slate-500 sm:items-end">
                            <p>{clockDate}</p>
                            <p>© K4PetCare. Hak cipta dilindungi.</p>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}
