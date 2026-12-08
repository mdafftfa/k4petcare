import { useRouter, useSearchParams } from '@/lib/navigation';
import {
    Activity,
    AlertCircle,
    Calendar,
    CheckCircle2,
    ChevronLeft,
    Heart,
    History,
    Plus,
    Save,
    Scale,
    Stethoscope,
    Thermometer,
} from 'lucide-react';
import { Suspense, useMemo, useState } from 'react';

import { EmployeeAppShell } from '@/Pages/EmployeePortal/components/EmployeeAppShell';
import { Badge } from '@/admin-ui/badge';
import { Button } from '@/admin-ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';
import { MedicalHistoryDrawer } from './components/MedicalHistoryDrawer';

export interface PatientProfile {
    id: string;
    petName: string;
    species: 'Kucing' | 'Anjing' | 'Kelinci' | 'Burung' | 'Lainnya';
    breed: string;
    age: string;
    gender: 'Jantan' | 'Betina';
    weight: number;
    allergies: string;
    ownerName: string;
    ownerPhone: string;
    avatarColor: string;
}

const PATIENTS: Record<string, PatientProfile> = {
    'REG-2061': {
        id: 'REG-2061',
        petName: 'Mochi',
        species: 'Kucing',
        breed: 'Persian Blue',
        age: '2 Tahun 4 Bulan',
        gender: 'Jantan',
        weight: 3.2,
        allergies: 'Tidak ada alergi obat',
        ownerName: 'Budi Santoso',
        ownerPhone: '081234567890',
        avatarColor: 'bg-amber-100 text-amber-800',
    },
    'EMR-2062': {
        id: 'EMR-2062',
        petName: 'Bella',
        species: 'Anjing',
        breed: 'Golden Retriever',
        age: '3 Tahun 1 Bulan',
        gender: 'Betina',
        weight: 24.5,
        allergies: 'Alergi berat Golongan Amoxicillin / Penicillin',
        ownerName: 'Siti Rahma',
        ownerPhone: '081987654321',
        avatarColor: 'bg-rose-100 text-rose-800',
    },
    'REG-2063': {
        id: 'REG-2063',
        petName: 'Kiko',
        species: 'Kelinci',
        breed: 'Angora',
        age: '10 Bulan',
        gender: 'Jantan',
        weight: 1.8,
        allergies: 'Tidak ada alergi obat',
        ownerName: 'Dewi Lestari',
        ownerPhone: '085611223344',
        avatarColor: 'bg-sky-100 text-sky-800',
    },
    'REG-2064': {
        id: 'REG-2064',
        petName: 'Gery',
        species: 'Kucing',
        breed: 'British Shorthair',
        age: '4 Tahun',
        gender: 'Jantan',
        weight: 4.6,
        allergies: 'Hipersensitif Ivermectin',
        ownerName: 'Rudi Hadi',
        ownerPhone: '087755667788',
        avatarColor: 'bg-emerald-100 text-emerald-800',
    },
    'REG-2065': {
        id: 'REG-2065',
        petName: 'Chiko',
        species: 'Anjing',
        breed: 'Pomeranian',
        age: '1 Tahun 6 Bulan',
        gender: 'Jantan',
        weight: 4.1,
        allergies: 'Tidak ada alergi obat',
        ownerName: 'Indah Permata',
        ownerPhone: '081122334455',
        avatarColor: 'bg-violet-100 text-violet-800',
    },
};

const COMMON_DIAGNOSES = [
    'Gastroenteritis Akut',
    'Otitis Externa (Infeksi Telinga)',
    'Scabies / Sarcoptes Infection',
    'Feline Rhinotracheitis (Flu Kucing)',
    'Helminthiasis (Cacingan)',
    'Dermatitis Alergi Pinjal',
    'Vaksinasi Rutin F3 / Tricat',
];

const QUICK_ANAMNESIS = [
    'Nafsu makan menurun tajam, lemas dan pasif.',
    'Muntah berulang pasca makan, dehidrasi sedang.',
    'Gatal hebat di area kepala, sering menggaruk.',
    'Feses lembek berlendir, bau menyengat.',
    'Bersin, hidung basah berlendir, mata merah berair.',
];

const PRESET_TREATMENTS = [
    { id: 'suntik-vit', label: 'Injeksi Vitamin & Nutrisi' },
    { id: 'suntik-ab', label: 'Injeksi Antibiotik Broad-Spectrum' },
    { id: 'cairan-inf', label: 'Pemberian Cairan Infus Ringer Lactate' },
    { id: 'bersih-kup', label: 'Pembersihan Telinga & Obat Tetes Telinga' },
    { id: 'salep-kul', label: 'Pemberian Salep Kulit Antijamur/Antibiotik' },
    { id: 'vak-rut', label: 'Injeksi Vaksin F3 / Tricat Trio' },
    { id: 'obat-cac', label: 'Pemberian Obat Cacing (Drontal/Flubenol)' },
];

function MedicalRecordFormContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const patientIdFromUrl = searchParams.get('patientId') || 'REG-2061';

    // State
    const [selectedId, setSelectedId] = useState(patientIdFromUrl);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [anamnesis, setAnamnesis] = useState('');
    const [temperature, setTemperature] = useState<number | ''>('');
    const [weight, setWeight] = useState<number | ''>('');
    const [heartRate, setHeartRate] = useState<number | ''>('');
    const [mucosa, setMucosa] = useState('Merah Muda (Normal)');
    const [crt, setCrt] = useState('< 2 Detik (Normal)');
    const [diagnosis, setDiagnosis] = useState('');
    const [treatments, setTreatments] = useState<string[]>([]);
    const [customTreatment, setCustomTreatment] = useState('');
    const [notes, setNotes] = useState('');
    const [controlDate, setControlDate] = useState('');

    // Submit feedback
    const [isSaving, setIsSaving] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    // Active patient profile
    const patient = useMemo(() => {
        return PATIENTS[selectedId] || PATIENTS['REG-2061'];
    }, [selectedId]);

    // Handle pre-filling physical exam default weight from profile
    const handlePrefillWeight = () => {
        setWeight(patient.weight);
    };

    // Toggle checklist treatments
    const handleToggleTreatment = (label: string) => {
        setTreatments((prev) =>
            prev.includes(label)
                ? prev.filter((t) => t !== label)
                : [...prev, label],
        );
    };

    // Add custom treatment to checklist
    const handleAddCustomTreatment = () => {
        if (
            customTreatment.trim() &&
            !treatments.includes(customTreatment.trim())
        ) {
            setTreatments((prev) => [...prev, customTreatment.trim()]);
            setCustomTreatment('');
        }
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        // Simulate database saving
        setTimeout(() => {
            setIsSaving(false);
            setIsSaved(true);

            // Auto redirect back to doctor queue page after 2 seconds
            setTimeout(() => {
                router.push('/employee-portal/doctor/queue');
            }, 2000);
        }, 1500);
    };

    return (
        <div className="space-y-6">
            {/* Back link & success state check */}
            <div className="flex items-center justify-between">
                <Button
                    variant="ghost"
                    onClick={() => router.push('/employee-portal/doctor/queue')}
                    className="-ml-2 gap-1.5 rounded-lg font-bold text-slate-600 hover:text-slate-900"
                >
                    <ChevronLeft className="size-4" /> Kembali ke Antrean Pasien
                </Button>

                <span className="text-xs font-semibold text-slate-500">
                    ID Dokumen:{' '}
                    <span className="font-mono font-bold">
                        EMR-{patient.id}-{new Date().getFullYear()}
                    </span>
                </span>
            </div>

            {isSaved ? (
                <Card className="animate-in rounded-xl border-emerald-200 bg-emerald-50/50 py-12 text-center shadow-md duration-500 fade-in">
                    <CardContent className="space-y-4">
                        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                            <CheckCircle2 className="size-10" />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-2xl font-black text-slate-900">
                                Rekam Medis Tersimpan!
                            </h2>
                            <p className="mx-auto max-w-md text-sm text-slate-600">
                                Rekam medis untuk{' '}
                                <strong className="text-emerald-800">
                                    {patient.petName}
                                </strong>{' '}
                                telah berhasil disinkronkan ke server utama dan
                                resep obat telah diteruskan ke Apotek / Kasir.
                            </p>
                        </div>
                        <p className="text-xs text-slate-400">
                            Mengalihkan kembali ke Papan Antrean Dokter...
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <form onSubmit={handleSave} className="space-y-6">
                    {/* Header Panel: Comprehensive Patient Profile Summary */}
                    <Card className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-sm">
                        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 bg-slate-50 px-5 py-4 md:flex-row md:items-center">
                            <div>
                                <CardDescription className="text-xs font-semibold tracking-wider text-emerald-700 uppercase">
                                    Profil Pasien Klinik Hewan
                                </CardDescription>
                                <CardTitle className="mt-1 flex items-center gap-2 text-lg font-black text-slate-950">
                                    <Stethoscope className="size-5 text-emerald-600" />
                                    {patient.petName} (ID: {patient.id})
                                </CardTitle>
                            </div>

                            {/* Selector & History button to switch patient if needed */}
                            <div className="mt-2 flex w-full flex-wrap items-center gap-3 md:mt-0 md:w-auto">
                                <Button
                                    type="button"
                                    onClick={() => setIsHistoryOpen(true)}
                                    variant="outline"
                                    className="h-9 shrink-0 gap-1.5 rounded-lg border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                                >
                                    <History className="size-4 text-emerald-600" />{' '}
                                    Lihat Riwayat Medis Lampau
                                </Button>

                                <div className="flex items-center gap-2">
                                    <span className="shrink-0 text-xs font-bold text-slate-500">
                                        Ganti Pasien:
                                    </span>
                                    <select
                                        value={selectedId}
                                        onChange={(e) =>
                                            setSelectedId(e.target.value)
                                        }
                                        className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                    >
                                        {Object.values(PATIENTS).map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.petName} ({p.species} ·{' '}
                                                {p.breed})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <CardContent className="grid gap-4 p-5 md:grid-cols-2 lg:grid-cols-4">
                            <div className="flex items-center gap-3">
                                <div
                                    className={`flex size-12 shrink-0 items-center justify-center rounded-xl text-base font-extrabold ${patient.avatarColor}`}
                                >
                                    {patient.petName[0]}
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                        Spesies &amp; Ras
                                    </p>
                                    <p className="text-sm font-extrabold text-slate-900">
                                        {patient.species}
                                    </p>
                                    <p className="text-xs leading-tight font-semibold text-slate-600">
                                        {patient.breed}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                    Umur &amp; Gender
                                </p>
                                <p className="mt-1 text-sm font-extrabold text-slate-900">
                                    {patient.age}
                                </p>
                                <Badge
                                    variant="outline"
                                    className="mt-1 border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-700"
                                >
                                    {patient.gender}
                                </Badge>
                            </div>

                            <div>
                                <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                    Kontak Pemilik
                                </p>
                                <p className="mt-1 text-sm font-extrabold text-slate-900">
                                    {patient.ownerName}
                                </p>
                                <p className="text-xs font-medium text-slate-500">
                                    {patient.ownerPhone}
                                </p>
                            </div>

                            <div className="flex items-start gap-2 rounded-lg border border-rose-100 bg-rose-50/50 p-3">
                                <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold tracking-wider text-rose-700 uppercase">
                                        Alergi &amp; Kontraindikasi
                                    </p>
                                    <p
                                        className="mt-1 truncate text-xs font-bold text-rose-900"
                                        title={patient.allergies}
                                    >
                                        {patient.allergies}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Form Content: Multi-section Cards */}
                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Left Side: Anamnesis & Diagnosis */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Section 1: Anamnesis / Keluhan */}
                            <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                                <CardHeader className="flex flex-row items-center gap-2 border-b border-slate-100 p-5">
                                    <span className="flex size-6 items-center justify-center rounded-lg bg-sky-50 text-xs font-bold text-sky-600">
                                        1
                                    </span>
                                    <div>
                                        <CardTitle className="text-sm font-black text-slate-900">
                                            Anamnesis &amp; Keluhan Pemilik
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Catat riwayat keluhan dari pemilik
                                            hewan peliharaan.
                                        </CardDescription>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4 p-5">
                                    {/* Quick templates */}
                                    <div className="space-y-1.5">
                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                            Templat Cepat Keluhan:
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {QUICK_ANAMNESIS.map(
                                                (preset, index) => (
                                                    <button
                                                        key={index}
                                                        type="button"
                                                        onClick={() =>
                                                            setAnamnesis(
                                                                (prev) =>
                                                                    prev
                                                                        ? prev +
                                                                          ' ' +
                                                                          preset
                                                                        : preset,
                                                            )
                                                        }
                                                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                                                    >
                                                        + {preset.split(',')[0]}
                                                    </button>
                                                ),
                                            )}
                                        </div>
                                    </div>

                                    {/* TextArea */}
                                    <textarea
                                        required
                                        value={anamnesis}
                                        onChange={(e) =>
                                            setAnamnesis(e.target.value)
                                        }
                                        placeholder="Tulis keluhan lengkap dari pemilik hewan peliharaan di sini..."
                                        rows={4}
                                        className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm placeholder:text-slate-400 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                    />
                                </CardContent>
                            </Card>

                            {/* Section 3: Diagnosa Klinis */}
                            <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                                <CardHeader className="flex flex-row items-center gap-2 border-b border-slate-100 p-5">
                                    <span className="flex size-6 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">
                                        3
                                    </span>
                                    <div>
                                        <CardTitle className="text-sm font-black text-slate-900">
                                            Diagnosa Klinis Dokter
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Tentukan diagnosa patologis klinis
                                            utama hasil pemeriksaan.
                                        </CardDescription>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4 p-5">
                                    {/* Quick templates */}
                                    <div className="space-y-1.5">
                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                            Templat Cepat Diagnosa:
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {COMMON_DIAGNOSES.map(
                                                (diag, index) => (
                                                    <button
                                                        key={index}
                                                        type="button"
                                                        onClick={() =>
                                                            setDiagnosis(diag)
                                                        }
                                                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                                                            diagnosis === diag
                                                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                                        }`}
                                                    >
                                                        {diag}
                                                    </button>
                                                ),
                                            )}
                                        </div>
                                    </div>

                                    {/* Input field */}
                                    <Input
                                        type="text"
                                        required
                                        placeholder="Masukkan diagnosa klinis atau nama penyakit..."
                                        value={diagnosis}
                                        onChange={(e) =>
                                            setDiagnosis(e.target.value)
                                        }
                                        className="h-10 rounded-lg border-slate-200 text-sm focus-visible:ring-indigo-500"
                                    />
                                </CardContent>
                            </Card>

                            {/* Section 4: Tindakan Medis */}
                            <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                                <CardHeader className="flex flex-row items-center gap-2 border-b border-slate-100 p-5">
                                    <span className="flex size-6 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-600">
                                        4
                                    </span>
                                    <div>
                                        <CardTitle className="text-sm font-black text-slate-900">
                                            Tindakan Medis yang Diberikan
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Pilih tindakan medis terapeutik yang
                                            diaplikasikan ke pasien.
                                        </CardDescription>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4 p-5">
                                    {/* Grid options */}
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {PRESET_TREATMENTS.map((treatment) => {
                                            const isChecked =
                                                treatments.includes(
                                                    treatment.label,
                                                );
                                            return (
                                                <label
                                                    key={treatment.id}
                                                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition select-none ${
                                                        isChecked
                                                            ? 'border-emerald-200 bg-emerald-50/30 font-bold text-emerald-950'
                                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() =>
                                                            handleToggleTreatment(
                                                                treatment.label,
                                                            )
                                                        }
                                                        className="mt-0.5 size-4 cursor-pointer accent-emerald-600"
                                                    />
                                                    <span className="text-xs">
                                                        {treatment.label}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>

                                    {/* Custom item creator */}
                                    <div className="flex gap-2 border-t border-slate-100 pt-2">
                                        <Input
                                            type="text"
                                            placeholder="Tambahkan tindakan medis kustom lainnya..."
                                            value={customTreatment}
                                            onChange={(e) =>
                                                setCustomTreatment(
                                                    e.target.value,
                                                )
                                            }
                                            className="h-9 border-slate-200 text-xs"
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleAddCustomTreatment();
                                                }
                                            }}
                                        />
                                        <Button
                                            type="button"
                                            onClick={handleAddCustomTreatment}
                                            variant="outline"
                                            className="h-9 shrink-0 border-slate-200 text-xs font-bold hover:bg-slate-50"
                                        >
                                            <Plus className="size-4" /> Tambah
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Side: Physical Exams & Additional Notes */}
                        <div className="space-y-6">
                            {/* Section 2: Pemeriksaan Fisik */}
                            <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                                <CardHeader className="flex flex-row items-center gap-2 border-b border-slate-100 p-5">
                                    <span className="flex size-6 items-center justify-center rounded-lg bg-rose-50 text-xs font-bold text-rose-600">
                                        2
                                    </span>
                                    <div>
                                        <CardTitle className="text-sm font-black text-slate-900">
                                            Pemeriksaan Fisik (TTV)
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Parameter fisiologis fisik dasar
                                            pasien.
                                        </CardDescription>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4 p-5">
                                    {/* Suhu */}
                                    <div className="space-y-1.5">
                                        <label className="flex items-center justify-between text-xs font-bold text-slate-700">
                                            <span>Suhu Tubuh (°C)</span>
                                            <Thermometer className="size-3.5 text-rose-500" />
                                        </label>
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                step="0.1"
                                                required
                                                placeholder="Misal: 38.5"
                                                value={temperature}
                                                onChange={(e) =>
                                                    setTemperature(
                                                        e.target.value === ''
                                                            ? ''
                                                            : parseFloat(
                                                                  e.target
                                                                      .value,
                                                              ),
                                                    )
                                                }
                                                className="h-9 border-slate-200 pr-12 text-sm"
                                            />
                                            <span className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-slate-400">
                                                °C
                                            </span>
                                        </div>
                                        {temperature !== '' && (
                                            <p className="text-[10px] font-bold">
                                                {temperature < 37.5 ? (
                                                    <span className="text-blue-600">
                                                        Suhu Rendah (Hipotermia)
                                                    </span>
                                                ) : temperature > 39.5 ? (
                                                    <span className="text-rose-600">
                                                        Demam Tinggi
                                                        (Hipertermia)
                                                    </span>
                                                ) : (
                                                    <span className="text-emerald-600">
                                                        Normal (37.8°C - 39.2°C)
                                                    </span>
                                                )}
                                            </p>
                                        )}
                                    </div>

                                    {/* Berat Badan */}
                                    <div className="space-y-1.5">
                                        <label className="flex items-center justify-between text-xs font-bold text-slate-700">
                                            <span>Berat Badan (kg)</span>
                                            <Scale className="size-3.5 text-sky-500" />
                                        </label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    required
                                                    placeholder="Misal: 3.2"
                                                    value={weight}
                                                    onChange={(e) =>
                                                        setWeight(
                                                            e.target.value ===
                                                                ''
                                                                ? ''
                                                                : parseFloat(
                                                                      e.target
                                                                          .value,
                                                                  ),
                                                        )
                                                    }
                                                    className="h-9 border-slate-200 pr-12 text-sm"
                                                />
                                                <span className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-slate-400">
                                                    kg
                                                </span>
                                            </div>
                                            <Button
                                                type="button"
                                                onClick={handlePrefillWeight}
                                                variant="outline"
                                                className="h-9 shrink-0 border-slate-200 text-[11px] font-bold hover:bg-slate-50"
                                            >
                                                Gunakan {patient.weight}kg
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Detak Jantung */}
                                    <div className="space-y-1.5">
                                        <label className="flex items-center justify-between text-xs font-bold text-slate-700">
                                            <span>Detak Jantung (HR BPM)</span>
                                            <Heart className="size-3.5 text-rose-500" />
                                        </label>
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                placeholder="Misal: 120"
                                                required
                                                value={heartRate}
                                                onChange={(e) =>
                                                    setHeartRate(
                                                        e.target.value === ''
                                                            ? ''
                                                            : parseInt(
                                                                  e.target
                                                                      .value,
                                                              ),
                                                    )
                                                }
                                                className="h-9 border-slate-200 pr-12 text-sm"
                                            />
                                            <span className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-slate-400">
                                                BPM
                                            </span>
                                        </div>
                                    </div>

                                    {/* Selaput Lendir */}
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">
                                            Selaput Lendir / Mukosa
                                        </label>
                                        <select
                                            value={mucosa}
                                            onChange={(e) =>
                                                setMucosa(e.target.value)
                                            }
                                            className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                        >
                                            <option>Merah Muda (Normal)</option>
                                            <option>
                                                Pucat (Anemia/Dehidrasi)
                                            </option>
                                            <option>
                                                Sianosis (Kurang Oksigen)
                                            </option>
                                            <option>
                                                Ikterik (Penyakit Kuning)
                                            </option>
                                            <option>
                                                Hiperemik (Kongesti)
                                            </option>
                                        </select>
                                    </div>

                                    {/* CRT */}
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">
                                            CRT (Capillary Refill Time)
                                        </label>
                                        <select
                                            value={crt}
                                            onChange={(e) =>
                                                setCrt(e.target.value)
                                            }
                                            className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                        >
                                            <option>
                                                &lt; 2 Detik (Normal)
                                            </option>
                                            <option>
                                                &gt; 2 Detik (Syok/Dehidrasi)
                                            </option>
                                        </select>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Section 5: Catatan Tambahan & Saran */}
                            <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                                <CardHeader className="flex flex-row items-center gap-2 border-b border-slate-100 p-5">
                                    <span className="flex size-6 items-center justify-center rounded-lg bg-amber-50 text-xs font-bold text-amber-600">
                                        5
                                    </span>
                                    <div>
                                        <CardTitle className="text-sm font-black text-slate-900">
                                            Catatan &amp; Tanggal Kontrol
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Catatan diet, prognosis, atau jadwal
                                            kontrol kembali.
                                        </CardDescription>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4 p-5">
                                    {/* Date Control */}
                                    <div className="space-y-1.5">
                                        <label className="flex items-center gap-1 text-xs font-bold text-slate-700">
                                            <Calendar className="size-3.5 text-slate-400" />
                                            Jadwal Kontrol Kembali (Opsional)
                                        </label>
                                        <Input
                                            type="date"
                                            value={controlDate}
                                            onChange={(e) =>
                                                setControlDate(e.target.value)
                                            }
                                            className="h-9 border-slate-200 text-xs"
                                        />
                                    </div>

                                    {/* Notes Textarea */}
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">
                                            Rencana Terapi / Prognosis
                                        </label>
                                        <textarea
                                            value={notes}
                                            onChange={(e) =>
                                                setNotes(e.target.value)
                                            }
                                            placeholder="Misal: Hindari makanan berminyak, berikan wet food hangat, prognosis fausta..."
                                            rows={3}
                                            className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs placeholder:text-slate-400 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Form Submit & Cancel Actions */}
                    <div className="flex flex-col items-center justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                router.push('/employee-portal/doctor/queue')
                            }
                            className="h-11 w-full rounded-lg border-slate-300 text-sm font-bold text-slate-700 hover:bg-slate-100 sm:w-auto"
                        >
                            Batalkan &amp; Buang
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSaving}
                            className="h-11 w-full gap-2 rounded-lg bg-[#10B981] px-8 text-sm font-black text-white shadow-md hover:bg-[#0f9f6f] disabled:opacity-75 sm:w-auto"
                        >
                            <Save className="size-4" />
                            {isSaving
                                ? 'Menyimpan Rekam Medis...'
                                : 'Simpan Rekam Medis & Kirim Resep'}
                        </Button>
                    </div>
                </form>
            )}

            {/* Slide-over Patient Medical History Drawer */}
            <MedicalHistoryDrawer
                isOpen={isHistoryOpen}
                onClose={() => setIsHistoryOpen(false)}
                patientId={patient.id}
                petName={patient.petName}
            />
        </div>
    );
}

export default function MedicalRecordForm() {
    return (
        <EmployeeAppShell>
            <Suspense
                fallback={
                    <div className="py-12 text-center text-sm font-semibold text-slate-500">
                        <Activity className="mx-auto mb-2 size-8 animate-spin text-emerald-600" />
                        Memuat Form Rekam Medis Pasien...
                    </div>
                }
            >
                <MedicalRecordFormContent />
            </Suspense>
        </EmployeeAppShell>
    );
}
