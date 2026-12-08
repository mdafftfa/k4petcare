import { useRouter, useSearchParams } from '@/lib/navigation';
import {
    AlertCircle,
    Calculator,
    CheckCircle2,
    ChevronLeft,
    Info,
    Package,
    Pill,
    Plus,
    Printer,
    Scale,
    Send,
    Trash2,
    User,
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
import {
    MedicineLabelData,
    MedicineLabelModal,
} from './components/MedicineLabelModal';

// Patient Profiles
export interface PatientProfile {
    id: string;
    petName: string;
    species: 'Kucing' | 'Anjing' | 'Kelinci' | 'Burung' | 'Lainnya';
    breed: string;
    weight: number;
    allergies: string;
    ownerName: string;
}

const PATIENTS: Record<string, PatientProfile> = {
    'REG-2061': {
        id: 'REG-2061',
        petName: 'Mochi',
        species: 'Kucing',
        breed: 'Persian Blue',
        weight: 3.2,
        allergies: 'Tidak ada alergi obat',
        ownerName: 'Budi Santoso',
    },
    'EMR-2062': {
        id: 'EMR-2062',
        petName: 'Bella',
        species: 'Anjing',
        breed: 'Golden Retriever',
        weight: 24.5,
        allergies: 'Alergi berat Golongan Amoxicillin / Penicillin',
        ownerName: 'Siti Rahma',
    },
    'REG-2063': {
        id: 'REG-2063',
        petName: 'Kiko',
        species: 'Kelinci',
        breed: 'Angora',
        weight: 1.8,
        allergies: 'Tidak ada alergi obat',
        ownerName: 'Dewi Lestari',
    },
    'REG-2064': {
        id: 'REG-2064',
        petName: 'Gery',
        species: 'Kucing',
        breed: 'British Shorthair',
        weight: 4.6,
        allergies: 'Hipersensitif Ivermectin',
        ownerName: 'Rudi Hadi',
    },
    'REG-2065': {
        id: 'REG-2065',
        petName: 'Chiko',
        species: 'Anjing',
        breed: 'Pomeranian',
        weight: 4.1,
        allergies: 'Tidak ada alergi obat',
        ownerName: 'Indah Permata',
    },
};

// Stock Inventory Drugs
export interface DrugItem {
    id: string;
    name: string;
    category:
        'Antibiotik' | 'Antiparasit' | 'Antiinflamasi' | 'Suplemen' | 'Lainnya';
    stock: number;
    unit: 'Bottle' | 'Capsule' | 'Tablet' | 'Tube';
    strengthMg: number; // strength of 1 capsule/tablet/ml
    recommendedRateMgKg: number; // recommended rate in mg per kg of animal weight
    concentrationMgMl?: number; // for liquid bottles (e.g. 50mg / 1ml)
}

const DRUG_INVENTORY: DrugItem[] = [
    {
        id: 'DRG-01',
        name: 'Amoxicillin Syrup 15ml',
        category: 'Antibiotik',
        stock: 42,
        unit: 'Bottle',
        strengthMg: 50,
        concentrationMgMl: 50, // 50mg per ml
        recommendedRateMgKg: 15,
    },
    {
        id: 'DRG-02',
        name: 'Clindamycin Caps 150mg',
        category: 'Antibiotik',
        stock: 120,
        unit: 'Capsule',
        strengthMg: 150,
        recommendedRateMgKg: 11,
    },
    {
        id: 'DRG-03',
        name: 'Rimadyl Tablets 75mg (Carpofen)',
        category: 'Antiinflamasi',
        stock: 80,
        unit: 'Tablet',
        strengthMg: 75,
        recommendedRateMgKg: 4.4,
    },
    {
        id: 'DRG-04',
        name: 'Apoquel Tablets 16mg (Oclacitinib)',
        category: 'Lainnya',
        stock: 35,
        unit: 'Tablet',
        strengthMg: 16,
        recommendedRateMgKg: 0.5,
    },
    {
        id: 'DRG-05',
        name: 'Drontal Cat Dewormer',
        category: 'Antiparasit',
        stock: 60,
        unit: 'Tablet',
        strengthMg: 230, // Pyrantel + Praziquantel strength
        recommendedRateMgKg: 57.5, // 1 tablet per 4kg (equals roughly 57.5mg per kg)
    },
    {
        id: 'DRG-06',
        name: 'Ketoconazole Cream 2%',
        category: 'Lainnya',
        stock: 25,
        unit: 'Tube',
        strengthMg: 20,
        recommendedRateMgKg: 0, // local application
    },
    {
        id: 'DRG-07',
        name: 'Metronidazole Syrup 120ml',
        category: 'Antibiotik',
        stock: 18,
        unit: 'Bottle',
        strengthMg: 25,
        concentrationMgMl: 25, // 125mg per 5ml (25mg/ml)
        recommendedRateMgKg: 20,
    },
];

interface PrescribedItem {
    drugId: string;
    name: string;
    unit: string;
    calculatedDoseMg: number;
    calculatedQty: number; // count in Capsule/Tablet/ml
    frequency: string; // e.g. 3x Sehari
    relationToFood: string; // e.g. Sesudah Makan
    durationDays: number;
    notes: string;
}

function PrescriptionManagementContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const patientIdFromUrl = searchParams.get('patientId') || 'REG-2061';

    // States
    const [selectedId, setSelectedId] = useState(patientIdFromUrl);
    const [selectedDrugId, setSelectedDrugId] = useState<string>(
        DRUG_INVENTORY[0].id,
    );
    const [animalWeight, setAnimalWeight] = useState<number | ''>('');
    const [prescriptionList, setPrescriptionList] = useState<PrescribedItem[]>(
        [],
    );

    // Modal label states
    const [activeLabelData, setActiveLabelData] =
        useState<MedicineLabelData | null>(null);
    const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);

    // Single form states
    const [frequency, setFrequency] = useState('2x Sehari');
    const [relationToFood, setRelationToFood] = useState('Sesudah Makan');
    const [durationDays, setDurationDays] = useState<number>(5);
    const [customNotes, setCustomNotes] = useState('');

    // Sending status
    const [isSending, setIsSending] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);

    // Active patient
    const patient = useMemo(() => {
        return PATIENTS[selectedId] || PATIENTS['REG-2061'];
    }, [selectedId]);

    // Active drug
    const selectedDrug = useMemo(() => {
        return (
            DRUG_INVENTORY.find((d) => d.id === selectedDrugId) ||
            DRUG_INVENTORY[0]
        );
    }, [selectedDrugId]);

    // Set patient weight as default weight when patient changes
    useState(() => {
        setAnimalWeight(patient.weight);
    });

    const handlePatientChange = (id: string) => {
        setSelectedId(id);
        const targetPatient = PATIENTS[id];
        if (targetPatient) {
            setAnimalWeight(targetPatient.weight);
        }
    };

    // Math calculator engine
    const calculatorResults = useMemo(() => {
        const weightVal = typeof animalWeight === 'number' ? animalWeight : 0;
        if (weightVal <= 0 || selectedDrug.recommendedRateMgKg === 0) {
            return { requiredMg: 0, qty: 1 };
        }

        const requiredMg = weightVal * selectedDrug.recommendedRateMgKg;
        let qty = 1;

        if (selectedDrug.unit === 'Bottle' && selectedDrug.concentrationMgMl) {
            // Liquid: Required ml per dose = Required Mg / concentrationMgMl
            qty = parseFloat(
                (requiredMg / selectedDrug.concentrationMgMl).toFixed(1),
            );
        } else {
            // Solid: Required tablet count = Required Mg / strengthMg
            qty = parseFloat((requiredMg / selectedDrug.strengthMg).toFixed(1));
            if (qty < 0.25) qty = 0.25;
            else if (qty < 0.5 && qty > 0.25) qty = 0.5;
        }

        return { requiredMg: Math.round(requiredMg), qty };
    }, [animalWeight, selectedDrug]);

    // Add drug to active prescription cart
    const handleAddToPrescription = () => {
        const exists = prescriptionList.find(
            (p) => p.drugId === selectedDrug.id,
        );
        if (exists) {
            setFeedback(
                `Obat "${selectedDrug.name}" sudah ditambahkan di keranjang resep.`,
            );
            setTimeout(() => setFeedback(null), 3000);
            return;
        }

        const qtyMultiplier = frequency.includes('3x')
            ? 3
            : frequency.includes('2x')
              ? 2
              : 1;
        const totalQtyNeeded = Math.ceil(
            calculatorResults.qty * qtyMultiplier * durationDays,
        );

        const newItem: PrescribedItem = {
            drugId: selectedDrug.id,
            name: selectedDrug.name,
            unit: selectedDrug.unit,
            calculatedDoseMg: calculatorResults.requiredMg,
            calculatedQty: totalQtyNeeded, // total count of solid/liquid needed
            frequency,
            relationToFood,
            durationDays,
            notes: customNotes || 'Gunakan sesuai petunjuk dokter hewan.',
        };

        setPrescriptionList((prev) => [...prev, newItem]);
        setCustomNotes(''); // clear note
        setFeedback(`Berhasil menambahkan ${selectedDrug.name} ke resep.`);
        setTimeout(() => setFeedback(null), 3000);
    };

    // Remove drug from active list
    const handleRemoveItem = (drugId: string) => {
        setPrescriptionList((prev) => prev.filter((p) => p.drugId !== drugId));
    };

    // Open medicine label modal
    const handleOpenLabelModal = (item: PrescribedItem) => {
        const datePrepared = new Date().toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
        const sixMonthsLater = new Date();
        sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);
        const expiryDate = sixMonthsLater.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });

        // Format instruction: e.g. "3x Sehari 1 Tablet Sesudah Makan"
        const dosageQty =
            selectedDrug.unit === 'Bottle'
                ? '1 sendok takar'
                : `1 ${item.unit}`;
        const instructionText = `${item.frequency} ${dosageQty} ${item.relationToFood}`;

        setActiveLabelData({
            petName: patient.petName,
            species: patient.species,
            ownerName: patient.ownerName,
            drugName: item.name,
            qty: item.calculatedQty,
            unit: item.unit,
            instruction: instructionText,
            doctorName: 'drh. Ayu Lestari',
            datePrepared,
            expiryDate,
        });
        setIsLabelModalOpen(true);
    };

    // Send prescription
    const handleSendPrescription = () => {
        setIsSending(true);
        setTimeout(() => {
            setIsSending(false);
            setIsSuccess(true);
            setTimeout(() => {
                setIsSuccess(false);
                setPrescriptionList([]); // clear list
                router.push('/employee-portal/doctor/queue'); // redirect
            }, 2500);
        }, 1800);
    };

    return (
        <div className="space-y-6">
            {/* Header Back Button */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                    variant="ghost"
                    onClick={() => router.push('/employee-portal/doctor/queue')}
                    className="-ml-2 gap-1.5 rounded-lg font-bold text-slate-600 hover:text-slate-900"
                >
                    <ChevronLeft className="size-4" /> Kembali ke Antrean Pasien
                </Button>
                <Badge
                    variant="outline"
                    className="border-slate-200 bg-white px-2.5 py-1 text-slate-600"
                >
                    Modul Apotek Utama
                </Badge>
            </div>

            {isSuccess ? (
                <Card className="animate-in rounded-xl border-emerald-200 bg-emerald-50/50 py-12 text-center shadow-md duration-500 fade-in">
                    <CardContent className="space-y-4">
                        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                            <CheckCircle2 className="size-10" />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-2xl font-black text-slate-900">
                                Resep Berhasil Terkirim!
                            </h2>
                            <p className="mx-auto max-w-md text-sm text-slate-600">
                                Daftar resep obat untuk{' '}
                                <strong className="text-emerald-800">
                                    {patient.petName}
                                </strong>{' '}
                                telah diteruskan secara elektronik ke **POS
                                Kasir** &amp; **Apotek**. Tagihan apotek
                                otomatis terhitung.
                            </p>
                        </div>
                        <p className="text-xs text-slate-400">
                            Kembali ke Dashboard Antrean Dokter...
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Left Block: Selector & Calculator Form */}
                    <div className="space-y-6 lg:col-span-7">
                        {/* 1. Patient Picker & Profile Summary */}
                        <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
                                <div>
                                    <CardTitle className="flex items-center gap-1.5 text-sm font-black text-slate-900">
                                        <User className="size-4 text-emerald-600" />
                                        Hubungkan ke Pasien Klinik
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Tentukan penerima resep obat.
                                    </CardDescription>
                                </div>

                                <select
                                    value={selectedId}
                                    onChange={(e) =>
                                        handlePatientChange(e.target.value)
                                    }
                                    className="h-9 w-48 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                >
                                    {Object.values(PATIENTS).map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.petName} ({p.species} · {p.breed}
                                            )
                                        </option>
                                    ))}
                                </select>
                            </CardHeader>

                            <CardContent className="grid gap-3 bg-slate-50/50 p-5 text-xs sm:grid-cols-3">
                                <div className="space-y-1">
                                    <p className="text-[9px] font-bold tracking-wide text-slate-400 uppercase">
                                        Nama Hewan &amp; Ras
                                    </p>
                                    <p className="font-extrabold text-slate-800">
                                        {patient.petName} ({patient.breed})
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[9px] font-bold tracking-wide text-slate-400 uppercase">
                                        Alergi Terdaftar
                                    </p>
                                    <p
                                        className={`font-extrabold ${patient.allergies.includes('Alergi') ? 'text-rose-600' : 'text-emerald-700'}`}
                                    >
                                        {patient.allergies}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[9px] font-bold tracking-wide text-slate-400 uppercase">
                                        Berat Badan (Pre-filled)
                                    </p>
                                    <p className="flex items-center gap-1 font-extrabold text-slate-800">
                                        <Scale className="size-3.5 text-sky-500" />{' '}
                                        {patient.weight} kg
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* 2. Dosage Calculator & Selector Form */}
                        <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                            <CardHeader className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
                                <div className="flex items-center gap-2">
                                    <span className="flex size-6 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-600">
                                        <Calculator className="size-3.5" />
                                    </span>
                                    <div>
                                        <CardTitle className="text-sm font-black text-slate-900">
                                            Kalkulator Dosis &amp; Pembuat Resep
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Pilih obat dari inventaris dan
                                            sistem akan menghitung dosis ideal.
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4 p-5">
                                {/* Drug Picker */}
                                <div className="space-y-1.5">
                                    <label className="flex items-center gap-1 text-xs font-bold text-slate-700">
                                        <Pill className="size-3.5 text-slate-400" />
                                        Pilih Obat Inventaris (Sinkronisasi
                                        Petshop)
                                    </label>
                                    <select
                                        value={selectedDrugId}
                                        onChange={(e) =>
                                            setSelectedDrugId(e.target.value)
                                        }
                                        className="h-10 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                    >
                                        {DRUG_INVENTORY.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.name} (Stok: {d.stock}{' '}
                                                {d.unit} · {d.category})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Weight Input & Recommended Guide */}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <label className="flex items-center gap-1 text-xs font-bold text-slate-700">
                                            <Scale className="size-3.5 text-slate-400" />
                                            Berat Badan Hewan Aktual (kg)
                                        </label>
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                step="0.1"
                                                value={animalWeight}
                                                onChange={(e) =>
                                                    setAnimalWeight(
                                                        e.target.value === ''
                                                            ? ''
                                                            : parseFloat(
                                                                  e.target
                                                                      .value,
                                                              ),
                                                    )
                                                }
                                                className="h-10 border-slate-200 pr-12 text-sm font-bold"
                                            />
                                            <span className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-slate-400">
                                                kg
                                            </span>
                                        </div>
                                    </div>

                                    {/* Recommendation rate info box */}
                                    <div className="flex flex-col justify-center rounded-lg border border-slate-200/60 bg-slate-50 p-3">
                                        <p className="text-[9px] font-bold text-slate-400 uppercase">
                                            Rekomendasi Dosis Klinis
                                        </p>
                                        <p className="mt-1 text-xs font-extrabold text-slate-700">
                                            {selectedDrug.recommendedRateMgKg >
                                            0 ? (
                                                <span>
                                                    {
                                                        selectedDrug.recommendedRateMgKg
                                                    }{' '}
                                                    mg / kg BB
                                                </span>
                                            ) : (
                                                <span>
                                                    Aplikasi Lokal (Tidak
                                                    Berbasis BB)
                                                </span>
                                            )}
                                        </p>
                                        <p className="mt-0.5 text-[10px] leading-tight text-slate-500">
                                            Sediaan: 1 {selectedDrug.unit} ={' '}
                                            {selectedDrug.strengthMg} mg
                                            kekuatan zat aktif.
                                        </p>
                                    </div>
                                </div>

                                {/* Dose Calculation output widget */}
                                <div className="space-y-3 rounded-xl border border-emerald-800 bg-emerald-950 p-4 text-emerald-100 shadow-inner">
                                    <div className="flex items-center justify-between border-b border-emerald-900 pb-2 text-xs">
                                        <span className="flex items-center gap-1.5 text-[9px] font-semibold tracking-wide text-emerald-300 uppercase">
                                            <Calculator className="size-3" />
                                            Hasil Kalkulator Dosis Otomatis
                                        </span>
                                        <Badge className="border-none bg-emerald-800 text-[9px] font-bold text-emerald-200">
                                            Akurasi Tinggi
                                        </Badge>
                                    </div>

                                    <div className="flex flex-col items-baseline gap-2 sm:flex-row sm:justify-between">
                                        <div>
                                            <p className="text-[10px] text-emerald-300">
                                                Kebutuhan per dosis minum:
                                            </p>
                                            <p className="mt-0.5 text-lg font-black text-white">
                                                {calculatorResults.requiredMg}{' '}
                                                <span className="text-xs font-normal text-emerald-300">
                                                    mg zat aktif
                                                </span>
                                            </p>
                                        </div>

                                        <div className="sm:text-right">
                                            <p className="text-[10px] text-emerald-300">
                                                Saran takaran minum (Bulatan):
                                            </p>
                                            <p className="mt-0.5 text-lg font-black text-amber-300">
                                                {calculatorResults.qty}{' '}
                                                <span className="text-xs font-bold text-emerald-100">
                                                    {selectedDrug.unit ===
                                                    'Bottle'
                                                        ? 'ml cairan syrup'
                                                        : selectedDrug.unit}
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    <p className="flex items-start gap-1 text-[10px] leading-normal text-emerald-200 opacity-80">
                                        <Info className="mt-0.5 size-3 shrink-0 text-emerald-300" />
                                        Formula: (Berat badan{' '}
                                        {animalWeight || 0} kg ×{' '}
                                        {selectedDrug.recommendedRateMgKg}{' '}
                                        mg/kg) dibagi {selectedDrug.strengthMg}{' '}
                                        mg sediaan obat.
                                    </p>
                                </div>

                                {/* Frequency & duration selectors */}
                                <div className="grid gap-4 sm:grid-cols-3">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">
                                            Aturan Minum / Frekuensi
                                        </label>
                                        <select
                                            value={frequency}
                                            onChange={(e) =>
                                                setFrequency(e.target.value)
                                            }
                                            className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                        >
                                            <option>1x Sehari</option>
                                            <option>2x Sehari</option>
                                            <option>3x Sehari</option>
                                            <option>4x Sehari</option>
                                            <option>Tiap 12 Jam</option>
                                            <option>
                                                Sesuai Kebutuhan (PRN)
                                            </option>
                                        </select>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">
                                            Aturan Makan
                                        </label>
                                        <select
                                            value={relationToFood}
                                            onChange={(e) =>
                                                setRelationToFood(
                                                    e.target.value,
                                                )
                                            }
                                            className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                        >
                                            <option>Sesudah Makan</option>
                                            <option>Sebelum Makan</option>
                                            <option>Bersama Makanan</option>
                                            <option>
                                                Aplikasi Luar (Salep)
                                            </option>
                                        </select>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-700">
                                            Durasi Terapi (Hari)
                                        </label>
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                min="1"
                                                value={durationDays}
                                                onChange={(e) =>
                                                    setDurationDays(
                                                        parseInt(
                                                            e.target.value,
                                                        ) || 1,
                                                    )
                                                }
                                                className="h-9 border-slate-200 text-xs font-bold"
                                            />
                                            <span className="absolute top-1/2 right-3 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                                                Hari
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Additional notes */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-700">
                                        Instruksi Tambahan Dokter (Opsional)
                                    </label>
                                    <textarea
                                        value={customNotes}
                                        onChange={(e) =>
                                            setCustomNotes(e.target.value)
                                        }
                                        placeholder="Misal: Kocok dahulu sebelum diminum, simpan di dalam kulkas..."
                                        rows={2}
                                        className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs placeholder:text-slate-400 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                                    />
                                </div>

                                {/* Add to list trigger */}
                                <Button
                                    type="button"
                                    onClick={handleAddToPrescription}
                                    className="h-10 w-full gap-1.5 rounded-lg bg-[#10B981] text-xs font-extrabold text-white shadow-sm hover:bg-[#0f9f6f]"
                                >
                                    <Plus className="size-4" /> Masukkan ke
                                    Daftar Resep Pasien
                                </Button>

                                {feedback && (
                                    <p className="animate-pulse rounded border border-amber-100 bg-amber-50 p-2 text-center text-xs font-bold text-amber-700">
                                        {feedback}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Block: Shopping Cart active prescription list & send triggers */}
                    <div className="space-y-6 lg:col-span-5">
                        {/* Active prescription cart */}
                        <Card className="flex h-full min-h-[480px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-900 text-slate-50 shadow-md">
                            {/* Header card panel */}
                            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3.5">
                                <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-400 uppercase">
                                    <Pill className="size-3.5 text-emerald-400" />
                                    Struk Elektronik Resep
                                </span>
                                <Badge
                                    variant="outline"
                                    className="border-emerald-900/60 bg-emerald-950/40 text-[10px] text-emerald-300"
                                >
                                    {prescriptionList.length} Item Resep
                                </Badge>
                            </div>

                            {/* Cart Items list */}
                            <div className="flex-1 space-y-4 overflow-y-auto p-5">
                                {prescriptionList.length === 0 ? (
                                    <div className="space-y-3 py-16 text-center text-slate-400">
                                        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-800 text-slate-500">
                                            <Pill className="size-6" />
                                        </div>
                                        <div className="space-y-1 px-4">
                                            <p className="text-xs font-bold text-white">
                                                Keranjang Resep Kosong
                                            </p>
                                            <p className="text-[10px] leading-normal text-slate-500">
                                                Belum ada obat yang dimasukkan.
                                                Pilih obat dan gunakan
                                                kalkulator dosis di kiri untuk
                                                menyusun resep.
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    prescriptionList.map((item) => {
                                        const matchedDrug = DRUG_INVENTORY.find(
                                            (d) => d.id === item.drugId,
                                        );
                                        const isLowStock = matchedDrug
                                            ? matchedDrug.stock <
                                              item.calculatedQty
                                            : false;

                                        return (
                                            <div
                                                key={item.drugId}
                                                className={`relative space-y-2 rounded-lg border bg-slate-800/60 p-3.5 transition ${
                                                    isLowStock
                                                        ? 'border-rose-800 bg-rose-950/20'
                                                        : 'border-slate-800'
                                                }`}
                                            >
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <h4 className="text-xs font-black text-white">
                                                            {item.name}
                                                        </h4>
                                                        <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                                                            Dosis hitung:{' '}
                                                            {
                                                                item.calculatedDoseMg
                                                            }{' '}
                                                            mg per minum
                                                        </p>
                                                    </div>

                                                    <div className="flex shrink-0 items-center gap-1">
                                                        <Button
                                                            type="button"
                                                            onClick={() =>
                                                                handleOpenLabelModal(
                                                                    item,
                                                                )
                                                            }
                                                            variant="ghost"
                                                            className="size-7 rounded p-0 text-slate-400 hover:bg-slate-800 hover:text-emerald-400"
                                                            title="Cetak Label Stiker"
                                                        >
                                                            <Printer className="size-3.5" />
                                                        </Button>
                                                        <Button
                                                            onClick={() =>
                                                                handleRemoveItem(
                                                                    item.drugId,
                                                                )
                                                            }
                                                            variant="ghost"
                                                            className="size-7 rounded p-0 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                                                            title="Hapus Obat"
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </Button>
                                                    </div>
                                                </div>

                                                {/* Prescribed details */}
                                                <div className="grid grid-cols-2 gap-2 rounded border border-slate-800/80 bg-slate-900/60 p-2 text-[10px]">
                                                    <div>
                                                        <p className="text-slate-500">
                                                            Aturan Minum:
                                                        </p>
                                                        <p className="font-extrabold text-emerald-400">
                                                            {item.frequency}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-slate-500">
                                                            Aturan Makan:
                                                        </p>
                                                        <p className="font-extrabold text-slate-200">
                                                            {
                                                                item.relationToFood
                                                            }
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-slate-500">
                                                            Durasi:
                                                        </p>
                                                        <p className="font-extrabold text-slate-200">
                                                            {item.durationDays}{' '}
                                                            Hari
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-slate-500">
                                                            Jumlah Total:
                                                        </p>
                                                        <p className="font-extrabold text-amber-300">
                                                            {item.calculatedQty}{' '}
                                                            {item.unit ===
                                                            'Bottle'
                                                                ? 'Bottle'
                                                                : item.unit ===
                                                                    'Capsule'
                                                                  ? 'Cap'
                                                                  : item.unit ===
                                                                      'Tablet'
                                                                    ? 'Tab'
                                                                    : 'Pcs'}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Stock alert warning */}
                                                {isLowStock && (
                                                    <div className="mt-1.5 flex items-start gap-1.5 rounded border border-rose-900/50 bg-rose-950/40 p-1.5 text-[9px] font-bold text-rose-400">
                                                        <AlertCircle className="mt-0.5 size-3 shrink-0 text-rose-500" />
                                                        <span>
                                                            Stok tidak cukup!
                                                            Tersedia{' '}
                                                            {matchedDrug?.stock}{' '}
                                                            item. Sesuaikan
                                                            durasi/resep.
                                                        </span>
                                                    </div>
                                                )}

                                                <p className="text-[9px] text-slate-400 italic">
                                                    "{item.notes}"
                                                </p>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            {/* Cart Footer */}
                            <div className="space-y-4 border-t border-slate-800 bg-slate-950 p-5">
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">
                                            Penerima Resep:
                                        </span>
                                        <span className="font-bold text-white">
                                            {patient.petName} (Milik:{' '}
                                            {patient.ownerName})
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">
                                            Kode Antrean:
                                        </span>
                                        <span className="font-mono font-bold text-emerald-400">
                                            {patient.id}
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    onClick={handleSendPrescription}
                                    disabled={
                                        prescriptionList.length === 0 ||
                                        isSending ||
                                        prescriptionList.some((p) => {
                                            const matchedDrug =
                                                DRUG_INVENTORY.find(
                                                    (d) => d.id === p.drugId,
                                                );
                                            return matchedDrug
                                                ? matchedDrug.stock <
                                                      p.calculatedQty
                                                : false;
                                        })
                                    }
                                    className="h-11 w-full gap-2 rounded-lg bg-[#10B981] text-xs font-black text-white shadow-md hover:bg-[#0f9f6f] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Send className="size-4" />
                                    {isSending
                                        ? 'Mengirimkan Resep...'
                                        : 'Kirim Resep ke Apotek/Kasir'}
                                </Button>
                            </div>
                        </Card>

                        {/* SOP reminder widget */}
                        <Card className="space-y-2 rounded-xl border border-slate-200/70 bg-white p-4 text-[11px] text-slate-600 shadow-sm">
                            <p className="flex items-center gap-1 font-bold text-slate-900">
                                <Package className="size-3.5 text-emerald-600" />
                                Catatan Terintegrasi Petshop:
                            </p>
                            <p className="leading-relaxed">
                                Stok obat di modul ini disinkronisasikan 100%
                                dengan Katalog Produk Petshop. Pengurangan stok
                                akan dieksekusi secara otomatis oleh sistem POS
                                Kasir saat pelanggan melakukan pelunasan tagihan
                                klinik.
                            </p>
                        </Card>
                    </div>
                </div>
            )}

            {/* Floating Medicine Sticker Label Modal */}
            <MedicineLabelModal
                isOpen={isLabelModalOpen}
                onClose={() => setIsLabelModalOpen(false)}
                labelData={activeLabelData}
            />
        </div>
    );
}

export default function PrescriptionManagement() {
    return (
        <EmployeeAppShell>
            <Suspense
                fallback={
                    <div className="py-12 text-center text-sm font-semibold text-slate-500">
                        <Pill className="mx-auto mb-2 size-8 animate-spin text-emerald-600" />
                        Memuat Panel Manajemen Resep Obat...
                    </div>
                }
            >
                <PrescriptionManagementContent />
            </Suspense>
        </EmployeeAppShell>
    );
}
