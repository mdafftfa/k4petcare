import Link from '@/lib/link';
import {
    AlertTriangle,
    Bell,
    Check,
    CheckCheck,
    CreditCard,
    Package,
    PawPrint,
    Stethoscope,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/admin-ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/admin-ui/dialog';
import { cn } from '@/lib/utils';

export type SystemNotificationType =
    'booking' | 'emergency' | 'low_stock' | 'payment';

export type SystemNotification = {
    id: string;
    type: SystemNotificationType;
    title: string;
    description: string;
    time: string;
    read: boolean;
};

type NotificationDrawerProps = {
    notifications: SystemNotification[];
    onMarkRead: (notificationId: string) => void;
    onMarkAllRead: () => void;
};

const NOTIFICATION_META: Record<
    SystemNotificationType,
    { icon: LucideIcon; label: string; iconClass: string; dotClass: string }
> = {
    booking: {
        icon: PawPrint,
        label: 'Booking online baru',
        iconClass: 'bg-sky-50 text-sky-700',
        dotClass: 'bg-sky-500',
    },
    emergency: {
        icon: Stethoscope,
        label: 'Pasien darurat',
        iconClass: 'bg-red-50 text-red-700',
        dotClass: 'bg-red-500',
    },
    low_stock: {
        icon: Package,
        label: 'Stok menipis',
        iconClass: 'bg-amber-50 text-amber-700',
        dotClass: 'bg-amber-500',
    },
    payment: {
        icon: CreditCard,
        label: 'Pembayaran Midtrans',
        iconClass: 'bg-emerald-50 text-emerald-700',
        dotClass: 'bg-emerald-500',
    },
};

const NOTIFICATION_LINKS: Record<SystemNotificationType, string> = {
    booking: '/employee-portal/superadmin',
    emergency: '/employee-portal/doctor/queue',
    low_stock: '/employee-portal/superadmin/inventory',
    payment: '/employee-portal/cashier/payments',
};

export function NotificationDrawer({
    notifications,
    onMarkRead,
    onMarkAllRead,
}: NotificationDrawerProps) {
    const [open, setOpen] = useState(false);
    const unreadCount = notifications.filter(
        (notification) => !notification.read,
    ).length;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Button
                type="button"
                variant="outline"
                size="icon-lg"
                aria-label={`Notifikasi, ${unreadCount} belum dibaca`}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen(true)}
                className="relative size-11 rounded-xl border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 aria-expanded:bg-slate-50"
            >
                <Bell className="size-5" aria-hidden="true" />
                {unreadCount > 0 ? (
                    <>
                        <span className="absolute -top-1 -right-1 flex min-w-4 items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-[9px] leading-[14px] font-bold text-white">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                        <span className="sr-only">Ada notifikasi baru</span>
                    </>
                ) : null}
            </Button>

            <DialogContent
                showCloseButton={false}
                aria-label="Pusat notifikasi sistem"
                className="fixed inset-y-0 top-0 right-0 left-auto grid h-dvh w-[min(100vw,420px)] max-w-none translate-x-0 translate-y-0 grid-rows-[auto_1fr_auto] gap-0 overflow-hidden rounded-none border-l border-slate-200 p-0 sm:max-w-none"
                overlayClassName="bg-slate-950/35"
            >
                <DialogHeader className="border-b border-slate-100 px-5 py-5">
                    <div className="flex items-start justify-between gap-4 pr-8">
                        <div>
                            <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.12em] text-emerald-700 uppercase">
                                <span className="relative flex size-2">
                                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                                    <span className="relative size-2 rounded-full bg-emerald-500" />
                                </span>
                                Sistem aktif
                            </p>
                            <DialogTitle className="text-lg font-extrabold text-slate-900">
                                Notifikasi
                            </DialogTitle>
                            <p className="mt-1 text-xs text-slate-500">
                                {unreadCount > 0
                                    ? `${unreadCount} notifikasi belum dibaca`
                                    : 'Semua notifikasi sudah dibaca'}
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Tutup notifikasi"
                            onClick={() => setOpen(false)}
                            className="absolute top-4 right-4 text-slate-500"
                        >
                            <X className="size-4" aria-hidden="true" />
                        </Button>
                    </div>
                </DialogHeader>

                <div className="overflow-y-auto overscroll-contain">
                    <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-2">
                        <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                            Aktivitas terbaru
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                            <Bell className="size-3" aria-hidden="true" />
                            Real-time
                        </span>
                    </div>

                    {notifications.length > 0 ? (
                        <ul className="space-y-2 px-4 pb-5">
                            {notifications.map((notification) => {
                                const meta =
                                    NOTIFICATION_META[notification.type];
                                const Icon =
                                    notification.type === 'low_stock'
                                        ? AlertTriangle
                                        : meta.icon;
                                return (
                                    <li key={notification.id}>
                                        <Link
                                            href={
                                                NOTIFICATION_LINKS[
                                                    notification.type
                                                ]
                                            }
                                            onClick={() => {
                                                if (!notification.read)
                                                    onMarkRead(notification.id);
                                                setOpen(false);
                                            }}
                                            className={cn(
                                                'group flex gap-3 rounded-xl border p-3 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                                                notification.read
                                                    ? 'border-slate-100 bg-white hover:bg-slate-50'
                                                    : 'border-slate-200 bg-slate-50/80 hover:border-slate-300 hover:bg-slate-50',
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl',
                                                    meta.iconClass,
                                                )}
                                            >
                                                <Icon
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex items-start gap-2">
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block text-[10px] font-semibold text-slate-400">
                                                            {meta.label}
                                                        </span>
                                                        <span className="mt-0.5 block text-sm leading-snug font-bold text-slate-900">
                                                            {notification.title}
                                                        </span>
                                                    </span>
                                                    {!notification.read ? (
                                                        <span
                                                            className={cn(
                                                                'mt-1.5 size-2 shrink-0 rounded-full',
                                                                meta.dotClass,
                                                            )}
                                                            aria-label="Belum dibaca"
                                                        />
                                                    ) : null}
                                                </span>
                                                <span className="mt-1.5 block text-xs leading-relaxed text-slate-600">
                                                    {notification.description}
                                                </span>
                                                <span className="mt-2 flex items-center justify-between gap-2">
                                                    <span className="text-[10px] font-medium text-slate-400">
                                                        {notification.time}
                                                    </span>
                                                    <span className="text-[10px] font-semibold text-emerald-700 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                                                        Buka detail
                                                    </span>
                                                </span>
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="mx-4 my-8 flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-10 text-center">
                            <span className="flex size-11 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm ring-1 ring-slate-200">
                                <Check className="size-5" aria-hidden="true" />
                            </span>
                            <p className="mt-3 text-sm font-semibold text-slate-800">
                                Belum ada notifikasi
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Peringatan sistem akan muncul di sini.
                            </p>
                        </div>
                    )}
                </div>

                <div className="border-t border-slate-100 bg-white p-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onMarkAllRead}
                        disabled={unreadCount === 0}
                        className="w-full justify-center gap-2 text-xs font-semibold"
                    >
                        <CheckCheck className="size-4" aria-hidden="true" />
                        Tandai semua dibaca
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
