import {
    ChevronRight,
    Printer,
    ReceiptText,
    Thermometer,
    X,
} from 'lucide-react';

import { Badge } from '@/admin-ui/badge';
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

export type ReceiptLine = {
    name: string;
    qty: number;
    price: number;
};

export type ReceiptData = {
    id: string;
    /** Tanggal siap tampil, mis. `31 Okt 2026`. */
    date: string;
    /** Jam transaksi, mis. `14:12`. */
    time: string;
    cashier: string;
    customer: string;
    pet: string | null;
    /** Label metode pembayaran, mis. `QRIS`. */
    method: string;
    /** Asal transaksi, mis. `POS Kasir` atau `Online`. */
    source: string | null;
    items: ReceiptLine[];
    total: number;
    /** Uang diterima kasir (sama dengan total untuk pembayaran non-tunai). */
    paid: number;
    change: number;
};

const PRINT_AREA_ID = 'thermal-receipt-print-area';

/**
 * Saat mencetak, hanya area struk yang terlihat sehingga hasil cetak / PDF
 * mengikuti lebar kertas thermal 80mm.
 */
const PRINT_STYLES = `
@media print {
  body * { visibility: hidden; }
  #${PRINT_AREA_ID}, #${PRINT_AREA_ID} * { visibility: visible; }
  #${PRINT_AREA_ID} {
    position: absolute;
    left: 0;
    top: 0;
    width: 80mm;
    border: 0;
    padding: 0;
    background: #fff;
  }
}
`;

const numberFormatter = new Intl.NumberFormat('id-ID');

function formatRupiah(value: number) {
    return `Rp ${numberFormatter.format(Math.max(0, Math.round(value)))}`;
}

function getLineTotal(line: ReceiptLine) {
    return line.qty * line.price;
}

export type ReceiptPrintModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    receipt: ReceiptData | null;
};

export function ReceiptPrintModal({
    open,
    onOpenChange,
    receipt,
}: ReceiptPrintModalProps) {
    const handlePrint = () => {
        if (!receipt) return;

        window.print();
    };

    const itemCount = receipt
        ? receipt.items.reduce((total, line) => total + line.qty, 0)
        : 0;

    return (
        <>
            <style>{PRINT_STYLES}</style>

            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent
                    showCloseButton={false}
                    className="max-w-md gap-0 overflow-hidden rounded-2xl p-0"
                >
                    {receipt ? (
                        <>
                            <DialogHeader className="relative gap-1 border-b border-slate-100 px-5 py-4">
                                <div className="flex items-start gap-3 pr-8">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                        <ReceiptText
                                            className="size-4.5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <DialogTitle className="text-base font-bold text-slate-900">
                                            Pratinjau Struk Thermal
                                        </DialogTitle>
                                        <DialogDescription className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs leading-5 text-slate-500">
                                            {receipt.id}
                                            <span aria-hidden="true">·</span>
                                            {receipt.date} {receipt.time} WIB
                                            {receipt.source ? (
                                                <>
                                                    <span aria-hidden="true">
                                                        ·
                                                    </span>
                                                    {receipt.source}
                                                </>
                                            ) : null}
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

                            <div className="max-h-[62dvh] overflow-y-auto bg-slate-100/70 px-4 py-4">
                                <div className="mb-2 flex items-center justify-between gap-2">
                                    <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Kertas thermal 80mm
                                    </p>
                                    <Badge
                                        variant="outline"
                                        className="gap-1 rounded-full border-slate-200 bg-white px-2 text-[9px] font-semibold text-slate-500"
                                    >
                                        <Thermometer aria-hidden="true" />
                                        80mm
                                    </Badge>
                                </div>

                                <div
                                    id={PRINT_AREA_ID}
                                    className="mx-auto w-[80mm] max-w-full rounded-lg border border-dashed border-slate-300 bg-white px-3 py-4 font-mono text-[11px] leading-5 break-words text-slate-700 shadow-sm"
                                >
                                    <header className="text-center">
                                        <p className="text-base font-extrabold tracking-tight text-slate-950">
                                            K4PETCARE
                                        </p>
                                        <p className="text-[10px] text-slate-500">
                                            Klinik Hewan &amp; Petshop
                                        </p>
                                        <p className="text-[10px] text-slate-500">
                                            Employee Portal · Struk Digital
                                        </p>
                                    </header>

                                    <div className="my-2.5 border-t border-dashed border-slate-300" />

                                    <dl className="space-y-0.5">
                                        <div className="flex justify-between gap-2">
                                            <dt className="shrink-0 text-slate-500">
                                                No. Transaksi
                                            </dt>
                                            <dd className="truncate text-right font-semibold text-slate-900">
                                                {receipt.id}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <dt className="shrink-0 text-slate-500">
                                                Tanggal
                                            </dt>
                                            <dd className="text-right text-slate-800">
                                                {receipt.date} {receipt.time}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <dt className="shrink-0 text-slate-500">
                                                Kasir
                                            </dt>
                                            <dd className="text-right text-slate-800">
                                                {receipt.cashier}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <dt className="shrink-0 text-slate-500">
                                                Pelanggan
                                            </dt>
                                            <dd className="truncate text-right text-slate-800">
                                                {receipt.customer}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-2">
                                            <dt className="shrink-0 text-slate-500">
                                                Hewan
                                            </dt>
                                            <dd className="truncate text-right text-slate-800">
                                                {receipt.pet ?? '—'}
                                            </dd>
                                        </div>
                                    </dl>

                                    <div className="my-2.5 border-t border-dashed border-slate-300" />

                                    <p className="mb-1 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                                        Rincian ({itemCount} item)
                                    </p>
                                    <ul className="space-y-1.5">
                                        {receipt.items.map((line) => (
                                            <li
                                                key={line.name}
                                                className="flex justify-between gap-2"
                                            >
                                                <span className="min-w-0">
                                                    <span className="block font-semibold break-words text-slate-900">
                                                        {line.name}
                                                    </span>
                                                    <span className="block text-[10px] text-slate-500">
                                                        {line.qty} x{' '}
                                                        {formatRupiah(
                                                            line.price,
                                                        )}
                                                    </span>
                                                </span>
                                                <span className="shrink-0 text-right text-slate-800 tabular-nums">
                                                    {formatRupiah(
                                                        getLineTotal(line),
                                                    )}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="my-2.5 border-t border-dashed border-slate-300" />

                                    <div className="flex justify-between gap-2 text-[13px] font-extrabold text-slate-950">
                                        <span>TOTAL BAYAR</span>
                                        <span className="tabular-nums">
                                            {formatRupiah(receipt.total)}
                                        </span>
                                    </div>

                                    <dl className="mt-1 space-y-0.5 border-t border-dashed border-slate-300 pt-1.5">
                                        <div className="flex justify-between gap-2">
                                            <dt className="text-slate-500">
                                                Dibayar ({receipt.method})
                                            </dt>
                                            <dd className="text-slate-800 tabular-nums">
                                                {formatRupiah(receipt.paid)}
                                            </dd>
                                        </div>
                                        <div className="flex justify-between gap-2 font-semibold">
                                            <dt className="text-slate-600">
                                                Kembalian
                                            </dt>
                                            <dd className="text-slate-900 tabular-nums">
                                                {formatRupiah(receipt.change)}
                                            </dd>
                                        </div>
                                    </dl>

                                    <div className="my-2.5 border-t border-dashed border-slate-300" />

                                    <footer className="text-center text-[10px] leading-4 text-slate-500">
                                        <p className="font-semibold text-slate-700">
                                            Terima kasih telah mempercayakan
                                        </p>
                                        <p className="font-semibold text-slate-700">
                                            anabul Anda pada K4PetCare.
                                        </p>
                                        <p className="mt-1">
                                            Struk dicetak otomatis oleh sistem
                                            kasir.
                                        </p>
                                    </footer>
                                </div>
                            </div>

                            <DialogFooter className="gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
                                <p className="hidden flex-1 items-center gap-1 text-[10px] leading-4 text-slate-400 sm:flex">
                                    <ChevronRight
                                        className="size-3 shrink-0"
                                        aria-hidden="true"
                                    />
                                    Hanya area struk yang ikut tercetak.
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
                                    Tutup
                                </DialogClose>

                                <Button
                                    type="button"
                                    onClick={handlePrint}
                                    className="h-9 gap-2 rounded-lg bg-[#10B981] px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-500/30 transition-colors hover:bg-emerald-600"
                                >
                                    <Printer
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Cetak Struk
                                </Button>
                            </DialogFooter>
                        </>
                    ) : null}
                </DialogContent>
            </Dialog>
        </>
    );
}

export default ReceiptPrintModal;
