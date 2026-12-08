import { useEffect } from 'react';

import { usePathname } from '@/lib/navigation';

const CLIENT_TITLE = 'K4PETCARE | Clinic Operations & Pet Portal';
const DEFAULT_ADMIN_TITLE = 'K4 Petcare | Portal Pegawai';

/**
 * Titles that the Next.js app declared through nested `layout.tsx` metadata.
 * More specific entries must come before broader ones.
 */
const TITLE_PREFIXES: Array<[string, string]> = [
    [
        '/employee-portal/cashier/payments',
        'Verifikasi Pembayaran Midtrans - K4PetCare Employee Portal',
    ],
    ['/employee-portal/cashier/pos', 'Cashier POS - K4PetCare Employee Portal'],
    [
        '/employee-portal/cashier/reports',
        'Laporan Keuangan - K4PetCare Employee Portal',
    ],
    [
        '/employee-portal/cashier/transactions',
        'Riwayat Transaksi - K4PetCare Employee Portal',
    ],
    [
        '/employee-portal/groomer/status',
        'Live Status Grooming - K4PetCare Employee Portal',
    ],
    [
        '/employee-portal/groomer',
        'Papan Kanban Grooming - K4PetCare Employee Portal',
    ],
    [
        '/employee-portal/superadmin/employees',
        'Kelola Data Pegawai - K4PetCare Employee Portal',
    ],
    [
        '/employee-portal/superadmin/inventory',
        'Inventaris Produk Petshop - K4PetCare Employee Portal',
    ],
    [
        '/employee-portal/superadmin/quota',
        'Pengaturan Kuota Harian - K4PetCare Employee Portal',
    ],
    [
        '/employee-portal/superadmin/shifts',
        'Jadwal Shift Pegawai - K4PetCare Employee Portal',
    ],
];

function resolveTitle(pathname: string) {
    if (pathname === '/employee-portal/superadmin') {
        return 'Super Admin Dashboard - K4PetCare Employee Portal';
    }

    for (const [prefix, title] of TITLE_PREFIXES) {
        if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
            return title;
        }
    }

    return DEFAULT_ADMIN_TITLE;
}

/**
 * Applies the employee portal color theme (scoped via a class on <html>) and
 * restores the customer-facing title/theme when the page unmounts.
 */
export function useEmployeePortalChrome() {
    const pathname = usePathname();

    useEffect(() => {
        const root = document.documentElement;

        root.classList.add('employee-portal-theme');
        document.title = resolveTitle(pathname);

        return () => {
            root.classList.remove('employee-portal-theme');
            document.title = CLIENT_TITLE;
        };
    }, [pathname]);
}
