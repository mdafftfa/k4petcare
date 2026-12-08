import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import {
    ArrowLeft,
    ArrowUpRight,
    Check,
    CheckCircle2,
    Clock3,
    Copy,
    CreditCard,
    QrCode,
    RefreshCw,
    ShieldCheck,
    TriangleAlert,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';

export type MidtransPaymentStatus = 'pending' | 'success';
export type MidtransPaymentChannel = 'virtual-account' | 'qris' | 'card';

export type MidtransPaymentDetails = {
    channel: MidtransPaymentChannel;
    providerName: string;
    virtualAccountNumber?: string;
    qrisImageUrl?: string;
    paymentUrl?: string;
    expiresAt?: string;
};

type CustomerPaymentStatusPageProps = {
    status?: MidtransPaymentStatus;
    paymentDetails?: MidtransPaymentDetails;
};

const orderItems = [
    {
        id: 'cat-food',
        name: 'Royal Canin Adult Cat 1.5kg',
        detail: 'Makanan kucing dewasa · 1 item',
        price: 185000,
        image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=400&q=80',
        imageAlt: 'Makanan kucing',
    },
    {
        id: 'paw-balm',
        name: 'Paw Balm Pelembap Telapak',
        detail: 'Perawatan · 1 item',
        price: 50000,
        image: 'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=400&q=80',
        imageAlt: 'Paw balm untuk perawatan telapak hewan',
    },
];

const itemSubtotal = orderItems.reduce((total, item) => total + item.price, 0);
const shippingFee = 15000;
const orderTotal = itemSubtotal + shippingFee;

function formatRupiah(price: number) {
    return `Rp ${new Intl.NumberFormat('id-ID').format(price)}`;
}

export function CustomerPaymentStatusPage({
    status = 'pending',
    paymentDetails,
}: CustomerPaymentStatusPageProps) {
    const [copyMessage, setCopyMessage] = useState('');
    const succeeded = status === 'success';
    const isVirtualAccount = paymentDetails?.channel === 'virtual-account';
    const isQris = paymentDetails?.channel === 'qris';

    async function copyVirtualAccount() {
        const accountNumber = paymentDetails?.virtualAccountNumber;

        if (!accountNumber) {
            setCopyMessage(
                'Nomor Virtual Account belum diterima dari Midtrans.',
            );
            return;
        }

        try {
            await navigator.clipboard.writeText(accountNumber);
            setCopyMessage('Nomor Virtual Account berhasil disalin.');
        } catch {
            setCopyMessage(
                'Nomor tidak dapat disalin. Silakan salin secara manual.',
            );
        }
    }

    return (
        <div className="min-h-svh bg-[#F8FAFC] text-slate-900">
            <CustomerSidebar activeItem="shop" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-6xl">
                    <Link
                        className="mb-5 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 transition-colors hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        href="/client-portal/checkout/payment"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali ke pembayaran
                    </Link>

                    <header className="mb-6">
                        <p className="text-sm font-semibold text-emerald-800">
                            Pesanan #ORD-9912
                        </p>
                        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Status Pembayaran
                        </h1>
                    </header>

                    {succeeded ? (
                        <section
                            aria-labelledby="payment-success-title"
                            className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50"
                        >
                            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-7">
                                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#10B981] text-white">
                                    <CheckCircle2
                                        className="size-8"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-emerald-800">
                                        Status transaksi Midtrans: Berhasil
                                    </p>
                                    <h2
                                        className="mt-1 text-xl font-extrabold tracking-tight text-emerald-950 sm:text-2xl"
                                        id="payment-success-title"
                                    >
                                        Pembayaran Berhasil Diverifikasi
                                        Otomatis!
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-emerald-900/80">
                                        Pembayaran pesanan Anda telah diterima
                                        dan diverifikasi oleh Midtrans.
                                    </p>
                                </div>
                                <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                                    <Check
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    Lunas
                                </span>
                            </div>
                            <div className="px-5 pb-5 sm:px-7 sm:pb-7">
                                <Link
                                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    href="/client-portal/orders"
                                >
                                    Lihat Detail Pesanan Saya
                                    <ArrowUpRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        </section>
                    ) : (
                        <section
                            aria-labelledby="payment-pending-title"
                            className="mb-6 rounded-2xl border border-amber-200 bg-amber-50"
                        >
                            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-7">
                                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                                    <Clock3
                                        className="size-7"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-amber-900">
                                        Status transaksi Midtrans
                                    </p>
                                    <h2
                                        className="mt-1 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                        id="payment-pending-title"
                                    >
                                        Menunggu Pembayaran
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-slate-700">
                                        Selesaikan pembayaran menggunakan kanal
                                        yang dipilih. Status akan diperbarui
                                        setelah Midtrans mengonfirmasi
                                        transaksi.
                                    </p>
                                </div>
                                <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-amber-900 ring-1 ring-amber-200">
                                    <span
                                        className="size-2 rounded-full bg-amber-500"
                                        aria-hidden="true"
                                    />
                                    Pending
                                </span>
                            </div>
                        </section>
                    )}

                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
                        <div className="space-y-5">
                            {!succeeded && (
                                <Card className="gap-0 rounded-xl border border-slate-200 bg-white p-0 shadow-sm">
                                    <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                                                {isQris ? (
                                                    <QrCode
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                ) : isVirtualAccount ? (
                                                    <Wallet
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <CreditCard
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </span>
                                            <div>
                                                <h2 className="text-base font-extrabold text-slate-950">
                                                    Instruksi Pembayaran
                                                </h2>
                                                <p className="mt-0.5 text-xs text-slate-500">
                                                    {paymentDetails?.providerName
                                                        ? `Pembayaran via ${paymentDetails.providerName}`
                                                        : 'Pembayaran melalui Midtrans'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-5 sm:p-6">
                                        {isVirtualAccount && (
                                            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                                                <p className="text-xs font-semibold text-slate-500">
                                                    Nomor Virtual Account
                                                </p>
                                                {paymentDetails.virtualAccountNumber ? (
                                                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                                                        <p className="font-mono text-xl font-extrabold tracking-wider text-slate-950">
                                                            {
                                                                paymentDetails.virtualAccountNumber
                                                            }
                                                        </p>
                                                        <button
                                                            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                                            onClick={
                                                                copyVirtualAccount
                                                            }
                                                            type="button"
                                                        >
                                                            <Copy
                                                                className="size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                            Salin Nomor VA
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="mt-2 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-white px-3 py-3">
                                                        <TriangleAlert
                                                            className="mt-0.5 size-4 shrink-0 text-amber-700"
                                                            aria-hidden="true"
                                                        />
                                                        <p className="text-xs leading-5 text-slate-700">
                                                            Nomor VA belum
                                                            diterima dari
                                                            Midtrans. Jangan
                                                            transfer ke nomor
                                                            yang tidak tercantum
                                                            di sini. Buka
                                                            kembali pembayaran
                                                            untuk meminta
                                                            instruksi transaksi.
                                                        </p>
                                                    </div>
                                                )}
                                                {copyMessage && (
                                                    <p
                                                        aria-live="polite"
                                                        className="mt-2 text-xs text-emerald-800"
                                                        role="status"
                                                    >
                                                        {copyMessage}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {isQris && (
                                            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-center">
                                                {paymentDetails.qrisImageUrl ? (
                                                    <img
                                                        alt="Kode QRIS pembayaran Midtrans"
                                                        className="mx-auto size-52 rounded-lg border border-slate-200 bg-white object-contain p-2"
                                                        src={
                                                            paymentDetails.qrisImageUrl
                                                        }
                                                    />
                                                ) : (
                                                    <div className="mx-auto flex size-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-5 text-center">
                                                        <QrCode
                                                            className="size-12 text-slate-300"
                                                            aria-hidden="true"
                                                        />
                                                        <p className="mt-3 text-xs leading-5 font-semibold text-slate-600">
                                                            Kode QRIS akan
                                                            tampil setelah
                                                            Midtrans menerbitkan
                                                            instruksi
                                                            pembayaran.
                                                        </p>
                                                    </div>
                                                )}
                                                <p className="mt-3 text-xs text-slate-500">
                                                    Pindai dengan aplikasi
                                                    pembayaran pilihan Anda.
                                                </p>
                                            </div>
                                        )}

                                        {!isVirtualAccount && !isQris && (
                                            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                                                <CreditCard
                                                    className="mt-0.5 size-5 shrink-0 text-slate-600"
                                                    aria-hidden="true"
                                                />
                                                <p className="text-sm leading-6 text-slate-700">
                                                    Buka kembali halaman
                                                    pembayaran Midtrans untuk
                                                    melanjutkan atau memeriksa
                                                    instruksi kartu yang
                                                    diterbitkan untuk pesanan
                                                    ini.
                                                </p>
                                            </div>
                                        )}

                                        <ol className="mt-5 space-y-3">
                                            {(isQris
                                                ? [
                                                      'Buka aplikasi GoPay, ShopeePay, OVO, atau aplikasi lain yang mendukung QRIS.',
                                                      'Pilih menu Pindai / Scan, lalu arahkan kamera ke kode QRIS.',
                                                      'Periksa nama merchant dan nominal tagihan sebelum menyetujui pembayaran.',
                                                  ]
                                                : [
                                                      'Buka aplikasi atau ATM bank sesuai Virtual Account yang dipilih.',
                                                      'Pilih menu Virtual Account / pembayaran, lalu masukkan nomor VA dari Midtrans.',
                                                      'Pastikan nominal dan nama merchant sesuai sebelum mengonfirmasi pembayaran.',
                                                  ]
                                            ).map((instruction, index) => (
                                                <li
                                                    className="flex gap-3 text-xs leading-5 text-slate-600"
                                                    key={instruction}
                                                >
                                                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-700">
                                                        {index + 1}
                                                    </span>
                                                    {instruction}
                                                </li>
                                            ))}
                                        </ol>

                                        <p className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
                                            <ShieldCheck
                                                className="mt-0.5 size-4 shrink-0 text-emerald-700"
                                                aria-hidden="true"
                                            />
                                            Pembayaran diverifikasi otomatis
                                            oleh Midtrans. Simpan bukti
                                            pembayaran sampai status pesanan
                                            diperbarui.
                                        </p>
                                    </div>
                                </Card>
                            )}

                            {succeeded && (
                                <Card className="gap-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                    <h2 className="text-base font-extrabold text-slate-950">
                                        Rincian Pembayaran
                                    </h2>
                                    <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <dt className="text-xs font-medium text-slate-500">
                                                ID Pesanan
                                            </dt>
                                            <dd className="mt-1 text-sm font-bold text-slate-900">
                                                #ORD-9912
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs font-medium text-slate-500">
                                                Status
                                            </dt>
                                            <dd className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800">
                                                <CheckCircle2
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                                Berhasil
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs font-medium text-slate-500">
                                                Diproses oleh
                                            </dt>
                                            <dd className="mt-1 text-sm font-bold text-slate-900">
                                                Midtrans
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs font-medium text-slate-500">
                                                Total dibayar
                                            </dt>
                                            <dd className="mt-1 text-sm font-bold text-slate-900">
                                                {formatRupiah(orderTotal)}
                                            </dd>
                                        </div>
                                    </dl>
                                </Card>
                            )}
                        </div>

                        <aside
                            aria-labelledby="payment-order-summary-title"
                            className="lg:sticky lg:top-6"
                        >
                            <Card className="gap-0 rounded-xl border border-slate-200 bg-white p-0 shadow-sm">
                                <div className="border-b border-slate-100 px-5 py-4">
                                    <h2
                                        className="text-base font-extrabold text-slate-950"
                                        id="payment-order-summary-title"
                                    >
                                        Ringkasan Pesanan
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        #ORD-9912
                                    </p>
                                </div>
                                <ul className="divide-y divide-slate-100 px-5">
                                    {orderItems.map((item) => (
                                        <li
                                            className="flex gap-3 py-4"
                                            key={item.id}
                                        >
                                            <img
                                                alt={item.imageAlt}
                                                className="size-14 shrink-0 rounded-lg border border-slate-100 object-cover"
                                                loading="lazy"
                                                src={item.image}
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="line-clamp-2 text-xs leading-5 font-bold text-slate-900">
                                                    {item.name}
                                                </p>
                                                <p className="mt-1 text-xs font-semibold text-slate-700">
                                                    {formatRupiah(item.price)}
                                                </p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                                <div className="space-y-3 border-t border-slate-100 px-5 py-4">
                                    <div className="flex items-center justify-between gap-3 text-xs">
                                        <span className="text-slate-600">
                                            Subtotal produk
                                        </span>
                                        <span className="font-semibold text-slate-900">
                                            {formatRupiah(itemSubtotal)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 text-xs">
                                        <span className="text-slate-600">
                                            Pengiriman
                                        </span>
                                        <span className="font-semibold text-slate-900">
                                            {formatRupiah(shippingFee)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 border-t border-dashed border-slate-200 pt-3">
                                        <span className="text-sm font-bold text-slate-800">
                                            Total Tagihan
                                        </span>
                                        <span className="text-lg font-extrabold tracking-tight text-slate-950">
                                            {formatRupiah(orderTotal)}
                                        </span>
                                    </div>
                                </div>
                                {!succeeded && (
                                    <div className="px-5 pb-5">
                                        <Link
                                            className="inline-flex items-center gap-1.5 rounded-lg px-1 py-2 text-xs font-bold text-emerald-800 hover:text-emerald-950 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                            href="/client-portal/checkout/payment"
                                        >
                                            <RefreshCw
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            Kembali ke pembayaran
                                        </Link>
                                    </div>
                                )}
                            </Card>
                        </aside>
                    </div>
                </div>
            </main>
        </div>
    );
}
