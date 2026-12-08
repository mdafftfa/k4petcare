import { Badge } from '@/admin-ui/badge';
import { Button } from '@/admin-ui/button';
import { Card, CardContent } from '@/admin-ui/card';
import {
    Activity,
    Calendar,
    Clock,
    FileText,
    Heart,
    Pill,
    Scale,
    ShieldCheck,
    Stethoscope,
    Thermometer,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface MedicalHistoryRecord {
    id: string;
    date: string;
    doctorName: string;
    diagnosis: string;
    temperature: number;
    weight: number;
    heartRate: number;
    treatments: string[];
    prescription: {
        name: string;
        qty: string;
        instruction: string;
    }[];
    notes: string;
}

interface VaccineHistoryRecord {
    date: string;
    vaccineName: string;
    batchNo: string;
    doctorName: string;
    validUntil: string;
}

interface PatientHistoryData {
    records: MedicalHistoryRecord[];
    vaccines: VaccineHistoryRecord[];
}

const HISTORICAL_DATA: Record<string, PatientHistoryData> = {
    'REG-2061': {
        records: [
            {
                id: 'REC-1090',
                date: '15 Juni 2026',
                doctorName: 'drh. Ayu Lestari',
                diagnosis: 'Otitis Externa (Infeksi Telinga Luar)',
                temperature: 38.6,
                weight: 3.1,
                heartRate: 142,
                treatments: [
                    'Pembersihan telinga dalam',
                    'Pemberian cairan antiseptik ear flushes',
                ],
                prescription: [
                    {
                        name: 'Otopet Ear Drops',
                        qty: '1 botol',
                        instruction:
                            'Teteskan 2 tetes pada telinga sakit, 2x sehari',
                    },
                    {
                        name: 'Amoxicillin Drops 10ml',
                        qty: '1 botol',
                        instruction: 'Minum 3x sehari 0.3ml sesudah makan',
                    },
                ],
                notes: 'Telinga tampak berbau menyengat dan kemerahan. Hindari air masuk telinga selama mandi.',
            },
            {
                id: 'REC-1055',
                date: '10 Januari 2026',
                doctorName: 'drh. Ayu Lestari',
                diagnosis: 'Vaksinasi Tahunan F3 (Tricat Trio)',
                temperature: 38.4,
                weight: 2.9,
                heartRate: 135,
                treatments: [
                    'Injeksi Subkutan Vaksin F3 (Feline Rhinotracheitis, Calicivirus, Panleukopenia)',
                ],
                prescription: [],
                notes: 'Pasien dalam kondisi sehat prima, suhu normal. Jadwal vaksin F4 berikutnya Januari 2027.',
            },
            {
                id: 'REC-0982',
                date: '12 Desember 2025',
                doctorName: 'drh. Gunawan Santoso',
                diagnosis: 'Helminthiasis Ringan (Cacingan)',
                temperature: 38.2,
                weight: 2.7,
                heartRate: 130,
                treatments: ['Pemberian obat cacing oral Drontal Cat'],
                prescription: [
                    {
                        name: 'Drontal Cat Tablet',
                        qty: '1 tablet',
                        instruction:
                            'Berikan langsung 1x minum, ulangi 3 bulan lagi',
                    },
                ],
                notes: 'Perut tampak agak kembung. Disarankan rutin memberikan obat cacing tiap 3 bulan sekali.',
            },
        ],
        vaccines: [
            {
                date: '10 Januari 2026',
                vaccineName: 'Vaksin F3 (Tricat Trio)',
                batchNo: 'TC-9048-A',
                doctorName: 'drh. Ayu Lestari',
                validUntil: '10 Januari 2027',
            },
        ],
    },
    'EMR-2062': {
        records: [
            {
                id: 'REC-1112',
                date: '04 Agustus 2026',
                doctorName: 'drh. Ayu Lestari',
                diagnosis: 'Dermatitis Alergi Pinjal (Flea Allergy Dermatitis)',
                temperature: 39.1,
                weight: 23.8,
                heartRate: 110,
                treatments: [
                    'Mandi kutu medikasi antiseptik',
                    'Injeksi Dexamethasone anti-inflamasi subkutan',
                ],
                prescription: [
                    {
                        name: 'Apoquel 16mg',
                        qty: '10 tablet',
                        instruction: 'Minum 2x sehari 1/2 tablet sesudah makan',
                    },
                    {
                        name: 'Nexgard Spectra L',
                        qty: '1 chew',
                        instruction:
                            'Berikan 1 tablet kunyah, ulangi tiap bulan',
                    },
                ],
                notes: 'Menggaruk hebat di area pangkal ekor dan paha belakang hingga rontok dan terluka.',
            },
            {
                id: 'REC-0942',
                date: '20 Februari 2026',
                doctorName: 'drh. Gunawan Santoso',
                diagnosis: 'Vulnus Laceratum (Luka Sobek Cakar Kucing)',
                temperature: 38.9,
                weight: 22.5,
                heartRate: 115,
                treatments: [
                    'Pembersihan luka dengan antiseptik sterile',
                    'Penjahitan luka robek 4 simpul benang non-absorbable',
                ],
                prescription: [
                    {
                        name: 'Clindamycin 150mg',
                        qty: '14 kapsul',
                        instruction: 'Minum 2x sehari 1 kapsul sesudah makan',
                    },
                    {
                        name: 'Rimadyl 75mg (Anti-nyeri)',
                        qty: '7 tablet',
                        instruction: 'Minum 1x sehari 1 tablet sesudah makan',
                    },
                ],
                notes: 'Kontrol jahitan dalam 7 hari untuk angkat jahitan. Pastikan luka tetap kering & bersih.',
            },
        ],
        vaccines: [
            {
                date: '05 November 2025',
                vaccineName: 'Vaksin Rabies & DHPPi',
                batchNo: 'RB-2015-D',
                doctorName: 'drh. Gunawan Santoso',
                validUntil: '05 November 2026',
            },
        ],
    },
    'REG-2063': {
        records: [
            {
                id: 'REC-1044',
                date: '18 Mei 2026',
                doctorName: 'drh. Ayu Lestari',
                diagnosis: 'Scabies / Sarcoptes Infection Telinga',
                temperature: 38.5,
                weight: 1.6,
                heartRate: 240,
                treatments: [
                    'Injeksi Ivermectin subkutan dosis kelinci',
                    'Pembersihan kerak telinga',
                ],
                prescription: [
                    {
                        name: 'Salep Scadix Kelinci',
                        qty: '1 tube',
                        instruction:
                            'Oleskan tipis pada daun telinga gatal, 2x sehari',
                    },
                ],
                notes: 'Ulangi injeksi ivermectin kembali dalam 2 minggu untuk memutus siklus hidup parasit.',
            },
        ],
        vaccines: [],
    },
};

interface MedicalHistoryDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    patientId: string;
    petName: string;
}

export function MedicalHistoryDrawer({
    isOpen,
    onClose,
    patientId,
    petName,
}: MedicalHistoryDrawerProps) {
    const [activeTab, setActiveTab] = useState<
        'records' | 'vaccines' | 'prescriptions'
    >('records');

    // Retrieve patient history or default empty arrays
    const history = useMemo(() => {
        return HISTORICAL_DATA[patientId] || { records: [], vaccines: [] };
    }, [patientId]);

    // Extract all historical prescriptions
    const prescriptions = useMemo(() => {
        const list: {
            date: string;
            doctorName: string;
            diagnosis: string;
            items: MedicalHistoryRecord['prescription'];
        }[] = [];
        history.records.forEach((rec) => {
            if (rec.prescription && rec.prescription.length > 0) {
                list.push({
                    date: rec.date,
                    doctorName: rec.doctorName,
                    diagnosis: rec.diagnosis,
                    items: rec.prescription,
                });
            }
        });
        return list;
    }, [history]);

    if (!isOpen) return null;

    return (
        <>
            {/* Dark Backdrop overlay with transitions */}
            <div
                className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Right Drawer Sliding Sheet Panel */}
            <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg bg-white shadow-2xl transition-transform duration-300 ease-in-out">
                <div className="flex h-full w-full flex-col">
                    {/* Drawer Header */}
                    <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-5 py-4 text-white">
                        <div className="flex items-center gap-2">
                            <Stethoscope className="size-5 text-emerald-400" />
                            <div>
                                <h3 className="text-sm leading-tight font-extrabold">
                                    Riwayat Medis Pasien
                                </h3>
                                <p className="text-xs text-slate-400">
                                    {petName} ·{' '}
                                    <span className="font-mono font-bold text-emerald-300">
                                        {patientId}
                                    </span>
                                </p>
                            </div>
                        </div>
                        <Button
                            onClick={onClose}
                            variant="ghost"
                            className="flex size-8 shrink-0 items-center justify-center rounded-full p-0 text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                            <X className="size-5" />
                        </Button>
                    </div>

                    {/* Drawer Navigation Tabs */}
                    <div className="flex border-b border-slate-200 bg-slate-50 px-3 pt-2">
                        <button
                            onClick={() => setActiveTab('records')}
                            className={`transitionrelative flex items-center gap-1.5 px-3 pb-2 text-xs font-bold ${
                                activeTab === 'records'
                                    ? 'border-b-2 border-emerald-600 font-extrabold text-emerald-700'
                                    : 'text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            <FileText className="size-3.5" />
                            Rekam Medis ({history.records.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('vaccines')}
                            className={`relative flex items-center gap-1.5 px-3 pb-2 text-xs font-bold transition ${
                                activeTab === 'vaccines'
                                    ? 'border-b-2 border-emerald-600 font-extrabold text-emerald-700'
                                    : 'text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            <ShieldCheck className="size-3.5" />
                            Vaksinasi ({history.vaccines.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('prescriptions')}
                            className={`relative flex items-center gap-1.5 px-3 pb-2 text-xs font-bold transition ${
                                activeTab === 'prescriptions'
                                    ? 'border-b-2 border-emerald-600 font-extrabold text-emerald-700'
                                    : 'text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            <Pill className="size-3.5" />
                            Histori Resep ({prescriptions.length})
                        </button>
                    </div>

                    {/* Drawer Body Area (Scrollable) */}
                    <div className="flex-1 overflow-y-auto bg-slate-50/50 p-5">
                        {/* TAB 1: REKAM MEDIS TIMELINE */}
                        {activeTab === 'records' && (
                            <div className="space-y-6">
                                {history.records.length === 0 ? (
                                    <div className="space-y-2 py-12 text-center text-slate-400">
                                        <FileText className="mx-auto size-10 text-slate-300" />
                                        <p className="text-xs font-bold">
                                            Belum Ada Rekam Medis Lampau
                                        </p>
                                        <p className="text-[10px]">
                                            Pasien ini baru pertama kali
                                            terdaftar dalam sistem klinik kami.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="relative ml-3 space-y-6 border-l-2 border-slate-200 pl-4">
                                        {history.records.map((record) => (
                                            <div
                                                key={record.id}
                                                className="relative"
                                            >
                                                {/* Circle bullet on vertical line */}
                                                <span className="absolute top-1.5 -left-[25px] flex size-4 items-center justify-center rounded-full border-2 border-emerald-600 bg-emerald-100">
                                                    <span className="size-1.5 rounded-full bg-emerald-600" />
                                                </span>

                                                {/* Card box */}
                                                <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
                                                    {/* Card Header info */}
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <Badge className="border border-emerald-200 bg-emerald-50 text-[9px] font-bold text-emerald-800 hover:bg-emerald-50">
                                                                {record.id}
                                                            </Badge>
                                                            <h4 className="mt-1 text-xs font-extrabold text-slate-900">
                                                                {
                                                                    record.diagnosis
                                                                }
                                                            </h4>
                                                        </div>
                                                        <span className="flex shrink-0 items-center gap-1 text-[10px] font-bold text-slate-400">
                                                            <Calendar className="size-3" />{' '}
                                                            {record.date}
                                                        </span>
                                                    </div>

                                                    {/* Vital Signs Grid */}
                                                    <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-100 bg-slate-50/80 p-2 text-[10px] font-semibold text-slate-600">
                                                        <div className="flex items-center gap-1">
                                                            <Thermometer className="size-3 text-rose-500" />
                                                            <span>
                                                                Suhu:{' '}
                                                                {
                                                                    record.temperature
                                                                }{' '}
                                                                °C
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Scale className="size-3 text-sky-500" />
                                                            <span>
                                                                Berat:{' '}
                                                                {record.weight}{' '}
                                                                kg
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <Heart className="size-3 text-rose-500" />
                                                            <span>
                                                                HR:{' '}
                                                                {
                                                                    record.heartRate
                                                                }{' '}
                                                                BPM
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Applied Treatments */}
                                                    <div className="space-y-1 text-[11px]">
                                                        <p className="flex items-center gap-1 font-bold text-slate-700">
                                                            <Activity className="size-3 text-emerald-600" />{' '}
                                                            Tindakan Klinik:
                                                        </p>
                                                        <ul className="list-inside list-disc space-y-0.5 pl-1 text-slate-600">
                                                            {record.treatments.map(
                                                                (t, i) => (
                                                                    <li key={i}>
                                                                        {t}
                                                                    </li>
                                                                ),
                                                            )}
                                                        </ul>
                                                    </div>

                                                    {/* Prescribed Pharmacy Items */}
                                                    {record.prescription
                                                        .length > 0 && (
                                                        <div className="space-y-1 border-t border-dashed border-slate-100 pt-2 text-[11px]">
                                                            <p className="flex items-center gap-1 font-bold text-indigo-900">
                                                                <Pill className="size-3 text-indigo-500" />{' '}
                                                                Resep Apotek:
                                                            </p>
                                                            <div className="space-y-1 rounded border border-indigo-100/50 bg-indigo-50/40 p-2">
                                                                {record.prescription.map(
                                                                    (
                                                                        item,
                                                                        i,
                                                                    ) => (
                                                                        <div
                                                                            key={
                                                                                i
                                                                            }
                                                                            className="flex justify-between text-[10px]"
                                                                        >
                                                                            <span className="font-bold text-indigo-950">
                                                                                {
                                                                                    item.name
                                                                                }{' '}
                                                                                <span className="font-medium text-slate-500">
                                                                                    (
                                                                                    {
                                                                                        item.qty
                                                                                    }

                                                                                    )
                                                                                </span>
                                                                            </span>
                                                                            <span className="text-slate-600 italic">
                                                                                {
                                                                                    item.instruction
                                                                                }
                                                                            </span>
                                                                        </div>
                                                                    ),
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Medical Notes */}
                                                    <div className="rounded border border-slate-100/50 bg-slate-50 p-2 text-[10px] leading-relaxed text-slate-500">
                                                        <strong className="text-slate-700">
                                                            Catatan:
                                                        </strong>{' '}
                                                        "{record.notes}"
                                                    </div>

                                                    {/* Doctor Tag */}
                                                    <div className="text-right text-[10px] font-bold text-slate-400">
                                                        Pemeriksa:{' '}
                                                        <span className="text-slate-600">
                                                            {record.doctorName}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* TAB 2: VAKSINASI */}
                        {activeTab === 'vaccines' && (
                            <div className="space-y-4">
                                {history.vaccines.length === 0 ? (
                                    <div className="space-y-2 py-12 text-center text-slate-400">
                                        <ShieldCheck className="mx-auto size-10 text-slate-300" />
                                        <p className="text-xs font-bold">
                                            Belum Ada Histori Vaksinasi
                                        </p>
                                        <p className="text-[10px]">
                                            Pasien ini tidak memiliki catatan
                                            imunisasi terdaftar di database.
                                        </p>
                                    </div>
                                ) : (
                                    history.vaccines.map((v, i) => (
                                        <Card
                                            key={i}
                                            className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm"
                                        >
                                            <div className="flex items-center justify-between border-b border-emerald-100/40 bg-emerald-50/50 p-3">
                                                <span className="flex items-center gap-1.5 text-xs font-black text-emerald-950">
                                                    <ShieldCheck className="size-4 text-emerald-600" />
                                                    {v.vaccineName}
                                                </span>
                                                <Badge className="bg-emerald-600 text-[9px] font-bold text-white hover:bg-emerald-600">
                                                    Aktif / Terimunisasi
                                                </Badge>
                                            </div>
                                            <CardContent className="grid grid-cols-2 gap-3 p-4 text-[11px] text-slate-600">
                                                <div>
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                                                        Tanggal Injeksi
                                                    </p>
                                                    <p className="mt-0.5 flex items-center gap-1 font-bold text-slate-800">
                                                        <Calendar className="size-3 text-slate-400" />{' '}
                                                        {v.date}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                                                        Batch No.
                                                    </p>
                                                    <p className="mt-0.5 font-mono font-bold text-slate-800">
                                                        {v.batchNo}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                                                        Dokter Hewan
                                                    </p>
                                                    <p className="mt-0.5 font-semibold text-slate-800">
                                                        {v.doctorName}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-bold text-rose-500 uppercase">
                                                        Berlaku Sampai
                                                    </p>
                                                    <p className="mt-0.5 flex items-center gap-1 font-bold text-rose-700">
                                                        <Clock className="size-3 text-rose-500" />{' '}
                                                        {v.validUntil}
                                                    </p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))
                                )}
                            </div>
                        )}

                        {/* TAB 3: RIWAYAT RESEP */}
                        {activeTab === 'prescriptions' && (
                            <div className="space-y-4">
                                {prescriptions.length === 0 ? (
                                    <div className="space-y-2 py-12 text-center text-slate-400">
                                        <Pill className="mx-auto size-10 text-slate-300" />
                                        <p className="text-xs font-bold">
                                            Belum Ada Riwayat Resep
                                        </p>
                                        <p className="text-[10px]">
                                            Tidak ada rincian resep obat apotek
                                            yang tercatat sebelumnya.
                                        </p>
                                    </div>
                                ) : (
                                    prescriptions.map((pres, idx) => (
                                        <Card
                                            key={idx}
                                            className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm"
                                        >
                                            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 p-3 text-[10px]">
                                                <span className="font-extrabold text-slate-700">
                                                    Diagnosis: {pres.diagnosis}
                                                </span>
                                                <span className="flex shrink-0 items-center gap-1 font-bold text-slate-400">
                                                    <Calendar className="size-3" />{' '}
                                                    {pres.date}
                                                </span>
                                            </div>
                                            <CardContent className="space-y-2 p-4">
                                                {pres.items.map((item, i) => (
                                                    <div
                                                        key={i}
                                                        className="flex items-start justify-between border-b border-slate-50 pb-2 text-xs last:border-b-0 last:pb-0"
                                                    >
                                                        <div>
                                                            <p className="font-extrabold text-slate-900">
                                                                {item.name}{' '}
                                                                <span className="font-semibold text-slate-400">
                                                                    ({item.qty})
                                                                </span>
                                                            </p>
                                                            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-indigo-600">
                                                                <Activity className="size-3 text-indigo-400" />
                                                                Aturan:{' '}
                                                                {
                                                                    item.instruction
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                                <div className="border-t border-slate-100/60 pt-1 text-right text-[9px] font-bold text-slate-400">
                                                    Dokter: {pres.doctorName}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Drawer Footer Actions */}
                    <div className="flex gap-2 border-t border-slate-200 bg-slate-50 px-5 py-4">
                        <Button
                            onClick={onClose}
                            className="h-10 w-full rounded-lg bg-slate-900 text-xs font-black text-white shadow hover:bg-slate-800"
                        >
                            Tutup Panel Riwayat
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
