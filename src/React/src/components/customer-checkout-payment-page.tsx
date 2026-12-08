import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import {
    ArrowLeft,
    Building2,
    Check,
    ChevronRight,
    Clock3,
    CreditCard,
    LockKeyhole,
    QrCode,
    ShieldCheck,
    ShoppingBag,
    Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';

const orderItems = [
    {
        id: 'cat-food',
        name: 'Royal Canin Adult Cat 1.5kg',
        description: 'Makanan kucing dewasa',
        quantity: 1,
        price: 185000,
        image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=400&q=80',
        imageAlt: 'Makanan kucing',
    },
    {
        id: 'paw-balm',
        name: 'Paw Balm Pelembap Telapak',
        description: 'Perawatan · 50 g',
        quantity: 1,
        price: 50000,
        image: 'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=400&q=80',
        imageAlt: 'Paw balm untuk perawatan telapak hewan',
    },
];

const paymentMethods = [
    {
        id: 'va-bca',
        type: 'bank',
        label: 'Virtual Account BCA',
        detail: 'Bayar melalui ATM, mobile atau internet banking',
        mark: 'BCA',
    },
    {
        id: 'va-mandiri',
        type: 'bank',
        label: 'Virtual Account Mandiri',
        detail: "Bayar melalui Livin' by Mandiri atau ATM",
        mark: 'Mandiri',
    },
    {
        id: 'va-bni',
        type: 'bank',
        label: 'Virtual Account BNI',
        detail: 'Bayar melalui wondr by BNI atau ATM',
        mark: 'BNI',
    },
    {
        id: 'qris-gopay',
        type: 'wallet',
        label: 'QRIS · GoPay',
        detail: 'Pindai QR menggunakan aplikasi GoPay',
        mark: 'GoPay',
    },
    {
        id: 'qris-shopeepay',
        type: 'wallet',
        label: 'QRIS · ShopeePay',
        detail: 'Pindai QR menggunakan aplikasi ShopeePay',
        mark: 'ShopeePay',
    },
    {
        id: 'qris-ovo',
        type: 'wallet',
        label: 'QRIS · OVO',
        detail: 'Pindai QR menggunakan aplikasi OVO',
        mark: 'OVO',
    },
    {
        id: 'card',
        type: 'card',
        label: 'Kartu Kredit / Debit',
        detail: 'Visa, Mastercard, dan kartu berlogo yang didukung',
        mark: 'VISA',
    },
] as const;

type PaymentMethod = (typeof paymentMethods)[number];
type PaymentGroup = 'bank' | 'wallet' | 'card';

const paymentGroups: {
    id: PaymentGroup;
    title: string;
    icon: typeof Building2;
}[] = [
    { id: 'bank', title: 'Virtual Account', icon: Building2 },
    { id: 'wallet', title: 'QRIS · Dompet digital', icon: QrCode },
    { id: 'card', title: 'Kartu kredit / debit', icon: CreditCard },
];

const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
);
const shippingFee = 15000;
const total = subtotal + shippingFee;

function formatRupiah(price: number) {
    return `Rp ${new Intl.NumberFormat('id-ID').format(price)}`;
}

function formatTime(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

export function CustomerCheckoutPaymentPage() {
    const [selectedMethod, setSelectedMethod] = useState<string>('va-bca');
    const [timeLeft, setTimeLeft] = useState(15 * 60);
    const [paymentNotice, setPaymentNotice] = useState('');

    useEffect(() => {
        const timer = window.setInterval(() => {
            setTimeLeft((current) => Math.max(current - 1, 0));
        }, 1000);

        return () => window.clearInterval(timer);
    }, []);

    const selectedPayment = paymentMethods.find(
        (method) => method.id === selectedMethod,
    );
    const expired = timeLeft === 0;

    return (
        <div className="min-h-svh bg-[#F8FAFC] text-slate-900">
            <CustomerSidebar activeItem="shop" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-7xl">
                    <Link
                        className="mb-5 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 transition-colors hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        href="/client-portal/checkout/address"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali ke alamat & pengiriman
                    </Link>

                    <header className="mb-7">
                        <p className="text-sm font-semibold text-emerald-800">
                            Checkout · Langkah 2 dari 2
                        </p>
                        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Pembayaran
                        </h1>
                        <div
                            aria-label="Progres checkout"
                            className="mt-5 flex max-w-md items-center gap-3"
                        >
                            <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800">
                                <span className="flex size-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                                    <Check
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                Pengiriman
                            </span>
                            <span
                                aria-hidden="true"
                                className="h-px flex-1 bg-emerald-300"
                            />
                            <span
                                aria-current="step"
                                className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800"
                            >
                                <span className="flex size-7 items-center justify-center rounded-full bg-[#10B981] text-white">
                                    2
                                </span>
                                Pembayaran
                            </span>
                        </div>
                    </header>

                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
                        <div className="space-y-5">
                            <Card className="gap-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-0 shadow-sm">
                                <div className="flex flex-col gap-4 bg-slate-900 px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                    <div>
                                        <p className="text-xs font-semibold text-slate-300">
                                            ID Pesanan
                                        </p>
                                        <h2 className="mt-1 text-xl font-extrabold tracking-tight">
                                            #ORD-9912
                                        </h2>
                                    </div>
                                    <div
                                        aria-live="off"
                                        className={`inline-flex w-fit items-center gap-2 rounded-lg border px-3 py-2 ${
                                            expired
                                                ? 'border-rose-300/30 bg-rose-400/10 text-rose-200'
                                                : 'border-amber-300/20 bg-amber-300/10 text-amber-100'
                                        }`}
                                    >
                                        <Clock3
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            <span className="block text-[10px] font-semibold opacity-80">
                                                {expired
                                                    ? 'Batas pembayaran berakhir'
                                                    : 'Selesaikan pembayaran dalam'}
                                            </span>
                                            <span className="font-mono text-sm font-bold tabular-nums">
                                                {formatTime(timeLeft)}
                                            </span>
                                        </span>
                                    </div>
                                </div>
                                <div className="grid gap-3 px-5 py-4 sm:grid-cols-2 sm:px-6">
                                    <div className="flex items-start gap-2.5">
                                        <ShoppingBag
                                            className="mt-0.5 size-4 shrink-0 text-emerald-700"
                                            aria-hidden="true"
                                        />
                                        <div>
                                            <p className="text-xs font-semibold text-slate-500">
                                                Ringkasan tagihan
                                            </p>
                                            <p className="mt-0.5 text-sm font-extrabold text-slate-950">
                                                {formatRupiah(total)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <Wallet
                                            className="mt-0.5 size-4 shrink-0 text-emerald-700"
                                            aria-hidden="true"
                                        />
                                        <div>
                                            <p className="text-xs font-semibold text-slate-500">
                                                Metode terpilih
                                            </p>
                                            <p className="mt-0.5 text-sm font-bold text-slate-900">
                                                {selectedPayment?.label}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            <section aria-labelledby="payment-method-title">
                                <div className="mb-3">
                                    <h2
                                        className="text-lg font-extrabold tracking-tight text-slate-950"
                                        id="payment-method-title"
                                    >
                                        Pilih Metode Pembayaran
                                    </h2>
                                    <p className="mt-0.5 text-sm text-slate-500">
                                        Pilihan pembayaran aman melalui
                                        Midtrans.
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    {paymentGroups.map((group) => {
                                        const Icon = group.icon;
                                        const methods = paymentMethods.filter(
                                            (method) =>
                                                method.type === group.id,
                                        );

                                        return (
                                            <fieldset
                                                className="space-y-2"
                                                key={group.id}
                                            >
                                                <legend className="sr-only">
                                                    {group.title}
                                                </legend>
                                                <div className="flex items-center gap-2 px-1">
                                                    <Icon
                                                        className="size-4 text-slate-500"
                                                        aria-hidden="true"
                                                    />
                                                    <h3 className="text-xs font-bold text-slate-700">
                                                        {group.title}
                                                    </h3>
                                                </div>
                                                {methods.map((method) => {
                                                    const selected =
                                                        selectedMethod ===
                                                        method.id;

                                                    return (
                                                        <PaymentMethodOption
                                                            key={method.id}
                                                            method={method}
                                                            onSelect={() =>
                                                                setSelectedMethod(
                                                                    method.id,
                                                                )
                                                            }
                                                            selected={selected}
                                                        />
                                                    );
                                                })}
                                            </fieldset>
                                        );
                                    })}
                                </div>
                            </section>

                            <section aria-labelledby="snap-widget-title">
                                <Card className="gap-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                                                <LockKeyhole
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <div>
                                                <h2
                                                    className="text-sm font-extrabold text-slate-950"
                                                    id="snap-widget-title"
                                                >
                                                    Pembayaran aman dengan
                                                    Midtrans
                                                </h2>
                                                <p className="mt-0.5 text-xs text-slate-500">
                                                    Widget Snap akan memproses
                                                    metode yang Anda pilih.
                                                </p>
                                            </div>
                                        </div>
                                        <span className="rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-extrabold tracking-tight text-white">
                                            midtrans
                                        </span>
                                    </div>

                                    <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] px-4 py-5">
                                        <div className="mx-auto flex max-w-md items-start gap-3">
                                            <ShieldCheck
                                                className="mt-0.5 size-5 shrink-0 text-emerald-700"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">
                                                    {selectedPayment?.label}
                                                </p>
                                                <p className="mt-1 text-xs leading-5 text-slate-600">
                                                    {selectedPayment?.detail}.
                                                    Pembayaran dilakukan pada
                                                    halaman aman Midtrans
                                                    setelah transaksi siap.
                                                </p>
                                            </div>
                                        </div>
                                        <div
                                            className="mt-4 flex flex-wrap justify-center gap-2"
                                            aria-label="Metode didukung"
                                        >
                                            {(selectedPayment?.type === 'bank'
                                                ? ['BCA', 'Mandiri', 'BNI']
                                                : selectedPayment?.type ===
                                                    'wallet'
                                                  ? [
                                                        'QRIS',
                                                        'GoPay',
                                                        'ShopeePay',
                                                        'OVO',
                                                    ]
                                                  : [
                                                        'VISA',
                                                        'Mastercard',
                                                        'Debit',
                                                    ]
                                            ).map((brand) => (
                                                <span
                                                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-extrabold text-slate-600"
                                                    key={brand}
                                                >
                                                    {brand}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {paymentNotice && (
                                        <p
                                            aria-live="polite"
                                            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-950"
                                            role="alert"
                                        >
                                            {paymentNotice}
                                        </p>
                                    )}

                                    <button
                                        className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-300"
                                        disabled={expired}
                                        onClick={() =>
                                            setPaymentNotice(
                                                expired
                                                    ? 'Batas pembayaran telah berakhir. Silakan buat pesanan baru.'
                                                    : 'Pembayaran Midtrans belum dapat dimulai karena token transaksi Snap belum tersedia dari server. Pesanan belum dibayar.',
                                            )
                                        }
                                        type="button"
                                    >
                                        <LockKeyhole
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Bayar Sekarang via Midtrans
                                    </button>
                                    <p className="mt-2 text-center text-[11px] leading-5 text-slate-500">
                                        Informasi pembayaran Anda dienkripsi dan
                                        diproses oleh Midtrans.
                                    </p>
                                </Card>
                            </section>
                        </div>

                        <aside
                            aria-labelledby="checkout-summary-title"
                            className="lg:sticky lg:top-6"
                        >
                            <Card className="gap-0 rounded-xl border border-slate-200 bg-white p-0 shadow-sm">
                                <div className="border-b border-slate-100 px-5 py-4">
                                    <h2
                                        className="text-base font-extrabold tracking-tight text-slate-950"
                                        id="checkout-summary-title"
                                    >
                                        Ringkasan Checkout
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Pesanan #ORD-9912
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
                                                <p className="mt-0.5 text-[11px] text-slate-500">
                                                    {item.description} ·{' '}
                                                    {item.quantity} item
                                                </p>
                                                <p className="mt-1 text-xs font-extrabold text-slate-800">
                                                    {formatRupiah(
                                                        item.price *
                                                            item.quantity,
                                                    )}
                                                </p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>

                                <div className="space-y-3 border-t border-slate-100 px-5 py-4">
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <span className="text-slate-600">
                                            Subtotal produk
                                        </span>
                                        <span className="font-semibold text-slate-900">
                                            {formatRupiah(subtotal)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <span className="text-slate-600">
                                            Pengiriman · Reguler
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
                                            {formatRupiah(total)}
                                        </span>
                                    </div>
                                </div>
                                <div className="px-5 pb-5">
                                    <Link
                                        className="inline-flex items-center gap-1.5 rounded-lg px-1 py-2 text-xs font-bold text-emerald-800 hover:text-emerald-950 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                        href="/client-portal/checkout/address"
                                    >
                                        Ubah alamat atau pengiriman
                                        <ChevronRight
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </Card>
                        </aside>
                    </div>
                </div>
            </main>
        </div>
    );
}

function PaymentMethodOption({
    method,
    selected,
    onSelect,
}: {
    method: PaymentMethod;
    selected: boolean;
    onSelect: () => void;
}) {
    return (
        <label
            className={`flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 py-3 transition-colors ${
                selected
                    ? 'border-emerald-500 ring-1 ring-emerald-500'
                    : 'border-slate-200 hover:border-slate-300'
            } has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-700 has-[:focus-visible]:ring-offset-2`}
        >
            <input
                checked={selected}
                className="size-4 shrink-0 accent-emerald-600 focus-visible:outline-none"
                name="payment-method"
                onChange={onSelect}
                type="radio"
                value={method.id}
            />
            <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-slate-900">
                    {method.label}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                    {method.detail}
                </span>
            </span>
            <span
                className={`hidden min-w-14 rounded-md px-2 py-1 text-center text-[10px] font-extrabold sm:block ${
                    selected
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                }`}
            >
                {method.mark}
            </span>
        </label>
    );
}
