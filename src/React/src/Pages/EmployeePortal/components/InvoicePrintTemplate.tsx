import { Printer, ReceiptText } from 'lucide-react';

import { Button } from '@/admin-ui/button';
import { cn } from '@/lib/utils';

export type InvoiceItemCategory = 'medical' | 'grooming' | 'petshop';

export type InvoiceLineItem = {
    id: string;
    category: InvoiceItemCategory;
    name: string;
    description?: string;
    quantity: number;
    unit?: string;
    unitPrice: number;
};

export type InvoicePrintData = {
    invoiceNumber: string;
    issuedAt: string;
    dueAt?: string;
    customerName: string;
    customerPhone?: string;
    customerEmail?: string;
    petName?: string;
    petSpecies?: string;
    petBreed?: string;
    items: InvoiceLineItem[];
    discount?: number;
    tax?: number;
    additionalCharge?: number;
    paymentMethod?: string;
    paymentStatus?: string;
    notes?: string;
    issuedBy?: string;
};

export type InvoicePrintTemplateProps = {
    invoice: InvoicePrintData;
    className?: string;
    onPrint?: () => void;
};

const CATEGORY_ORDER: InvoiceItemCategory[] = [
    'medical',
    'grooming',
    'petshop',
];

const CATEGORY_LABELS: Record<InvoiceItemCategory, string> = {
    medical: 'Tindakan Medis Dokter',
    grooming: 'Jasa Grooming',
    petshop: 'Produk Petshop',
};

const currencyFormatter = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
});

function formatRupiah(amount: number) {
    const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
    return `Rp ${currencyFormatter.format(safeAmount)}`;
}

function getLineTotal(item: InvoiceLineItem) {
    const quantity =
        Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 0;
    const unitPrice =
        Number.isFinite(item.unitPrice) && item.unitPrice > 0
            ? item.unitPrice
            : 0;
    return quantity * unitPrice;
}

function getNonNegativeAmount(amount?: number) {
    return typeof amount === 'number' && Number.isFinite(amount)
        ? Math.max(0, amount)
        : 0;
}

export function InvoicePrintTemplate({
    invoice,
    className,
    onPrint,
}: InvoicePrintTemplateProps) {
    const subtotal = invoice.items.reduce(
        (total, item) => total + getLineTotal(item),
        0,
    );
    const discount = Math.min(subtotal, getNonNegativeAmount(invoice.discount));
    const taxableAmount = subtotal - discount;
    const tax = getNonNegativeAmount(invoice.tax);
    const additionalCharge = getNonNegativeAmount(invoice.additionalCharge);
    const total = taxableAmount + tax + additionalCharge;

    const handlePrint = () => {
        if (onPrint) {
            onPrint();
            return;
        }
        window.print();
    };

    return (
        <section className={cn('mx-auto w-full max-w-5xl', className)}>
            <style>{`
        @page {
          size: A4 portrait;
          margin: 0;
        }
        @media print {
          html, body {
            width: 210mm;
            min-height: 297mm;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          body * {
            visibility: hidden !important;
          }
          #k4petcare-invoice-print-area,
          #k4petcare-invoice-print-area * {
            visibility: visible !important;
          }
          #k4petcare-invoice-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            min-height: 297mm !important;
            margin: 0 !important;
            padding: 16mm !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            overflow: visible !important;
          }
          #k4petcare-invoice-print-area tr,
          #k4petcare-invoice-print-area section,
          #k4petcare-invoice-print-area header,
          #k4petcare-invoice-print-area footer {
            break-inside: avoid;
          }
          .invoice-no-print {
            display: none !important;
          }
        }
      `}</style>

            <div className="invoice-no-print mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <ReceiptText
                        className="size-4 text-emerald-600"
                        aria-hidden="true"
                    />
                    Pratinjau Faktur A4
                </div>
                <Button
                    type="button"
                    onClick={handlePrint}
                    className="gap-2 bg-[#10B981] text-white hover:bg-emerald-600"
                >
                    <Printer className="size-4" aria-hidden="true" />
                    Cetak Faktur
                </Button>
            </div>

            <article
                id="k4petcare-invoice-print-area"
                aria-label={`Faktur ${invoice.invoiceNumber}`}
                className="mx-auto min-h-[297mm] w-full max-w-[210mm] bg-white p-6 text-slate-900 shadow-xl shadow-slate-900/10 sm:p-10 print:p-0 print:shadow-none"
            >
                <header className="flex items-start justify-between gap-8 border-b-2 border-emerald-600 pb-6">
                    <div className="min-w-0">
                        <div className="flex items-center gap-3">
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                                <ReceiptText
                                    className="size-6"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <h1 className="text-2xl font-black tracking-tight text-slate-950">
                                    K4PETCARE
                                </h1>
                                <p className="text-xs font-semibold tracking-wide text-emerald-700">
                                    KLINIK HEWAN &amp; PETSHOP
                                </p>
                            </div>
                        </div>
                        <p className="mt-4 max-w-xs text-[11px] leading-relaxed text-slate-500">
                            Layanan kesehatan hewan, grooming profesional, dan
                            kebutuhan petshop dalam satu tempat.
                        </p>
                    </div>

                    <div className="shrink-0 text-right">
                        <p className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase">
                            Faktur Tagihan
                        </p>
                        <p className="mt-1 font-mono text-lg font-extrabold break-all text-emerald-800">
                            {invoice.invoiceNumber}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-600">
                            Tanggal:{' '}
                            <span className="font-semibold">
                                {invoice.issuedAt}
                            </span>
                        </p>
                        {invoice.dueAt ? (
                            <p className="mt-0.5 text-[11px] text-slate-600">
                                Jatuh tempo:{' '}
                                <span className="font-semibold">
                                    {invoice.dueAt}
                                </span>
                            </p>
                        ) : null}
                    </div>
                </header>

                <section className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-4">
                        <h2 className="text-[10px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                            Ditagihkan kepada
                        </h2>
                        <p className="mt-2 text-sm font-bold text-slate-900">
                            {invoice.customerName}
                        </p>
                        {invoice.customerPhone ? (
                            <p className="mt-0.5 text-xs text-slate-600">
                                {invoice.customerPhone}
                            </p>
                        ) : null}
                        {invoice.customerEmail ? (
                            <p className="mt-0.5 text-xs break-all text-slate-600">
                                {invoice.customerEmail}
                            </p>
                        ) : null}
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">
                        <h2 className="text-[10px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                            Pasien / Hewan
                        </h2>
                        <p className="mt-2 text-sm font-bold text-slate-900">
                            {invoice.petName || '—'}
                        </p>
                        {invoice.petSpecies || invoice.petBreed ? (
                            <p className="mt-0.5 text-xs text-slate-600">
                                {[invoice.petSpecies, invoice.petBreed]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </p>
                        ) : (
                            <p className="mt-0.5 text-xs text-slate-500">
                                Tidak ada hewan terkait
                            </p>
                        )}
                    </div>
                </section>

                <section
                    className="mt-7"
                    aria-label="Rincian layanan dan produk"
                >
                    <div className="mb-3 flex items-end justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-extrabold text-slate-900">
                                Rincian Tagihan
                            </h2>
                            <p className="mt-0.5 text-[10px] text-slate-500">
                                Tindakan medis, jasa grooming, dan produk
                                petshop
                            </p>
                        </div>
                        <span className="text-[10px] font-medium text-slate-400">
                            {invoice.items.length} baris item
                        </span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-slate-200">
                        <table className="w-full border-collapse text-left text-xs">
                            <thead>
                                <tr className="bg-slate-100 text-[9px] font-bold tracking-wide text-slate-600 uppercase">
                                    <th scope="col" className="w-9 px-3 py-2.5">
                                        No.
                                    </th>
                                    <th scope="col" className="px-3 py-2.5">
                                        Deskripsi
                                    </th>
                                    <th
                                        scope="col"
                                        className="w-16 px-2 py-2.5 text-center"
                                    >
                                        Qty
                                    </th>
                                    <th
                                        scope="col"
                                        className="w-28 px-3 py-2.5 text-right"
                                    >
                                        Harga
                                    </th>
                                    <th
                                        scope="col"
                                        className="w-32 px-3 py-2.5 text-right"
                                    >
                                        Jumlah
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoice.items.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-3 py-10 text-center text-xs text-slate-500"
                                        >
                                            Belum ada rincian tagihan.
                                        </td>
                                    </tr>
                                ) : (
                                    CATEGORY_ORDER.flatMap((category) => {
                                        const categoryItems =
                                            invoice.items.filter(
                                                (item) =>
                                                    item.category === category,
                                            );
                                        if (categoryItems.length === 0)
                                            return [];

                                        return [
                                            <tr
                                                key={`${category}-heading`}
                                                className="bg-emerald-50/70"
                                            >
                                                <th
                                                    scope="rowgroup"
                                                    colSpan={5}
                                                    className="px-3 py-2 text-[10px] font-bold tracking-wide text-emerald-800 uppercase"
                                                >
                                                    {CATEGORY_LABELS[category]}
                                                </th>
                                            </tr>,
                                            ...categoryItems.map(
                                                (item, index) => {
                                                    const itemNumber =
                                                        CATEGORY_ORDER.slice(
                                                            0,
                                                            CATEGORY_ORDER.indexOf(
                                                                category,
                                                            ),
                                                        ).flatMap(
                                                            (
                                                                previousCategory,
                                                            ) =>
                                                                invoice.items.filter(
                                                                    (entry) =>
                                                                        entry.category ===
                                                                        previousCategory,
                                                                ),
                                                        ).length +
                                                        index +
                                                        1;
                                                    return (
                                                        <tr
                                                            key={item.id}
                                                            className="border-t border-slate-100 align-top"
                                                        >
                                                            <td className="px-3 py-3 text-slate-400">
                                                                {itemNumber}
                                                            </td>
                                                            <td className="px-3 py-3">
                                                                <p className="font-semibold text-slate-800">
                                                                    {item.name}
                                                                </p>
                                                                {item.description ? (
                                                                    <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">
                                                                        {
                                                                            item.description
                                                                        }
                                                                    </p>
                                                                ) : null}
                                                            </td>
                                                            <td className="px-2 py-3 text-center text-slate-700 tabular-nums">
                                                                {item.quantity}
                                                                {item.unit ? (
                                                                    <span className="ml-0.5 text-[9px] text-slate-400">
                                                                        {
                                                                            item.unit
                                                                        }
                                                                    </span>
                                                                ) : null}
                                                            </td>
                                                            <td className="px-3 py-3 text-right whitespace-nowrap text-slate-600 tabular-nums">
                                                                {formatRupiah(
                                                                    item.unitPrice,
                                                                )}
                                                            </td>
                                                            <td className="px-3 py-3 text-right font-semibold whitespace-nowrap text-slate-800 tabular-nums">
                                                                {formatRupiah(
                                                                    getLineTotal(
                                                                        item,
                                                                    ),
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                },
                                            ),
                                        ];
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="mt-5 flex justify-end">
                    <dl className="w-full max-w-sm space-y-2 text-xs">
                        <div className="flex justify-between gap-4">
                            <dt className="text-slate-500">Subtotal</dt>
                            <dd className="font-semibold text-slate-800 tabular-nums">
                                {formatRupiah(subtotal)}
                            </dd>
                        </div>
                        {discount > 0 ? (
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Diskon</dt>
                                <dd className="font-semibold text-emerald-700 tabular-nums">
                                    − {formatRupiah(discount)}
                                </dd>
                            </div>
                        ) : null}
                        {tax > 0 ? (
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Pajak</dt>
                                <dd className="font-semibold text-slate-800 tabular-nums">
                                    {formatRupiah(tax)}
                                </dd>
                            </div>
                        ) : null}
                        {additionalCharge > 0 ? (
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">
                                    Biaya tambahan
                                </dt>
                                <dd className="font-semibold text-slate-800 tabular-nums">
                                    {formatRupiah(additionalCharge)}
                                </dd>
                            </div>
                        ) : null}
                        <div className="flex justify-between gap-4 border-t-2 border-slate-900 pt-3">
                            <dt className="font-extrabold tracking-wide text-slate-900 uppercase">
                                Total tagihan
                            </dt>
                            <dd className="text-base font-black text-slate-950 tabular-nums">
                                {formatRupiah(total)}
                            </dd>
                        </div>
                    </dl>
                </section>

                <section className="mt-6 grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
                    <div>
                        <h2 className="text-[10px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                            Informasi pembayaran
                        </h2>
                        <p className="mt-1.5 text-xs text-slate-700">
                            Metode:{' '}
                            <span className="font-semibold">
                                {invoice.paymentMethod || 'Belum ditentukan'}
                            </span>
                        </p>
                        <p className="mt-1 text-xs text-slate-700">
                            Status:{' '}
                            <span className="font-semibold">
                                {invoice.paymentStatus || 'Menunggu pembayaran'}
                            </span>
                        </p>
                    </div>
                    <div className="sm:text-right">
                        <h2 className="text-[10px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                            Penerbit
                        </h2>
                        <p className="mt-1.5 text-xs font-semibold text-slate-700">
                            {invoice.issuedBy || 'K4PetCare'}
                        </p>
                    </div>
                </section>

                {invoice.notes ? (
                    <section className="mt-5 rounded-lg bg-slate-50 p-3">
                        <h2 className="text-[9px] font-bold tracking-wide text-slate-500 uppercase">
                            Catatan
                        </h2>
                        <p className="mt-1 text-[11px] leading-relaxed whitespace-pre-wrap text-slate-700">
                            {invoice.notes}
                        </p>
                    </section>
                ) : null}

                <footer className="mt-10 border-t border-slate-200 pt-4 text-center">
                    <p className="text-xs font-bold text-slate-700">
                        Terima kasih telah mempercayakan perawatan anabul Anda
                        kepada K4PetCare.
                    </p>
                    <p className="mt-1 text-[9px] text-slate-400">
                        Dokumen ini diterbitkan secara elektronik oleh sistem
                        K4PetCare.
                    </p>
                </footer>
            </article>
        </section>
    );
}

export default InvoicePrintTemplate;
