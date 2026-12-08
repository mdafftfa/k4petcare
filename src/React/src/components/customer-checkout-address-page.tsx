import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import {
    ArrowLeft,
    Check,
    ChevronRight,
    MapPin,
    PackageCheck,
    Plus,
    Store,
    Truck,
} from 'lucide-react';
import { useState } from 'react';

const cartItems = [
    {
        id: 'cat-food',
        name: 'Royal Canin Adult Cat 1.5kg',
        detail: 'Makanan kucing dewasa',
        price: 185000,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=400&q=80',
        imageAlt: 'Makanan kucing',
    },
    {
        id: 'paw-balm',
        name: 'Paw Balm Pelembap Telapak',
        detail: 'Perawatan · 50 g',
        price: 50000,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=400&q=80',
        imageAlt: 'Paw balm untuk perawatan telapak hewan',
    },
];

const addresses = [
    {
        id: 'home',
        label: 'Rumah',
        recipient: 'Alya Pratama',
        phone: '0812-3456-7890',
        address: 'Jl. Kemang Raya No. 18, Bangka, Mampang Prapatan',
        city: 'Jakarta Selatan, DKI Jakarta 12730',
    },
    {
        id: 'office',
        label: 'Kantor',
        recipient: 'Alya Pratama',
        phone: '0812-3456-7890',
        address: 'Jl. Jenderal Sudirman Kav. 52–53, Senayan',
        city: 'Jakarta Selatan, DKI Jakarta 12190',
    },
];

type ShippingAddress = (typeof addresses)[number];

const deliveryOptions = [
    {
        id: 'regular',
        name: 'Reguler',
        estimate: '2–3 hari kerja',
        fee: 15000,
    },
    {
        id: 'express',
        name: 'Express',
        estimate: '1 hari kerja',
        fee: 28000,
    },
    {
        id: 'pickup',
        name: 'Ambil di klinik',
        estimate: 'Siap dalam 2 jam',
        fee: 0,
    },
];

function formatRupiah(price: number) {
    return `Rp ${new Intl.NumberFormat('id-ID').format(price)}`;
}

export function CustomerCheckoutAddressPage() {
    const [savedAddresses, setSavedAddresses] =
        useState<ShippingAddress[]>(addresses);
    const [selectedAddress, setSelectedAddress] = useState('home');
    const [selectedDelivery, setSelectedDelivery] = useState('regular');
    const [addingAddress, setAddingAddress] = useState(false);
    const [newAddress, setNewAddress] = useState({
        recipient: '',
        phone: '',
        address: '',
        city: '',
    });

    const subtotal = cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
    );
    const deliveryFee =
        deliveryOptions.find((option) => option.id === selectedDelivery)?.fee ??
        0;
    const total = subtotal + deliveryFee;

    return (
        <div className="min-h-svh bg-[#F8FAFC] text-slate-900">
            <CustomerSidebar activeItem="shop" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-7xl">
                    <Link
                        className="mb-5 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 transition-colors hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        href="/client-portal/shop"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali ke toko
                    </Link>

                    <header className="mb-7">
                        <p className="text-sm font-semibold text-emerald-800">
                            Checkout · Langkah 1 dari 2
                        </p>
                        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Alamat & Pengiriman
                        </h1>
                        <div
                            aria-label="Progres checkout"
                            className="mt-5 flex max-w-md items-center gap-3"
                        >
                            <span
                                aria-current="step"
                                className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800"
                            >
                                <span className="flex size-7 items-center justify-center rounded-full bg-[#10B981] text-white">
                                    1
                                </span>
                                Pengiriman
                            </span>
                            <span
                                aria-hidden="true"
                                className="h-px flex-1 bg-slate-200"
                            />
                            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400">
                                <span className="flex size-7 items-center justify-center rounded-full border border-slate-300 bg-white">
                                    2
                                </span>
                                Pembayaran
                            </span>
                        </div>
                    </header>

                    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
                        <div className="space-y-5">
                            <section aria-labelledby="shipping-address-title">
                                <div className="mb-3 flex items-end justify-between gap-3">
                                    <div>
                                        <h2
                                            className="text-lg font-extrabold tracking-tight text-slate-950"
                                            id="shipping-address-title"
                                        >
                                            Alamat Pengiriman
                                        </h2>
                                        <p className="mt-0.5 text-sm text-slate-500">
                                            Pilih alamat tujuan pesanan Anda.
                                        </p>
                                    </div>
                                    <button
                                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                        onClick={() =>
                                            setAddingAddress(
                                                (current) => !current,
                                            )
                                        }
                                        type="button"
                                    >
                                        <Plus
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        {addingAddress
                                            ? 'Tutup form'
                                            : 'Tambah alamat'}
                                    </button>
                                </div>

                                <fieldset className="space-y-3">
                                    <legend className="sr-only">
                                        Pilih alamat pengiriman
                                    </legend>
                                    {savedAddresses.map((address) => {
                                        const selected =
                                            selectedAddress === address.id;

                                        return (
                                            <label
                                                className={`block cursor-pointer rounded-xl border bg-white p-4 shadow-sm transition-colors sm:p-5 ${
                                                    selected
                                                        ? 'border-emerald-500 ring-1 ring-emerald-500'
                                                        : 'border-slate-200 hover:border-slate-300'
                                                } has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-700 has-[:focus-visible]:ring-offset-2`}
                                                key={address.id}
                                            >
                                                <input
                                                    checked={selected}
                                                    className="peer sr-only"
                                                    name="shipping-address"
                                                    onChange={() =>
                                                        setSelectedAddress(
                                                            address.id,
                                                        )
                                                    }
                                                    type="radio"
                                                    value={address.id}
                                                />
                                                <div className="flex items-start gap-3.5">
                                                    <span
                                                        className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl ${
                                                            selected
                                                                ? 'bg-emerald-50 text-emerald-800'
                                                                : 'bg-slate-100 text-slate-500'
                                                        }`}
                                                    >
                                                        <MapPin
                                                            className="size-5"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <span className="min-w-0 flex-1">
                                                        <span className="flex flex-wrap items-center gap-2">
                                                            <span className="text-sm font-extrabold text-slate-950">
                                                                {address.label}
                                                            </span>
                                                            {address.id ===
                                                                'home' && (
                                                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                                                    Utama
                                                                </span>
                                                            )}
                                                        </span>
                                                        <span className="mt-1.5 block text-sm font-semibold text-slate-800">
                                                            {address.recipient}
                                                            <span className="px-1.5 text-slate-300">
                                                                |
                                                            </span>
                                                            {address.phone}
                                                        </span>
                                                        <span className="mt-1 block text-xs leading-5 text-slate-600">
                                                            {address.address}
                                                            <br />
                                                            {address.city}
                                                        </span>
                                                    </span>
                                                    <span
                                                        aria-hidden="true"
                                                        className={`mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border ${
                                                            selected
                                                                ? 'border-[#10B981] bg-[#10B981] text-white'
                                                                : 'border-slate-300 bg-white'
                                                        }`}
                                                    >
                                                        {selected && (
                                                            <Check className="size-3.5" />
                                                        )}
                                                    </span>
                                                </div>
                                            </label>
                                        );
                                    })}
                                </fieldset>

                                {addingAddress && (
                                    <Card className="mt-3 gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                                        <form
                                            className="space-y-4"
                                            onSubmit={(event) => {
                                                event.preventDefault();
                                                const address: ShippingAddress =
                                                    {
                                                        id: `address-${Date.now()}`,
                                                        label: 'Alamat baru',
                                                        ...newAddress,
                                                    };
                                                setSavedAddresses((current) => [
                                                    ...current,
                                                    address,
                                                ]);
                                                setSelectedAddress(address.id);
                                                setNewAddress({
                                                    recipient: '',
                                                    phone: '',
                                                    address: '',
                                                    city: '',
                                                });
                                                setAddingAddress(false);
                                            }}
                                        >
                                            <h3 className="text-sm font-extrabold text-slate-900">
                                                Alamat baru
                                            </h3>
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <label className="text-xs font-semibold text-slate-700">
                                                    Nama penerima
                                                    <input
                                                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                                        onChange={(event) =>
                                                            setNewAddress(
                                                                (current) => ({
                                                                    ...current,
                                                                    recipient:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                }),
                                                            )
                                                        }
                                                        placeholder="Nama lengkap"
                                                        required
                                                        value={
                                                            newAddress.recipient
                                                        }
                                                    />
                                                </label>
                                                <label className="text-xs font-semibold text-slate-700">
                                                    Nomor telepon
                                                    <input
                                                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                                        inputMode="tel"
                                                        onChange={(event) =>
                                                            setNewAddress(
                                                                (current) => ({
                                                                    ...current,
                                                                    phone: event
                                                                        .target
                                                                        .value,
                                                                }),
                                                            )
                                                        }
                                                        placeholder="08xxxxxxxxxx"
                                                        required
                                                        type="tel"
                                                        value={newAddress.phone}
                                                    />
                                                </label>
                                                <label className="text-xs font-semibold text-slate-700 sm:col-span-2">
                                                    Alamat lengkap
                                                    <textarea
                                                        className="mt-1.5 min-h-20 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                                        onChange={(event) =>
                                                            setNewAddress(
                                                                (current) => ({
                                                                    ...current,
                                                                    address:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                }),
                                                            )
                                                        }
                                                        placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan"
                                                        required
                                                        value={
                                                            newAddress.address
                                                        }
                                                    />
                                                </label>
                                                <label className="text-xs font-semibold text-slate-700 sm:col-span-2">
                                                    Kota, provinsi, dan kode pos
                                                    <input
                                                        className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                                        onChange={(event) =>
                                                            setNewAddress(
                                                                (current) => ({
                                                                    ...current,
                                                                    city: event
                                                                        .target
                                                                        .value,
                                                                }),
                                                            )
                                                        }
                                                        placeholder="Kota, provinsi, kode pos"
                                                        required
                                                        value={newAddress.city}
                                                    />
                                                </label>
                                            </div>
                                            <button
                                                className="inline-flex h-10 items-center justify-center rounded-lg bg-slate-900 px-4 text-xs font-bold text-white transition-colors hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                                type="submit"
                                            >
                                                Simpan & Pilih Alamat
                                            </button>
                                        </form>
                                    </Card>
                                )}
                            </section>

                            <section aria-labelledby="delivery-method-title">
                                <div className="mb-3">
                                    <h2
                                        className="text-lg font-extrabold tracking-tight text-slate-950"
                                        id="delivery-method-title"
                                    >
                                        Metode Pengiriman
                                    </h2>
                                    <p className="mt-0.5 text-sm text-slate-500">
                                        Pilih cara menerima pesanan Anda.
                                    </p>
                                </div>
                                <fieldset className="space-y-3">
                                    <legend className="sr-only">
                                        Pilih metode pengiriman
                                    </legend>
                                    {deliveryOptions.map((option) => {
                                        const selected =
                                            selectedDelivery === option.id;
                                        const PickupIcon =
                                            option.id === 'pickup'
                                                ? Store
                                                : Truck;

                                        return (
                                            <label
                                                className={`flex cursor-pointer items-center gap-3.5 rounded-xl border bg-white p-4 shadow-sm transition-colors sm:px-5 ${
                                                    selected
                                                        ? 'border-emerald-500 ring-1 ring-emerald-500'
                                                        : 'border-slate-200 hover:border-slate-300'
                                                } has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-700 has-[:focus-visible]:ring-offset-2`}
                                                key={option.id}
                                            >
                                                <input
                                                    checked={selected}
                                                    className="peer sr-only"
                                                    name="delivery-method"
                                                    onChange={() =>
                                                        setSelectedDelivery(
                                                            option.id,
                                                        )
                                                    }
                                                    type="radio"
                                                    value={option.id}
                                                />
                                                <span
                                                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                                                        selected
                                                            ? 'bg-emerald-50 text-emerald-800'
                                                            : 'bg-slate-100 text-slate-500'
                                                    }`}
                                                >
                                                    <PickupIcon
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-sm font-bold text-slate-900">
                                                        {option.name}
                                                    </span>
                                                    <span className="mt-0.5 block text-xs text-slate-500">
                                                        {option.estimate}
                                                    </span>
                                                </span>
                                                <span className="text-right">
                                                    <span className="block text-sm font-extrabold text-slate-900">
                                                        {option.fee === 0
                                                            ? 'Gratis'
                                                            : formatRupiah(
                                                                  option.fee,
                                                              )}
                                                    </span>
                                                    {selected && (
                                                        <span className="mt-0.5 inline-flex items-center justify-end gap-1 text-[10px] font-bold text-emerald-700">
                                                            <Check
                                                                className="size-3"
                                                                aria-hidden="true"
                                                            />
                                                            Dipilih
                                                        </span>
                                                    )}
                                                </span>
                                            </label>
                                        );
                                    })}
                                </fieldset>
                            </section>
                        </div>

                        <aside
                            aria-labelledby="order-summary-title"
                            className="lg:sticky lg:top-6"
                        >
                            <Card className="gap-0 rounded-xl border border-slate-200 bg-white p-0 shadow-sm">
                                <div className="border-b border-slate-100 px-5 py-4">
                                    <h2
                                        className="text-base font-extrabold tracking-tight text-slate-950"
                                        id="order-summary-title"
                                    >
                                        Ringkasan Belanja
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {cartItems.length} produk ·{' '}
                                        {cartItems.reduce(
                                            (count, item) =>
                                                count + item.quantity,
                                            0,
                                        )}{' '}
                                        item
                                    </p>
                                </div>

                                <ul className="divide-y divide-slate-100 px-5">
                                    {cartItems.map((item) => (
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
                                                    {item.detail} ·{' '}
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
                                            Ongkos kirim
                                        </span>
                                        <span className="font-semibold text-slate-900">
                                            {deliveryFee === 0
                                                ? 'Gratis'
                                                : formatRupiah(deliveryFee)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 border-t border-dashed border-slate-200 pt-3">
                                        <span className="text-sm font-bold text-slate-800">
                                            Total pembayaran
                                        </span>
                                        <span className="text-lg font-extrabold tracking-tight text-slate-950">
                                            {formatRupiah(total)}
                                        </span>
                                    </div>
                                </div>

                                <div className="px-5 pb-5">
                                    <Link
                                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        href="/client-portal/checkout/payment"
                                    >
                                        Lanjut ke Pembayaran
                                        <ChevronRight
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                    <p className="mt-3 flex items-start gap-2 text-[11px] leading-5 text-slate-500">
                                        <PackageCheck
                                            className="mt-0.5 size-3.5 shrink-0 text-emerald-700"
                                            aria-hidden="true"
                                        />
                                        Produk dikemas dengan aman untuk
                                        kebutuhan anabul Anda.
                                    </p>
                                </div>
                            </Card>
                        </aside>
                    </div>
                </div>
            </main>
        </div>
    );
}
