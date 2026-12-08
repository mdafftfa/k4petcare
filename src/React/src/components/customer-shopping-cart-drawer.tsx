import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import Link from '@/lib/link';
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useState } from 'react';

export type ShoppingCartLine = {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    imageAlt: string;
    maxQuantity: number;
};

type CustomerShoppingCartDrawerProps = {
    items: ShoppingCartLine[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onQuantityChange: (id: string, change: number) => void;
};

function formatRupiah(price: number) {
    return `Rp ${new Intl.NumberFormat('id-ID').format(price)}`;
}

export function CustomerShoppingCartDrawer({
    items,
    open,
    onOpenChange,
    onQuantityChange,
}: CustomerShoppingCartDrawerProps) {
    const [checkoutNotice, setCheckoutNotice] = useState('');
    const itemCount = items.reduce((total, item) => total + item.quantity, 0);
    const subtotal = items.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
    );

    function handleOpenChange(nextOpen: boolean) {
        if (nextOpen) setCheckoutNotice('');
        onOpenChange(nextOpen);
    }

    return (
        <Sheet onOpenChange={handleOpenChange} open={open}>
            <button
                aria-label={`Keranjang belanja, ${itemCount} item`}
                aria-controls="customer-shopping-cart-sheet"
                aria-expanded={open}
                aria-haspopup="dialog"
                className="relative flex size-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 shadow-sm transition-colors hover:border-emerald-300 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                onClick={() => handleOpenChange(true)}
                type="button"
            >
                <ShoppingCart className="size-5" aria-hidden="true" />
                <span className="absolute -top-1.5 -right-1.5 flex min-w-5 items-center justify-center rounded-full bg-[#10B981] px-1.5 py-0.5 text-[11px] leading-none font-extrabold text-white">
                    {itemCount}
                </span>
            </button>

            <SheetContent
                aria-describedby="shopping-cart-description"
                aria-labelledby="shopping-cart-title"
                id="customer-shopping-cart-sheet"
            >
                <header className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-6">
                    <SheetHeader>
                        <SheetTitle id="shopping-cart-title">
                            Keranjang Belanja ({itemCount} Item)
                        </SheetTitle>
                        <SheetDescription id="shopping-cart-description">
                            Periksa pilihan produk sebelum melanjutkan.
                        </SheetDescription>
                    </SheetHeader>
                    <button
                        aria-label="Tutup keranjang"
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        onClick={() => handleOpenChange(false)}
                        type="button"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </button>
                </header>

                <div className="flex-1 overflow-y-auto px-5 py-2 sm:px-6">
                    {items.length > 0 ? (
                        <ul className="divide-y divide-slate-200">
                            {items.map((item) => (
                                <li className="flex gap-3.5 py-5" key={item.id}>
                                    <img
                                        alt={item.imageAlt}
                                        className="size-20 shrink-0 rounded-xl border border-slate-200 bg-white object-cover"
                                        loading="lazy"
                                        src={item.image}
                                    />
                                    <div className="flex min-w-0 flex-1 flex-col">
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="line-clamp-2 text-sm leading-5 font-bold text-slate-900">
                                                {item.name}
                                            </h3>
                                            <button
                                                aria-label={`Hapus ${item.name} dari keranjang`}
                                                className="flex size-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                                onClick={() =>
                                                    onQuantityChange(
                                                        item.id,
                                                        -item.quantity,
                                                    )
                                                }
                                                type="button"
                                            >
                                                <Trash2
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </div>
                                        <p className="mt-1 text-sm font-extrabold text-slate-950">
                                            {formatRupiah(item.price)}
                                        </p>
                                        <div className="mt-auto flex items-center justify-between pt-3">
                                            <span className="text-xs text-slate-500">
                                                Jumlah
                                            </span>
                                            <div
                                                aria-label={`Jumlah ${item.name}: ${item.quantity}`}
                                                className="flex h-8 items-center rounded-lg border border-slate-200 bg-white"
                                            >
                                                <button
                                                    aria-label={`Kurangi jumlah ${item.name}`}
                                                    className="flex size-8 items-center justify-center rounded-l-lg text-slate-600 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none focus-visible:ring-inset disabled:text-slate-300"
                                                    disabled={
                                                        item.quantity <= 1
                                                    }
                                                    onClick={() =>
                                                        onQuantityChange(
                                                            item.id,
                                                            -1,
                                                        )
                                                    }
                                                    type="button"
                                                >
                                                    <Minus
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                                <span className="w-8 text-center text-xs font-bold text-slate-900">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    aria-label={`Tambah jumlah ${item.name}`}
                                                    className="flex size-8 items-center justify-center rounded-r-lg text-slate-600 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none focus-visible:ring-inset disabled:text-slate-300"
                                                    disabled={
                                                        item.quantity >=
                                                        item.maxQuantity
                                                    }
                                                    onClick={() =>
                                                        onQuantityChange(
                                                            item.id,
                                                            1,
                                                        )
                                                    }
                                                    type="button"
                                                >
                                                    <Plus
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
                            <span className="flex size-14 items-center justify-center rounded-full bg-white text-slate-400 ring-1 ring-slate-200">
                                <ShoppingCart
                                    className="size-6"
                                    aria-hidden="true"
                                />
                            </span>
                            <h3 className="mt-4 font-bold text-slate-900">
                                Keranjang masih kosong
                            </h3>
                            <p className="mt-1 max-w-xs text-sm leading-5 text-slate-500">
                                Pilih produk yang dibutuhkan anabul untuk mulai
                                berbelanja.
                            </p>
                        </div>
                    )}
                </div>

                <footer className="border-t border-slate-200 bg-white px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
                    {checkoutNotice && (
                        <p
                            aria-live="polite"
                            className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900"
                            role="status"
                        >
                            {checkoutNotice}
                        </p>
                    )}
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-slate-600">
                            Subtotal Biaya
                        </span>
                        <span className="text-lg font-extrabold tracking-tight text-slate-950">
                            {formatRupiah(subtotal)}
                        </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                        Ongkos kirim dihitung saat checkout.
                    </p>
                    <Link
                        aria-disabled={items.length === 0}
                        className={`mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none ${
                            items.length === 0
                                ? 'pointer-events-none cursor-not-allowed bg-slate-300'
                                : 'hover:bg-emerald-700'
                        }`}
                        href={
                            items.length > 0
                                ? '/client-portal/checkout/address'
                                : '#'
                        }
                        onClick={(event) => {
                            if (items.length === 0) event.preventDefault();
                        }}
                    >
                        Lanjut ke Checkout
                    </Link>
                </footer>
            </SheetContent>
        </Sheet>
    );
}
