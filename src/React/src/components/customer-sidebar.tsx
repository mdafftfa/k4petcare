import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    defaultCustomerProfile,
    readCustomerProfile,
    subscribeToCustomerProfile,
    type CustomerProfile,
} from '@/lib/customer-profile';
import Link from '@/lib/link';
import {
    ArrowUpRight,
    CalendarDays,
    ChevronDown,
    ClipboardList,
    House,
    LogOut,
    PawPrint,
    Settings,
    ShoppingBag,
} from 'lucide-react';
import { useEffect, useState } from 'react';

type CustomerSidebarProps = {
    activeItem:
        'overview' | 'reservations' | 'pets' | 'shop' | 'orders' | 'settings';
};

const navItems = [
    {
        label: 'Overview',
        href: '/client-portal/dashboard',
        activeItem: 'overview',
        icon: House,
    },
    {
        label: 'Reservasi',
        href: '/client-portal/reservations',
        activeItem: 'reservations',
        icon: CalendarDays,
    },
    {
        label: 'Hewan Saya',
        href: '/client-portal/pets',
        activeItem: 'pets',
        icon: PawPrint,
    },
    {
        label: 'Toko',
        href: '/client-portal/shop',
        activeItem: 'shop',
        icon: ShoppingBag,
    },
    {
        label: 'Pesanan',
        href: '/client-portal/orders',
        activeItem: 'orders',
        icon: ClipboardList,
    },
] as const;

function ProfileMenu({
    profile,
    initials,
    showDetails,
    className,
}: {
    profile: CustomerProfile;
    initials: string;
    showDetails: boolean;
    className: string;
}) {
    const avatar = (
        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-emerald-100 text-sm font-bold text-emerald-900">
            {profile.avatar ? (
                <img
                    alt=""
                    className="size-full object-cover"
                    src={profile.avatar}
                />
            ) : (
                initials || 'P'
            )}
        </span>
    );

    return (
        <div className={`flex min-w-0 items-center gap-2 ${className}`}>
            {showDetails ? (
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    {avatar}
                    <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-white">
                            {profile.fullName}
                        </span>
                        <span className="block truncate text-xs text-slate-400">
                            {profile.email}
                        </span>
                    </span>
                </div>
            ) : (
                <Popover>
                    <PopoverTrigger
                        aria-label={`Buka menu akun ${profile.fullName}`}
                        className="flex size-12 shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                        type="button"
                    >
                        {avatar}
                    </PopoverTrigger>
                    <AccountMenu profile={profile} />
                </Popover>
            )}

            {showDetails && (
                <Popover>
                    <PopoverTrigger
                        aria-label="Buka menu pengaturan akun dan keluar"
                        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                        type="button"
                    >
                        <ChevronDown className="size-5" aria-hidden="true" />
                    </PopoverTrigger>
                    <AccountMenu profile={profile} />
                </Popover>
            )}
        </div>
    );
}

function AccountMenu({ profile }: { profile: CustomerProfile }) {
    return (
        <PopoverContent
            aria-label="Menu akun"
            className="w-60 overflow-hidden p-1.5"
            backdropClassName="bg-slate-950/25 backdrop-blur-sm"
            side="bottom"
            sideOffset={8}
        >
            <div className="border-b border-slate-100 px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-slate-900">
                    {profile.fullName}
                </p>
                <p className="truncate text-xs text-slate-500">
                    {profile.email}
                </p>
            </div>
            <Link
                className="mt-1 flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                href="/client-portal/settings"
            >
                <Settings
                    className="size-4 text-slate-500"
                    aria-hidden="true"
                />
                Pengaturan Akun
            </Link>
            <Link
                className="flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:outline-none"
                href="/login"
            >
                <LogOut className="size-4" aria-hidden="true" />
                Keluar
            </Link>
        </PopoverContent>
    );
}

export function CustomerSidebar({ activeItem }: CustomerSidebarProps) {
    const [profile, setProfile] = useState<CustomerProfile>(
        defaultCustomerProfile,
    );

    useEffect(() => {
        const updateProfile = () => setProfile(readCustomerProfile());
        updateProfile();
        return subscribeToCustomerProfile(updateProfile);
    }, []);

    const initials = profile.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');

    return (
        <aside className="sticky top-0 z-30 bg-customer-sidebar text-white xl:fixed xl:inset-y-0 xl:left-0 xl:flex xl:h-svh xl:w-64 xl:flex-col">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 xl:px-6 xl:py-7">
                <Link
                    aria-label="K4PETCARE - ke dashboard"
                    className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                    href="/client-portal/dashboard"
                >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-customer-brand text-white">
                        <PawPrint className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                        <span className="block text-base font-extrabold tracking-tight">
                            K4PETCARE
                        </span>
                        <span className="block text-xs text-slate-400">
                            Client Portal
                        </span>
                    </span>
                </Link>
                <div className="flex shrink-0 items-center gap-1 md:hidden">
                    <a
                        className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-white/4 px-3 text-xs font-bold text-white transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-customer-sidebar focus-visible:outline-none"
                        href="https://wa.me/6281553935555"
                        rel="noopener noreferrer"
                        target="_blank"
                    >
                        Hubungi klinik
                    </a>
                    <ProfileMenu
                        className=""
                        initials={initials}
                        profile={profile}
                        showDetails={false}
                    />
                </div>
                <div className="hidden min-w-0 items-center gap-2 md:flex xl:hidden">
                    <ProfileMenu
                        className="max-w-64 rounded-xl border border-white/10 bg-white/5 p-2"
                        initials={initials}
                        profile={profile}
                        showDetails
                    />
                </div>
            </div>

            <nav
                aria-label="Navigasi dashboard"
                className="flex gap-2 overflow-x-auto overscroll-x-contain scroll-smooth px-4 pb-3 xl:flex-col xl:gap-1 xl:overflow-visible xl:px-4 xl:py-5"
            >
                {navItems.map((item) => {
                    const active = item.activeItem === activeItem;
                    const Icon = item.icon;

                    return (
                        <Link
                            aria-current={active ? 'page' : undefined}
                            className={`flex min-h-10 shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none xl:gap-3 xl:px-3 xl:py-2.5 ${
                                active
                                    ? 'bg-customer-brand text-white'
                                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                            href={item.href}
                            key={item.label}
                        >
                            <Icon className="size-4" aria-hidden="true" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="hidden xl:mt-auto xl:block xl:p-4">
                <div className="rounded-2xl border border-white/10 bg-white/4 p-4">
                    <p className="text-sm font-semibold text-white">
                        Butuh bantuan?
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                        Tim kami siap membantu kebutuhan anabul Anda.
                    </p>
                    <a
                        className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-300 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                        href="https://wa.me/6281553935555"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Hubungi klinik{' '}
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                </div>
                <div className="mt-4 min-w-0 rounded-xl border border-white/10 bg-white/5 p-2">
                    <ProfileMenu
                        className="min-w-0"
                        initials={initials}
                        profile={profile}
                        showDetails
                    />
                </div>
            </div>
        </aside>
    );
}
