import {
    Banknote,
    CheckCircle2,
    CreditCard,
    Printer,
    QrCode,
    TriangleAlert,
    Wallet,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/admin-ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/admin-ui/dialog';
import { Input } from '@/admin-ui/input';
import { cn } from '@/lib/utils';

export type PaymentMethod = 'cash' | 'qris' | 'card';

export type PaymentSettlement = {
    method: PaymentMethod;
    methodLabel: string;
    total: number;
    /** Uang yang diterima kasir (tunai) atau sebesar total untuk non-tunai. */
    paid: number;
    /** Kembalian, hanya relevan untuk pembayaran tunai. */
    change: number;
    /** 4 digit terakhir kartu untuk debit/kredit. */
    reference: string | null;
};

type MethodMeta = {
    label: string;
    hint: string;
    icon: LucideIcon;
    tile: string;
};

const METHOD_META: Record<PaymentMethod, MethodMeta> = {
    cash: {
        label: 'Tunai',
        hint: 'Kalkulator kembalian otomatis',
        icon: Banknote,
        tile: 'bg-emerald-50 text-emerald-600',
    },
    qris: {
        label: 'QRIS',
        hint: 'Pindai QR di EDC / tablet kasir',
        icon: QrCode,
        tile: 'bg-sky-50 text-sky-600',
    },
    card: {
        label: 'Debit/Kredit',
        hint: 'Gesek kartu di mesin EDC',
        icon: CreditCard,
        tile: 'bg-violet-50 text-violet-600',
    },
};

const METHOD_ORDER: PaymentMethod[] = ['cash', 'qris', 'card'];

const numberFormatter = new Intl.NumberFormat('id-ID');

function formatRupiah(value: number) {
    return `Rp ${numberFormatter.format(Math.max(0, Math.round(value)))}`;
}

function onlyDigits(value: string) {
    return value.replace(/\D/g, '');
}

function getQuickAmounts(total: number) {
    const rounded = Math.ceil(total / 50000) * 50000;
    const candidates = [total, rounded, 100000, 200000, 500000];
    const unique = Array.from(
        new Set(candidates.filter((value) => value >= total)),
    );

    return unique.slice(0, 4);
}

export type PaymentSettlementModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Total yang harus dibayar pelanggan. */
    total: number;
    itemCount: number;
    customerName: string;
    invoiceNumber?: string;
    onSettle: (settlement: PaymentSettlement) => void;
};

export function PaymentSettlementModal({
    open,
    onOpenChange,
    total,
    itemCount,
    customerName,
    invoiceNumber = 'INV-POS-2419',
    onSettle,
}: PaymentSettlementModalProps) {
    const [method, setMethod] = useState<PaymentMethod>('cash');
    const [cashInput, setCashInput] = useState('');
    const [cardLast4, setCardLast4] = useState('');
    const cashRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!open) return;

        setMethod('cash');
        setCashInput('');
        setCardLast4('');
    }, [open]);

    const cashReceived = Number(onlyDigits(cashInput) || 0);
    const cashChange = cashReceived - total;
    const cashEnough = cashReceived >= total;
    const cardValid = cardLast4 === '' || cardLast4.length === 4;

    const quickAmounts = useMemo(() => getQuickAmounts(total), [total]);

    const canSettle = method === 'cash' ? cashEnough : cardValid;

    const settle = () => {
        if (!canSettle) return;

        onSettle({
            method,
            methodLabel: METHOD_META[method].label,
            total,
            paid: method === 'cash' ? cashReceived : total,
            change: method === 'cash' ? Math.max(0, cashChange) : 0,
            reference: method === 'card' ? cardLast4 : null,
        });
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                showCloseButton={false}
                initialFocus={() => cashRef.current}
                className="max-w-md gap-0 overflow-hidden rounded-2xl p-0"
            >
                <DialogHeader className="relative gap-1 border-b border-slate-100 px-5 py-4">
                    <div className="flex items-start gap-3 pr-8">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <Wallet className="size-4.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <DialogTitle className="text-base font-bold text-slate-900">
                                Pelunasan Pembayaran
                            </DialogTitle>
                            <DialogDescription className="mt-0.5 text-xs leading-5 text-slate-500">
                                Pilih metode pembayaran, lalu selesaikan
                                transaksi untuk mencetak struk pelanggan.
                            </DialogDescription>
                        </div>
                    </div>

                    <DialogClose
                        render={
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="absolute top-3 right-3 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            />
                        }
                    >
                        <X />
                        <span className="sr-only">Tutup</span>
                    </DialogClose>
                </DialogHeader>

                <div className="max-h-[68dvh] space-y-4 overflow-y-auto px-5 py-4">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                        <p className="text-[10px] font-bold tracking-wider text-emerald-700 uppercase">
                            Total tagihan
                        </p>
                        <p className="mt-0.5 text-2xl font-extrabold text-emerald-900 tabular-nums">
                            {formatRupiah(total)}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-4 text-emerald-700">
                            {invoiceNumber} · {itemCount} item · {customerName}
                        </p>
                    </div>

                    <div>
                        <p className="mb-1.5 text-[11px] font-semibold text-slate-700">
                            Metode pembayaran
                        </p>
                        <div
                            role="radiogroup"
                            aria-label="Pilih metode pembayaran"
                            className="grid grid-cols-3 gap-1.5"
                        >
                            {METHOD_ORDER.map((key) => {
                                const meta = METHOD_META[key];
                                const Icon = meta.icon;
                                const selected = method === key;

                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        role="radio"
                                        aria-checked={selected}
                                        onClick={() => setMethod(key)}
                                        className={cn(
                                            'flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-center transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                                            selected
                                                ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                                                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'flex size-8 items-center justify-center rounded-lg',
                                                meta.tile,
                                            )}
                                        >
                                            <Icon
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span className="text-[11px] font-bold text-slate-900">
                                            {meta.label}
                                        </span>
                                        <span className="text-[9px] leading-3 text-slate-500">
                                            {meta.hint}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {method === 'cash' ? (
                        <div className="space-y-2">
                            <div>
                                <label
                                    htmlFor="settlement-cash"
                                    className="mb-1 block text-[11px] font-semibold text-slate-700"
                                >
                                    Uang diterima (Rp)
                                </label>
                                <Input
                                    id="settlement-cash"
                                    ref={cashRef}
                                    inputMode="numeric"
                                    autoComplete="off"
                                    value={cashInput}
                                    onChange={(event) =>
                                        setCashInput(
                                            onlyDigits(
                                                event.target.value,
                                            ).slice(0, 9),
                                        )
                                    }
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            event.preventDefault();
                                            settle();
                                        }
                                    }}
                                    placeholder="0"
                                    className="h-10 rounded-lg border-slate-200 bg-white text-right text-base font-bold tabular-nums focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                                />
                                <p className="mt-1 text-[10px] text-slate-400">
                                    {cashInput
                                        ? `Diterima ${formatRupiah(cashReceived)}`
                                        : 'Ketik nominal tunai yang diserahkan pelanggan.'}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {quickAmounts.map((amount) => (
                                    <button
                                        key={amount}
                                        type="button"
                                        onClick={() =>
                                            setCashInput(String(amount))
                                        }
                                        className={cn(
                                            'h-7 rounded-lg border px-2 text-[11px] font-semibold tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none',
                                            cashReceived === amount
                                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                                        )}
                                    >
                                        {amount === total
                                            ? 'Uang pas'
                                            : formatRupiah(amount)}
                                    </button>
                                ))}
                            </div>

                            <div
                                role="status"
                                aria-live="polite"
                                className={cn(
                                    'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold',
                                    !cashInput
                                        ? 'border-slate-200 bg-slate-50 text-slate-500'
                                        : cashEnough
                                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                          : 'border-red-200 bg-red-50 text-red-700',
                                )}
                            >
                                <span className="flex items-center gap-1.5">
                                    {!cashInput ? (
                                        <Wallet
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                    ) : cashEnough ? (
                                        <CheckCircle2
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <TriangleAlert
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {!cashInput
                                        ? 'Kembalian dihitung otomatis'
                                        : cashEnough
                                          ? 'Kembalian'
                                          : 'Uang masih kurang'}
                                </span>
                                <span className="tabular-nums">
                                    {!cashInput
                                        ? '—'
                                        : cashEnough
                                          ? formatRupiah(cashChange)
                                          : formatRupiah(Math.abs(cashChange))}
                                </span>
                            </div>
                        </div>
                    ) : null}

                    {method === 'qris' ? (
                        <div className="flex flex-col items-center rounded-xl border border-dashed border-sky-200 bg-sky-50/60 px-4 py-5 text-center">
                            <span className="flex size-14 items-center justify-center rounded-2xl border border-sky-200 bg-white text-sky-600">
                                <QrCode className="size-7" aria-hidden="true" />
                            </span>
                            <p className="mt-2 text-sm font-semibold text-slate-900">
                                QRIS dinamis siap dipindai
                            </p>
                            <p className="mt-1 max-w-xs text-[11px] leading-4 text-slate-500">
                                Minta pelanggan memindai QR pada layar EDC atau
                                tablet kasir. Status pembayaran terverifikasi
                                otomatis pada mode demo ini.
                            </p>
                            <p className="mt-2 rounded-lg bg-white px-2.5 py-1 text-sm font-extrabold text-sky-800 tabular-nums">
                                {formatRupiah(total)}
                            </p>
                        </div>
                    ) : null}

                    {method === 'card' ? (
                        <div>
                            <label
                                htmlFor="settlement-card"
                                className="mb-1 block text-[11px] font-semibold text-slate-700"
                            >
                                4 digit terakhir kartu{' '}
                                <span className="font-normal text-slate-400">
                                    (opsional)
                                </span>
                            </label>
                            <Input
                                id="settlement-card"
                                inputMode="numeric"
                                autoComplete="off"
                                value={cardLast4}
                                onChange={(event) =>
                                    setCardLast4(
                                        onlyDigits(event.target.value).slice(
                                            0,
                                            4,
                                        ),
                                    )
                                }
                                placeholder="1234"
                                aria-invalid={!cardValid}
                                className="h-10 rounded-lg border-slate-200 bg-white font-mono text-base tracking-[0.3em] tabular-nums focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20"
                            />
                            <p className="mt-1 text-[10px] leading-4 text-slate-400">
                                {cardValid
                                    ? 'Masukkan nomor referensi EDC bila diperlukan untuk struk.'
                                    : 'Nomor kartu harus tepat 4 digit.'}
                            </p>
                        </div>
                    ) : null}
                </div>

                <DialogFooter className="gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
                    <p className="hidden flex-1 items-start gap-1.5 text-[10px] leading-4 text-slate-400 sm:flex">
                        <Printer
                            className="mt-0.5 size-3.5 shrink-0"
                            aria-hidden="true"
                        />
                        Struk pelanggan dicetak setelah transaksi selesai.
                    </p>

                    <DialogClose
                        render={
                            <Button
                                type="button"
                                variant="outline"
                                className="h-9 rounded-lg border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            />
                        }
                    >
                        Batal
                    </DialogClose>

                    <Button
                        type="button"
                        onClick={settle}
                        disabled={!canSettle}
                        className="h-9 gap-2 rounded-lg bg-[#10B981] px-3.5 text-sm font-bold text-white shadow-sm shadow-emerald-500/30 transition-colors hover:bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
                    >
                        <Printer className="size-4" aria-hidden="true" />
                        Selesaikan Transaksi &amp; Cetak Struk
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default PaymentSettlementModal;
