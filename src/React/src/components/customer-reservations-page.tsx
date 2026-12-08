import { CustomerSidebar } from '@/components/customer-sidebar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import Link from '@/lib/link';
import {
    CalendarDays,
    Check,
    Clock3,
    PawPrint,
    QrCode,
    ReceiptText,
    Scissors,
    Star,
    Stethoscope,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { useRef, useState } from 'react';

type ReservationTab = 'active' | 'completed';

const completedReservations = [
    {
        id: '#RES-7102',
        service: 'Klinik Medis',
        pet: 'Milo',
        date: '12 Juni 2026',
        time: '13:00 WIB',
        status: 'Selesai',
        cost: 'Rp 250.000',
    },
    {
        id: '#RES-8642',
        service: 'Klinik Medis',
        pet: 'Milo',
        date: '18 September 2026',
        time: '13:00 WIB',
        status: 'Selesai',
        cost: 'Rp 250.000',
    },
    {
        id: '#RES-8397',
        service: 'Grooming',
        pet: 'Mimi',
        date: '20 Agustus 2026',
        time: '10:30 WIB',
        status: 'Selesai',
        cost: 'Rp 150.000',
    },
];

export function CustomerReservationsPage() {
    const [activeTab, setActiveTab] = useState<ReservationTab>('active');
    const [qrOpen, setQrOpen] = useState(false);
    const [selectedPastReservation, setSelectedPastReservation] = useState(
        completedReservations[0],
    );
    const [receiptOpen, setReceiptOpen] = useState(false);
    const [reviewOpen, setReviewOpen] = useState(false);
    const [rating, setRating] = useState(0);
    const [reviewSent, setReviewSent] = useState(false);
    const qrCanvasRef = useRef<HTMLCanvasElement>(null);

    function downloadArrivalQr() {
        const canvas = qrCanvasRef.current;
        if (!canvas) return;

        const downloadLink = document.createElement('a');
        downloadLink.href = canvas.toDataURL('image/png');
        downloadLink.download = 'tiket-kedatangan-RES-8821.png';
        downloadLink.click();
    }

    return (
        <div className="min-h-svh bg-[#EFF6FF] text-slate-900">
            <CustomerSidebar activeItem="reservations" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-5xl">
                    <header className="mb-7 flex flex-col justify-between gap-4 sm:mb-9 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-sm font-semibold text-blue-800">
                                Semua kunjungan anabul Anda
                            </p>
                            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                                Daftar Reservasi Saya
                            </h1>
                            <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                                Pantau jadwal mendatang dan lihat kembali
                                layanan yang sudah selesai.
                            </p>
                        </div>
                        <Link
                            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                            href="/client-portal/reservations/new"
                        >
                            Buat Reservasi
                        </Link>
                    </header>

                    <div
                        aria-label="Daftar reservasi"
                        className="mb-5 flex w-full gap-1 rounded-xl border border-blue-100 bg-white p-1.5 sm:w-fit"
                        role="tablist"
                    >
                        <button
                            aria-controls="active-reservations-panel"
                            aria-selected={activeTab === 'active'}
                            className={`min-h-11 flex-1 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none sm:flex-none ${
                                activeTab === 'active'
                                    ? 'bg-[#1E293B] text-white'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                            id="active-reservations-tab"
                            onClick={() => setActiveTab('active')}
                            role="tab"
                            type="button"
                        >
                            Reservasi Aktif
                            <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-xs">
                                1
                            </span>
                        </button>
                        <button
                            aria-controls="completed-reservations-panel"
                            aria-selected={activeTab === 'completed'}
                            className={`min-h-11 flex-1 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none sm:flex-none ${
                                activeTab === 'completed'
                                    ? 'bg-[#1E293B] text-white'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                            id="completed-reservations-tab"
                            onClick={() => setActiveTab('completed')}
                            role="tab"
                            type="button"
                        >
                            Riwayat Selesai
                            <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                                {completedReservations.length}
                            </span>
                        </button>
                    </div>

                    <section
                        aria-labelledby="active-reservations-tab"
                        hidden={activeTab !== 'active'}
                        id="active-reservations-panel"
                        role="tabpanel"
                        tabIndex={0}
                    >
                        <Card className="rounded-xl border border-blue-100 bg-white p-5 shadow-sm sm:p-7">
                            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
                                <div>
                                    <p className="text-xs font-semibold text-slate-500">
                                        ID Reservasi
                                    </p>
                                    <p className="mt-1 text-lg font-extrabold tracking-tight text-slate-950">
                                        #RES-8821
                                    </p>
                                </div>
                                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800">
                                    <span
                                        className="size-2 rounded-full bg-amber-500"
                                        aria-hidden="true"
                                    />
                                    Menunggu Kedatangan
                                </span>
                            </div>

                            <div className="grid gap-5 py-5 sm:grid-cols-[1fr_1fr]">
                                <div className="flex items-start gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                                        <Scissors
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">
                                            Layanan
                                        </p>
                                        <p className="mt-1 font-bold text-slate-900">
                                            Grooming
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-800">
                                        <PawPrint
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">
                                            Hewan
                                        </p>
                                        <p className="mt-1 font-bold text-slate-900">
                                            Mimi
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-800">
                                        <CalendarDays
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">
                                            Tanggal
                                        </p>
                                        <p className="mt-1 font-bold text-slate-900">
                                            20 Oktober 2026
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                                        <Clock3
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500">
                                            Jam kedatangan
                                        </p>
                                        <p className="mt-1 font-bold text-slate-900">
                                            09:00 WIB
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm leading-6 text-slate-500 sm:flex-1">
                                    Tunjukkan kode kedatangan kepada petugas
                                    saat tiba di klinik.
                                </p>
                                <div className="flex flex-col gap-2 sm:shrink-0 sm:flex-row">
                                    <Link
                                        className="inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                        href="/client-portal/tracking"
                                    >
                                        Lacak Grooming
                                    </Link>
                                    <Button
                                        className="h-11 w-full rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700 sm:w-auto sm:min-w-64"
                                        onClick={() => setQrOpen(true)}
                                        type="button"
                                    >
                                        <QrCode data-icon="inline-start" />
                                        Lihat QR Code Kedatangan
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    </section>
                    <section
                        aria-labelledby="completed-reservations-tab"
                        hidden={activeTab !== 'completed'}
                        id="completed-reservations-panel"
                        role="tabpanel"
                        tabIndex={0}
                    >
                        <div className="space-y-3">
                            {completedReservations.map((reservation) => (
                                <Card
                                    className="rounded-xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6"
                                    key={reservation.id}
                                >
                                    <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
                                        <div className="flex items-start gap-4">
                                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                                {reservation.service ===
                                                'Klinik Medis' ? (
                                                    <Stethoscope
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <Check
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </span>
                                            <div>
                                                <p className="text-xs font-semibold text-slate-500">
                                                    ID Reservasi
                                                </p>
                                                <p className="mt-1 text-lg font-extrabold tracking-tight text-slate-950">
                                                    {reservation.id}
                                                </p>
                                                <h2 className="mt-1 font-bold text-slate-900">
                                                    {reservation.service} untuk{' '}
                                                    {reservation.pet}
                                                </h2>
                                            </div>
                                        </div>
                                        <span className="ml-[3.75rem] inline-flex w-fit items-center gap-2 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-800 sm:ml-0">
                                            <span
                                                className="size-2 rounded-full bg-emerald-500"
                                                aria-hidden="true"
                                            />
                                            {reservation.status}
                                        </span>
                                    </div>
                                    <div className="flex flex-col justify-between gap-4 pt-4 sm:flex-row sm:items-center">
                                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                                            <span className="inline-flex items-center gap-2 text-slate-600">
                                                <CalendarDays
                                                    className="size-4 text-blue-700"
                                                    aria-hidden="true"
                                                />
                                                {reservation.date}
                                            </span>
                                            <span className="inline-flex items-center gap-2 text-slate-600">
                                                <Clock3
                                                    className="size-4 text-blue-700"
                                                    aria-hidden="true"
                                                />
                                                {reservation.time}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                                            <span className="text-sm font-medium text-slate-500">
                                                Biaya
                                            </span>
                                            <span className="text-base font-extrabold text-slate-950">
                                                {reservation.cost}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                                        <Button
                                            className="h-11 rounded-xl border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                            onClick={() => {
                                                setSelectedPastReservation(
                                                    reservation,
                                                );
                                                setReceiptOpen(true);
                                            }}
                                            type="button"
                                            variant="outline"
                                        >
                                            <ReceiptText data-icon="inline-start" />
                                            Lihat Nota Digital
                                        </Button>
                                        <Button
                                            className="h-11 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700"
                                            onClick={() => {
                                                setSelectedPastReservation(
                                                    reservation,
                                                );
                                                setRating(0);
                                                setReviewSent(false);
                                                setReviewOpen(true);
                                            }}
                                            type="button"
                                        >
                                            <Star data-icon="inline-start" />
                                            Ulas Layanan
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </section>
                </div>
            </main>

            <Dialog onOpenChange={setQrOpen} open={qrOpen}>
                <DialogContent
                    className="max-h-[calc(100svh-2rem)] gap-0 overflow-y-auto rounded-2xl border border-blue-100 bg-white p-0 shadow-[0_24px_80px_-24px_rgba(15,23,42,0.35)] sm:max-w-md"
                    overlayClassName="bg-[#EFF6FF]/75 supports-backdrop-filter:backdrop-blur-md"
                >
                    <div className="p-5 sm:p-7">
                        <DialogHeader className="border-b border-dashed border-slate-200 pr-8 pb-5">
                            <DialogTitle className="text-xl font-extrabold tracking-tight text-slate-950">
                                Tiket Kedatangan #RES-8821
                            </DialogTitle>
                            <DialogDescription className="mt-1 text-sm text-slate-600">
                                Simpan tiket ini dan tunjukkan saat tiba di
                                klinik.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="flex flex-col items-center py-6 text-center">
                            <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
                                <QRCodeCanvas
                                    ref={qrCanvasRef}
                                    bgColor="#FFFFFF"
                                    fgColor="#0F172A"
                                    level="M"
                                    marginSize={4}
                                    size={232}
                                    title="QR Code Tiket Kedatangan #RES-8821"
                                    value="K4PETCARE:RES-8821"
                                />
                            </div>
                            <p className="mt-4 flex items-center gap-2 text-sm font-bold text-emerald-800">
                                <QrCode className="size-4" aria-hidden="true" />
                                Tunjukkan QR Code ini kepada Kasir
                            </p>
                        </div>

                        <dl className="space-y-3 rounded-xl bg-[#EFF6FF] p-4 text-sm">
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Layanan</dt>
                                <dd className="text-right font-semibold text-slate-900">
                                    Grooming
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Hewan</dt>
                                <dd className="text-right font-semibold text-slate-900">
                                    Mimi
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Tanggal</dt>
                                <dd className="text-right font-semibold text-slate-900">
                                    20 Oktober 2026
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Jam</dt>
                                <dd className="text-right font-semibold text-slate-900">
                                    09:00 WIB
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4 border-t border-blue-200 pt-3">
                                <dt className="text-slate-500">Status</dt>
                                <dd className="font-semibold text-amber-700">
                                    Menunggu Kedatangan
                                </dd>
                            </div>
                        </dl>

                        <Button
                            className="mt-5 h-12 w-full rounded-xl bg-[#10B981] text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700"
                            onClick={downloadArrivalQr}
                            type="button"
                        >
                            <QrCode data-icon="inline-start" />
                            Unduh QR Code PNG
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog onOpenChange={setReceiptOpen} open={receiptOpen}>
                <DialogContent className="gap-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 sm:max-w-md">
                    <div className="bg-[#1E293B] px-6 py-5 text-white">
                        <DialogHeader>
                            <DialogTitle className="text-lg font-bold text-white">
                                Nota Digital
                            </DialogTitle>
                            <DialogDescription className="mt-1 text-sm text-slate-300">
                                Rincian layanan yang telah selesai.
                            </DialogDescription>
                        </DialogHeader>
                    </div>
                    <div className="p-6">
                        <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-4">
                            <div>
                                <p className="text-xs font-semibold text-slate-500">
                                    ID Reservasi
                                </p>
                                <p className="mt-1 font-extrabold text-slate-950">
                                    {selectedPastReservation.id}
                                </p>
                            </div>
                            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                                Selesai
                            </span>
                        </div>
                        <dl className="space-y-4 py-5 text-sm">
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Layanan</dt>
                                <dd className="text-right font-semibold text-slate-900">
                                    {selectedPastReservation.service}
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Hewan</dt>
                                <dd className="text-right font-semibold text-slate-900">
                                    {selectedPastReservation.pet}
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">
                                    Tanggal & jam
                                </dt>
                                <dd className="text-right font-semibold text-slate-900">
                                    {selectedPastReservation.date},{' '}
                                    {selectedPastReservation.time}
                                </dd>
                            </div>
                        </dl>
                        <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-4">
                            <span className="text-sm font-semibold text-slate-700">
                                Total biaya
                            </span>
                            <span className="text-lg font-extrabold text-slate-950">
                                {selectedPastReservation.cost}
                            </span>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <Dialog onOpenChange={setReviewOpen} open={reviewOpen}>
                <DialogContent className="gap-0 rounded-2xl border border-slate-200 bg-white p-6 sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-slate-950">
                            Ulas Layanan
                        </DialogTitle>
                        <DialogDescription className="text-sm leading-6 text-slate-600">
                            Bagaimana pengalaman {selectedPastReservation.pet}{' '}
                            menerima layanan {selectedPastReservation.service}?
                        </DialogDescription>
                    </DialogHeader>
                    {reviewSent ? (
                        <p
                            aria-live="polite"
                            className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
                            role="status"
                        >
                            Terima kasih atas penilaian Anda untuk reservasi{' '}
                            {selectedPastReservation.id}.
                        </p>
                    ) : (
                        <>
                            <div
                                aria-label="Pilih nilai ulasan"
                                className="mt-6 flex justify-center gap-2"
                            >
                                {[1, 2, 3, 4, 5].map((value) => (
                                    <button
                                        aria-label={`${value} dari 5 bintang`}
                                        aria-pressed={rating === value}
                                        className="rounded-lg p-2 text-amber-500 transition-colors hover:bg-amber-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                        key={value}
                                        onClick={() => setRating(value)}
                                        type="button"
                                    >
                                        <Star
                                            className="size-7"
                                            fill={
                                                value <= rating
                                                    ? 'currentColor'
                                                    : 'none'
                                            }
                                            aria-hidden="true"
                                        />
                                    </button>
                                ))}
                            </div>
                            <Button
                                className="mt-5 h-11 w-full rounded-xl bg-[#10B981] text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-emerald-700/50"
                                disabled={rating === 0}
                                onClick={() => setReviewSent(true)}
                                type="button"
                            >
                                Kirim Ulasan
                            </Button>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
