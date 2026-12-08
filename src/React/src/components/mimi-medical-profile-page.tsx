import { CustomerSidebar } from '@/components/customer-sidebar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from '@/lib/link';
import {
    ArrowLeft,
    CalendarDays,
    Check,
    Clock3,
    Scissors,
    Stethoscope,
} from 'lucide-react';

type RecordTone = 'green' | 'blue';

const medicalRecords: {
    date: string;
    doctor: string;
    diagnosis: string;
    action: string;
    tone: RecordTone;
}[] = [
    {
        date: '2 Nov 2025',
        doctor: 'drh. Silvia Candra',
        diagnosis: 'Vaksinasi rabies tahunan',
        action: 'Vaksinasi',
        tone: 'green',
    },
    {
        date: '18 Mei 2025',
        doctor: 'drh. Silvia Candra',
        diagnosis: 'Pemeriksaan rutin; kondisi sehat',
        action: 'Pemeriksaan',
        tone: 'blue',
    },
    {
        date: '10 Nov 2024',
        doctor: 'drh. Raka Putra',
        diagnosis: 'Vaksinasi rabies tahunan',
        action: 'Vaksinasi',
        tone: 'green',
    },
];

const groomingRecords = [
    {
        date: '20 Agu 2026',
        service: 'Mandi dan perawatan bulu',
        note: 'Bulu disisir dan kuku dipotong',
        status: 'Selesai',
    },
    {
        date: '16 Apr 2026',
        service: 'Grooming lengkap',
        note: 'Mandi, pembersihan telinga, dan trimming',
        status: 'Selesai',
    },
    {
        date: '8 Des 2025',
        service: 'Mandi dan perawatan bulu',
        note: 'Menggunakan produk tanpa seafood',
        status: 'Selesai',
    },
];

function RecordBadge({
    children,
    tone,
}: {
    children: React.ReactNode;
    tone: 'green' | 'blue';
}) {
    return (
        <Badge
            className={`h-auto rounded-full border-0 px-2.5 py-1 text-xs font-semibold ${
                tone === 'green'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-sky-100 text-sky-800'
            }`}
        >
            {children}
        </Badge>
    );
}

export function MimiMedicalProfilePage() {
    return (
        <div className="min-h-svh bg-[#F0FDF4] text-slate-900">
            <CustomerSidebar activeItem="pets" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-6xl">
                    <Link
                        className="mb-5 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-slate-600 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        href="/client-portal/pets"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali ke Daftar Hewan
                    </Link>

                    <Card className="mb-7 overflow-hidden rounded-2xl border border-emerald-950/[0.06] bg-white p-0 shadow-sm sm:mb-8">
                        <div className="grid sm:grid-cols-[12rem_1fr]">
                            <div className="relative h-52 overflow-hidden bg-emerald-50 sm:h-full sm:min-h-56">
                                <img
                                    alt="Mimi, kucing Anggora"
                                    className="h-full w-full object-cover"
                                    src="https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=85"
                                />
                            </div>
                            <div className="flex flex-col justify-center p-5 sm:p-7">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                                        Mimi
                                    </h1>
                                    <Badge className="h-auto rounded-full border-0 bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">
                                        <Check
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                        Sehat
                                    </Badge>
                                </div>
                                <p className="mt-1 text-base font-medium text-slate-600">
                                    Kucing Anggora
                                </p>
                                <div className="mt-5 flex flex-wrap gap-x-7 gap-y-3 text-sm">
                                    <p>
                                        <span className="block text-xs text-slate-500">
                                            Berat badan
                                        </span>
                                        <span className="mt-1 block font-bold text-slate-900">
                                            4.2 kg
                                        </span>
                                    </p>
                                    <p>
                                        <span className="block text-xs text-slate-500">
                                            Alergi
                                        </span>
                                        <span className="mt-1 block font-bold text-rose-800">
                                            Seafood
                                        </span>
                                    </p>
                                    <p>
                                        <span className="block text-xs text-slate-500">
                                            Kunjungan terakhir
                                        </span>
                                        <span className="mt-1 block font-bold text-slate-900">
                                            2 November 2025
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <section aria-labelledby="history-heading">
                        <div className="mb-4">
                            <h2
                                className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl"
                                id="history-heading"
                            >
                                Riwayat perawatan Mimi
                            </h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Catatan kunjungan klinik dan salon untuk
                                membantu menjaga kesehatannya.
                            </p>
                        </div>

                        <Tabs defaultValue="medical" className="gap-4">
                            <TabsList
                                className="h-auto w-full justify-start gap-1 rounded-xl border border-emerald-950/[0.07] bg-white p-1.5 sm:w-fit"
                                variant="line"
                            >
                                <TabsTrigger
                                    className="min-h-10 justify-start rounded-lg px-4 text-sm font-semibold text-slate-600 data-active:bg-emerald-50 data-active:text-emerald-800"
                                    value="medical"
                                >
                                    <Stethoscope
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Riwayat Medis
                                </TabsTrigger>
                                <TabsTrigger
                                    className="min-h-10 justify-start rounded-lg px-4 text-sm font-semibold text-slate-600 data-active:bg-emerald-50 data-active:text-emerald-800"
                                    value="grooming"
                                >
                                    <Scissors
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Riwayat Grooming
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="medical">
                                <Card className="overflow-hidden rounded-xl border border-emerald-950/[0.06] bg-white p-0 shadow-sm">
                                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                                        <div>
                                            <h3 className="font-bold text-slate-950">
                                                Kunjungan medis
                                            </h3>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                Vaksinasi dan pemeriksaan
                                                kesehatan Mimi
                                            </p>
                                        </div>
                                        <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 sm:flex">
                                            <CalendarDays
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            3 kunjungan
                                        </span>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[680px] text-left text-sm">
                                            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                                                <tr>
                                                    <th className="px-5 py-3 sm:px-6">
                                                        Tanggal
                                                    </th>
                                                    <th className="px-5 py-3">
                                                        Dokter
                                                    </th>
                                                    <th className="px-5 py-3">
                                                        Diagnosis
                                                    </th>
                                                    <th className="px-5 py-3 sm:pr-6">
                                                        Tindakan
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {medicalRecords.map(
                                                    (record) => (
                                                        <tr
                                                            className="align-top"
                                                            key={record.date}
                                                        >
                                                            <td className="px-5 py-4 font-medium whitespace-nowrap text-slate-700 sm:px-6">
                                                                {record.date}
                                                            </td>
                                                            <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                                                                {record.doctor}
                                                            </td>
                                                            <td className="max-w-xs px-5 py-4 leading-5 text-slate-700">
                                                                {
                                                                    record.diagnosis
                                                                }
                                                            </td>
                                                            <td className="px-5 py-4 sm:pr-6">
                                                                <RecordBadge
                                                                    tone={
                                                                        record.tone
                                                                    }
                                                                >
                                                                    {
                                                                        record.action
                                                                    }
                                                                </RecordBadge>
                                                            </td>
                                                        </tr>
                                                    ),
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </Card>
                            </TabsContent>

                            <TabsContent value="grooming">
                                <Card className="overflow-hidden rounded-xl border border-emerald-950/[0.06] bg-white p-0 shadow-sm">
                                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                                        <div>
                                            <h3 className="font-bold text-slate-950">
                                                Kunjungan salon
                                            </h3>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                Perawatan kebersihan dan bulu
                                                Mimi
                                            </p>
                                        </div>
                                        <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 sm:flex">
                                            <Clock3
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            3 kunjungan
                                        </span>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[680px] text-left text-sm">
                                            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                                                <tr>
                                                    <th className="px-5 py-3 sm:px-6">
                                                        Tanggal
                                                    </th>
                                                    <th className="px-5 py-3">
                                                        Layanan
                                                    </th>
                                                    <th className="px-5 py-3">
                                                        Catatan
                                                    </th>
                                                    <th className="px-5 py-3 sm:pr-6">
                                                        Status
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {groomingRecords.map(
                                                    (record) => (
                                                        <tr
                                                            className="align-top"
                                                            key={record.date}
                                                        >
                                                            <td className="px-5 py-4 font-medium whitespace-nowrap text-slate-700 sm:px-6">
                                                                {record.date}
                                                            </td>
                                                            <td className="px-5 py-4 font-medium text-slate-800">
                                                                {record.service}
                                                            </td>
                                                            <td className="max-w-xs px-5 py-4 leading-5 text-slate-600">
                                                                {record.note}
                                                            </td>
                                                            <td className="px-5 py-4 sm:pr-6">
                                                                <RecordBadge tone="green">
                                                                    {
                                                                        record.status
                                                                    }
                                                                </RecordBadge>
                                                            </td>
                                                        </tr>
                                                    ),
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </section>
                </div>
            </main>
        </div>
    );
}
