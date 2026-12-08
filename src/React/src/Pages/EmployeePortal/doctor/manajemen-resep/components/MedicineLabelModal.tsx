import { Info, Printer } from 'lucide-react';
import { useRef } from 'react';

import { Button } from '@/admin-ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/admin-ui/dialog';

export interface MedicineLabelData {
    petName: string;
    species: string;
    ownerName: string;
    drugName: string;
    qty: number;
    unit: string;
    instruction: string; // e.g., "3x Sehari 1 Tablet Sesudah Makan"
    doctorName: string;
    datePrepared: string;
    expiryDate: string;
}

interface MedicineLabelModalProps {
    isOpen: boolean;
    onClose: () => void;
    labelData: MedicineLabelData | null;
}

export function MedicineLabelModal({
    isOpen,
    onClose,
    labelData,
}: MedicineLabelModalProps) {
    const printAreaRef = useRef<HTMLDivElement>(null);

    if (!labelData) return null;

    // Trigger print for only the sticker element
    const handlePrint = () => {
        const printContent = printAreaRef.current?.innerHTML;
        if (!printContent) return;

        // Create iframe for printing to avoid messing up the main window's layout
        const iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow?.document;
        if (!doc) return;

        doc.open();
        doc.write(`
      <html>
        <head>
          <title>Cetak Label Obat - K4PetCare</title>
          <style>
            @page {
              size: 70mm 50mm;
              margin: 0;
            }
            body {
              font-family: 'Courier New', Courier, monospace;
              padding: 4mm;
              margin: 0;
              width: 62mm;
              height: 42mm;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              font-size: 10px;
              color: #000;
              background-color: #fff;
              box-sizing: border-box;
            }
            .header {
              text-align: center;
              border-bottom: 1px dashed #000;
              padding-bottom: 1.5mm;
              font-weight: bold;
              text-transform: uppercase;
              font-size: 11px;
            }
            .content {
              margin-top: 1.5mm;
              font-size: 9px;
              line-height: 1.3;
            }
            .instruction {
              text-align: center;
              font-size: 11px;
              font-weight: 900;
              border: 1px solid #000;
              padding: 1.5mm;
              margin: 2mm 0;
              text-transform: uppercase;
              background-color: #f0f0f0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .footer {
              border-top: 1px dashed #000;
              padding-top: 1.5mm;
              display: flex;
              justify-content: space-between;
              font-size: 8px;
              font-weight: bold;
            }
            .bold {
              font-weight: bold;
            }
          </style>
        </head>
        <body>
          <div class="header">
            🐾 K4PetCare Clinic 🐾
          </div>
          <div class="content">
            <div><span class="bold">PASIEN:</span> ${labelData.petName} (${labelData.species})</div>
            <div><span class="bold">OWNER :</span> ${labelData.ownerName}</div>
            <div><span class="bold">OBAT  :</span> ${labelData.drugName} (${labelData.qty} ${labelData.unit})</div>
            
            <div class="instruction">
              ${labelData.instruction}
            </div>
          </div>
          <div class="footer">
            <span>DRH: ${labelData.doctorName.split(',')[0]}</span>
            <span>ED: ${labelData.expiryDate}</span>
          </div>
        </body>
      </html>
    `);
        doc.close();

        // Trigger iframe printing
        setTimeout(() => {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            // Clean up
            setTimeout(() => {
                document.body.removeChild(iframe);
            }, 1000);
        }, 500);
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="rounded-xl border-slate-200 bg-white shadow-lg sm:max-w-md">
                {/* Modal Header */}
                <DialogHeader className="border-b border-slate-100 pb-3">
                    <DialogTitle className="flex items-center gap-1.5 text-base font-black text-slate-900">
                        <Printer className="size-5 text-emerald-600" />
                        Cetak Label Stiker Obat
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500">
                        Pratinjau label stiker thermal standard 70mm x 50mm
                        sebelum dicetak.
                    </DialogDescription>
                </DialogHeader>

                {/* Outer body area */}
                <div className="space-y-4 py-4">
                    {/* Sticker Preview Container */}
                    <div className="flex justify-center rounded-xl border border-slate-200/50 bg-slate-100 p-6">
                        {/* The Physical Sticker Box (Styled exactly like paper) */}
                        <div
                            ref={printAreaRef}
                            className="relative flex h-[200px] w-[280px] flex-col justify-between overflow-hidden border border-slate-400 bg-white p-4 font-mono text-[11px] text-slate-950 shadow-sm"
                            style={{
                                fontFamily: "'Courier New', Courier, monospace",
                            }}
                        >
                            {/* Decorative side margins */}
                            <div className="absolute top-0 bottom-0 left-1 border-l border-dotted border-slate-200" />
                            <div className="absolute top-0 right-1 bottom-0 border-r border-dotted border-slate-200" />

                            {/* Clinic Header */}
                            <div className="flex items-center justify-center gap-1 border-b border-dashed border-slate-950 pb-1.5 text-center text-[12px] font-bold tracking-wider uppercase">
                                🐾 K4PetCare Clinic
                            </div>

                            {/* Central Information */}
                            <div className="space-y-1 py-1 text-[10px]">
                                <div className="truncate">
                                    <span className="font-extrabold">
                                        PASIEN:
                                    </span>{' '}
                                    {labelData.petName}{' '}
                                    <span className="font-bold text-slate-500">
                                        [{labelData.species}]
                                    </span>
                                </div>
                                <div className="truncate">
                                    <span className="font-extrabold">
                                        OWNER :
                                    </span>{' '}
                                    {labelData.ownerName}
                                </div>
                                <div className="truncate">
                                    <span className="font-extrabold">
                                        OBAT :
                                    </span>{' '}
                                    {labelData.drugName}{' '}
                                    <span className="font-bold text-slate-500">
                                        ({labelData.qty} {labelData.unit})
                                    </span>
                                </div>

                                {/* Big Instruction Banner */}
                                <div className="my-1 rounded border border-slate-950 bg-slate-50 p-2 text-center text-[11px] leading-tight font-black uppercase select-none">
                                    {labelData.instruction}
                                </div>
                            </div>

                            {/* Footer info */}
                            <div className="flex justify-between border-t border-dashed border-slate-950 pt-1.5 text-[9px] font-bold">
                                <span
                                    className="max-w-[120px] truncate"
                                    title={labelData.doctorName}
                                >
                                    DRH: {labelData.doctorName.split(',')[0]}
                                </span>
                                <span>ED: {labelData.expiryDate}</span>
                            </div>
                        </div>
                    </div>

                    {/* SOP Label warning */}
                    <div className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
                        <Info className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                        <p className="leading-relaxed">
                            Label obat ini dicetak menggunakan printer thermal
                            label berperekat (*adhesive sticker*). Harap
                            bersihkan tabung botol obat atau kantong plastik
                            resep sebelum menempelkan stiker.
                        </p>
                    </div>
                </div>

                {/* Modal Actions */}
                <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                    <Button
                        onClick={onClose}
                        variant="outline"
                        className="h-10 rounded-lg border-slate-200 text-xs font-bold hover:bg-slate-50"
                    >
                        Tutup
                    </Button>
                    <Button
                        onClick={handlePrint}
                        className="h-10 gap-1.5 rounded-lg bg-[#10B981] px-5 text-xs font-black text-white shadow-md hover:bg-[#0f9f6f]"
                    >
                        <Printer className="size-4" /> Cetak Stiker Label (PDF)
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
