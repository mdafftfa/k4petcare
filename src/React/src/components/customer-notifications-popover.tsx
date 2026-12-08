import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import Link from '@/lib/link';
import {
    Bell,
    Check,
    CheckCheck,
    Clock3,
    CreditCard,
    Scissors,
    X,
} from 'lucide-react';
import { useState } from 'react';

type NotificationKind = 'grooming' | 'reservation' | 'payment';

type CustomerNotification = {
    id: NotificationKind;
    title: string;
    message: string;
    time: string;
    href: string;
    readAt?: string;
};

const initialNotifications: CustomerNotification[] = [
    {
        id: 'grooming',
        title: 'Grooming Mimi selesai',
        message: 'Mimi sudah siap dijemput. Lihat ringkasan perawatannya.',
        time: 'Baru saja',
        href: '/client-portal/tracking/completed',
    },
    {
        id: 'reservation',
        title: 'Pengingat reservasi besok',
        message: 'Reservasi grooming Mimi dijadwalkan besok pukul 10:30 WIB.',
        time: '15 menit lalu',
        href: '/client-portal/reservations',
    },
    {
        id: 'payment',
        title: 'Pembayaran diverifikasi',
        message: 'Pembayaran pesanan #ORD-9912 telah dikonfirmasi.',
        time: '1 jam lalu',
        href: '/client-portal/checkout/status',
    },
];

const notificationIcons = {
    grooming: Scissors,
    reservation: Clock3,
    payment: CreditCard,
};

export function CustomerNotificationsPopover() {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState(initialNotifications);
    const unreadCount = notifications.filter(
        (notification) => !notification.readAt,
    ).length;

    function markAllAsRead() {
        const readAt = new Date().toISOString();
        setNotifications((current) =>
            current.map((notification) => ({ ...notification, readAt })),
        );
    }

    return (
        <Sheet onOpenChange={setOpen} open={open}>
            <button
                aria-label={
                    unreadCount
                        ? `Notifikasi, ${unreadCount} belum dibaca`
                        : 'Notifikasi, semua sudah dibaca'
                }
                aria-controls="customer-notifications-sheet"
                aria-expanded={open}
                aria-haspopup="dialog"
                className="relative flex size-11 shrink-0 items-center justify-center rounded-xl border border-emerald-900/10 bg-white text-slate-700 shadow-sm transition-colors hover:border-emerald-300 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                onClick={() => setOpen(true)}
                type="button"
            >
                <Bell className="size-5" aria-hidden="true" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] leading-4 font-extrabold text-white ring-2 ring-white">
                        {unreadCount}
                    </span>
                )}
            </button>

            <SheetContent
                aria-describedby="customer-notifications-description"
                aria-labelledby="customer-notifications-title"
                id="customer-notifications-sheet"
            >
                <header className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-6">
                    <SheetHeader>
                        <SheetTitle id="customer-notifications-title">
                            Notifikasi
                        </SheetTitle>
                        <SheetDescription id="customer-notifications-description">
                            {unreadCount > 0
                                ? `${unreadCount} pemberitahuan belum dibaca`
                                : 'Semua pemberitahuan sudah dibaca'}
                        </SheetDescription>
                    </SheetHeader>
                    <button
                        aria-label="Tutup notifikasi"
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        onClick={() => setOpen(false)}
                        type="button"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto bg-[#F8FAFC] px-5 py-2 sm:px-6">
                    <ul
                        aria-live="polite"
                        className="divide-y divide-slate-200"
                    >
                        {notifications.map((notification) => {
                            const Icon = notificationIcons[notification.id];
                            const unread = !notification.readAt;

                            return (
                                <li key={notification.id}>
                                    <Link
                                        className={`flex gap-3 px-2 py-5 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none focus-visible:ring-inset ${
                                            unread
                                                ? 'bg-emerald-50/45'
                                                : 'bg-transparent'
                                        }`}
                                        href={notification.href}
                                        onClick={() => {
                                            setNotifications((current) =>
                                                current.map((item) =>
                                                    item.id === notification.id
                                                        ? {
                                                              ...item,
                                                              readAt: new Date().toISOString(),
                                                          }
                                                        : item,
                                                ),
                                            );
                                            setOpen(false);
                                        }}
                                    >
                                        <span
                                            className={`relative flex size-10 shrink-0 items-center justify-center rounded-xl ${
                                                unread
                                                    ? 'bg-emerald-100 text-emerald-800'
                                                    : 'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            <Icon
                                                className="size-[18px]"
                                                aria-hidden="true"
                                            />
                                            {unread && (
                                                <span
                                                    aria-label="Belum dibaca"
                                                    className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-[#10B981] ring-2 ring-white"
                                                />
                                            )}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-start justify-between gap-2">
                                                <span className="text-sm leading-5 font-bold text-slate-900">
                                                    {notification.title}
                                                </span>
                                                <span className="shrink-0 pt-0.5 text-[10px] text-slate-400">
                                                    {notification.time}
                                                </span>
                                            </span>
                                            <span className="mt-1 block text-xs leading-5 text-slate-600">
                                                {notification.message}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <footer className="border-t border-slate-200 bg-white px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
                    <button
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-500"
                        disabled={unreadCount === 0}
                        onClick={markAllAsRead}
                        type="button"
                    >
                        {unreadCount === 0 ? (
                            <CheckCheck className="size-4" aria-hidden="true" />
                        ) : (
                            <Check className="size-4" aria-hidden="true" />
                        )}
                        Tandai Semua Dibaca
                    </button>
                </footer>
            </SheetContent>
        </Sheet>
    );
}
