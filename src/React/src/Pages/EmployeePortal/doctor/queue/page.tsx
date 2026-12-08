import { useRouter } from '@/lib/navigation';
import {
    Activity,
    Check,
    CheckCircle2,
    Clock,
    Filter,
    Heart,
    ListOrdered,
    PlayCircle,
    Search,
    ShieldAlert,
    User,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { EmployeeAppShell } from '@/Pages/EmployeePortal/components/EmployeeAppShell';
import { Badge } from '@/admin-ui/badge';
import { Button } from '@/admin-ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';

export interface PatientQueueItem {
    id: string;
    petName: string;
    species: 'Kucing' | 'Anjing' | 'Kelinci' | 'Burung' | 'Lainnya';
    breed: string;
    ownerName: string;
    ownerPhone: string;
    appointmentTime: string;
    urgency: 'Regular' | 'Emergency';
    status: 'waiting' | 'examining' | 'completed';
    avatarColor: string;
    complaint: string;
    weight: number; // kg
    temperature: number; // °C
}

const INITIAL_PATIENT_QUEUE: PatientQueueItem[] = [
    {
        id: 'REG-2061',
        petName: 'Mochi',
        species: 'Kucing',
        breed: 'Persian Blue',
        ownerName: 'Budi Santoso',
        ownerPhone: '081234567890',
        appointmentTime: '08:30',
        urgency: 'Regular',
        status: 'waiting',
        avatarColor: 'bg-amber-100 text-amber-800',
        complaint:
            'Nafsu makan menurun tajam sejak 2 hari lalu, badan teraba lemas dan lesu.',
        weight: 3.2,
        temperature: 38.9,
    },
    {
        id: 'EMR-2062',
        petName: 'Bella',
        species: 'Anjing',
        breed: 'Golden Retriever',
        ownerName: 'Siti Rahma',
        ownerPhone: '081987654321',
        appointmentTime: '09:00',
        urgency: 'Emergency',
        status: 'waiting',
        avatarColor: 'bg-rose-100 text-rose-800',
        complaint:
            'Mengalami muntah darah berulang setelah tidak sengaja menelan mainan bola karet kecil.',
        weight: 24.5,
        temperature: 39.5,
    },
    {
        id: 'REG-2063',
        petName: 'Kiko',
        species: 'Kelinci',
        breed: 'Angora',
        ownerName: 'Dewi Lestari',
        ownerPhone: '085611223344',
        appointmentTime: '09:45',
        urgency: 'Regular',
        status: 'waiting',
        avatarColor: 'bg-sky-100 text-sky-800',
        complaint:
            'Gatal-gatal hebat di area daun telinga, tampak kemerahan dan bersisik putih halus.',
        weight: 1.8,
        temperature: 38.2,
    },
    {
        id: 'REG-2064',
        petName: 'Gery',
        species: 'Kucing',
        breed: 'British Shorthair',
        ownerName: 'Rudi Hadi',
        ownerPhone: '087755667788',
        appointmentTime: '10:15',
        urgency: 'Regular',
        status: 'waiting',
        avatarColor: 'bg-emerald-100 text-emerald-800',
        complaint:
            'Jadwal vaksinasi tahunan F3 / Tricat Trio dan pemberian obat cacing rutin.',
        weight: 4.6,
        temperature: 38.5,
    },
    {
        id: 'REG-2065',
        petName: 'Chiko',
        species: 'Anjing',
        breed: 'Pomeranian',
        ownerName: 'Indah Permata',
        ownerPhone: '081122334455',
        appointmentTime: '08:00',
        urgency: 'Regular',
        status: 'examining',
        avatarColor: 'bg-violet-100 text-violet-800',
        complaint:
            'Pemeriksaan telinga dalam karena tampak sering menggaruk dan berbau tidak sedap.',
        weight: 4.1,
        temperature: 38.7,
    },
    {
        id: 'REG-2066',
        petName: 'Luna',
        species: 'Kucing',
        breed: 'Domestic Shorthair',
        ownerName: 'Andi Wijaya',
        ownerPhone: '089988776655',
        appointmentTime: '07:30',
        urgency: 'Regular',
        status: 'completed',
        avatarColor: 'bg-slate-100 text-slate-800',
        complaint:
            'Kontrol pasca steril jantan hari ke-7, pemeriksaan luka jahitan.',
        weight: 3.5,
        temperature: 38.4,
    },
];

export default function DoctorQueueBoard() {
    const router = useRouter();
    const [patients, setPatients] = useState<PatientQueueItem[]>(
        INITIAL_PATIENT_QUEUE,
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [urgencyFilter, setUrgencyFilter] = useState<
        'ALL' | 'Regular' | 'Emergency'
    >('ALL');
    const [activeTab, setActiveTab] = useState<
        'waiting' | 'examining' | 'completed'
    >('waiting');

    // Custom toast feedback
    const [feedback, setFeedback] = useState<{
        message: string;
        type: 'success' | 'info';
    } | null>(null);

    const showToast = (
        message: string,
        type: 'success' | 'info' = 'success',
    ) => {
        setFeedback({ message, type });
        setTimeout(() => {
            setFeedback(null);
        }, 4000);
    };

    // Filtered patient list
    const filteredPatients = useMemo(() => {
        return patients.filter((patient) => {
            const matchesSearch =
                patient.petName
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                patient.ownerName
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                patient.breed
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                patient.id.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesUrgency =
                urgencyFilter === 'ALL' || patient.urgency === urgencyFilter;

            return matchesSearch && matchesUrgency;
        });
    }, [patients, searchQuery, urgencyFilter]);

    // Statistics
    const stats = useMemo(() => {
        const total = patients.length;
        const waiting = patients.filter((p) => p.status === 'waiting').length;
        const examining = patients.filter(
            (p) => p.status === 'examining',
        ).length;
        const completed = patients.filter(
            (p) => p.status === 'completed',
        ).length;
        const emergency = patients.filter(
            (p) => p.status === 'waiting' && p.urgency === 'Emergency',
        ).length;

        return { total, waiting, examining, completed, emergency };
    }, [patients]);

    // Current patient being examined (there should normally be 1)
    const activeExaminingPatient = useMemo(() => {
        return patients.find((p) => p.status === 'examining');
    }, [patients]);

    // Action: Call Patient / Start Exam
    const handleCallPatient = (id: string) => {
        const target = patients.find((p) => p.id === id);
        if (!target) return;

        // If there is already a patient being examined, offer warning/auto-finish or ask to finish first
        const alreadyExamining = patients.find((p) => p.status === 'examining');

        setPatients((prev) =>
            prev.map((p) => {
                // If we are calling this patient, set to examining
                if (p.id === id) {
                    return { ...p, status: 'examining' };
                }
                // If there was an active patient, we transition them back to waiting or we can auto-complete them
                if (alreadyExamining && p.id === alreadyExamining.id) {
                    return { ...p, status: 'completed' }; // auto-complete previous for simplicity
                }
                return p;
            }),
        );

        if (alreadyExamining) {
            showToast(
                `Memanggil ${target.petName}. Sesi pemeriksaan ${alreadyExamining.petName} otomatis diselesaikan.`,
                'info',
            );
        } else {
            showToast(
                `Memanggil ${target.petName} milik ${target.ownerName} ke ruang pemeriksaan.`,
                'success',
            );
        }
    };

    // Action: Finish Exam and go to medical record
    const handleStartMedicalRecord = (id: string) => {
        showToast(`Membuka Rekam Medis Digital untuk ${id}...`, 'success');
        // In a real app, this would route to /employee-portal/doctor/rekam-medis with state
        setTimeout(() => {
            router.push(`/employee-portal/doctor/rekam-medis?patientId=${id}`);
        }, 1000);
    };

    // Action: Complete examination
    const handleCompleteExam = (id: string) => {
        const target = patients.find((p) => p.id === id);
        if (!target) return;

        setPatients((prev) =>
            prev.map((p) => (p.id === id ? { ...p, status: 'completed' } : p)),
        );
        showToast(
            `Pemeriksaan ${target.petName} selesai. Rekam medis tersimpan & resep dikirim ke Apotek.`,
            'success',
        );
    };

    return (
        <EmployeeAppShell>
            <div className="space-y-6">
                {/* Floating Toast Notification */}
                {feedback && (
                    <div className="fixed right-6 bottom-6 z-50 max-w-md animate-in duration-300 slide-in-from-bottom">
                        <div
                            className={`flex items-start gap-3 rounded-xl border p-4 shadow-lg ${
                                feedback.type === 'success'
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                                    : 'border-sky-200 bg-sky-50 text-sky-950'
                            }`}
                        >
                            {feedback.type === 'success' ? (
                                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                            ) : (
                                <Activity className="mt-0.5 size-5 shrink-0 text-sky-600" />
                            )}
                            <div>
                                <p className="text-sm font-semibold">
                                    Sistem Antrean
                                </p>
                                <p className="mt-0.5 text-xs leading-relaxed opacity-90">
                                    {feedback.message}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Header Section */}
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Antrean pasien
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                            Kelola antrean klinik, panggil pasien, dan catat
                            hasil pemeriksaan.
                        </p>
                    </div>

                    <Badge
                        variant="outline"
                        className="w-fit gap-1.5 rounded-lg border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
                    >
                        <Activity className="size-3.5 text-slate-500" />
                        Data contoh
                    </Badge>
                </header>

                {/* Top Mini Stats Section */}
                <section
                    aria-label="Statistik antrean hari ini"
                    className="grid grid-cols-2 gap-4 lg:grid-cols-4"
                >
                    <Card className="rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase">
                                Antrean Aktif
                            </span>
                            <div className="rounded-lg bg-sky-50 p-1.5 text-sky-600">
                                <ListOrdered className="size-4" />
                            </div>
                        </div>
                        <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-slate-950">
                                {stats.waiting}
                            </span>
                            <span className="text-xs text-slate-500">
                                pasien menunggu
                            </span>
                        </div>
                    </Card>

                    <Card className="rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-rose-500 uppercase">
                                Gawat Darurat
                            </span>
                            <div className="animate-pulse rounded-lg bg-rose-50 p-1.5 text-rose-600">
                                <ShieldAlert className="size-4" />
                            </div>
                        </div>
                        <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-rose-600">
                                {stats.emergency}
                            </span>
                            <span className="text-xs text-slate-500">
                                perlu penanganan
                            </span>
                        </div>
                    </Card>

                    <Card className="rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-amber-500 uppercase">
                                Sedang Diperiksa
                            </span>
                            <div className="rounded-lg bg-amber-50 p-1.5 text-amber-600">
                                <Activity className="size-4" />
                            </div>
                        </div>
                        <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-amber-600">
                                {stats.examining}
                            </span>
                            <span className="text-xs text-slate-500">
                                di ruang dokter
                            </span>
                        </div>
                    </Card>

                    <Card className="rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-emerald-500 uppercase">
                                Selesai Diperiksa
                            </span>
                            <div className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
                                <CheckCircle2 className="size-4" />
                            </div>
                        </div>
                        <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-emerald-600">
                                {stats.completed}
                            </span>
                            <span className="text-xs text-slate-500">
                                pasien hari ini
                            </span>
                        </div>
                    </Card>
                </section>

                {/* Main Area: Split layout */}
                <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
                    {/* Left Column: Interactive Patient List */}
                    <div className="space-y-4">
                        {/* Filter and Search Bar Card */}
                        <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                            <CardContent className="flex flex-col items-center justify-between gap-4 p-4 md:flex-row">
                                {/* Search Field */}
                                <div className="relative w-full md:w-80">
                                    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        type="text"
                                        placeholder="Cari pasien, pemilik, atau ras..."
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        className="h-10 rounded-lg border-slate-200 pl-9 text-sm focus-visible:ring-emerald-500"
                                    />
                                </div>

                                {/* Filters */}
                                <div className="flex w-full flex-wrap items-center justify-end gap-2 md:w-auto">
                                    <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-500">
                                        <Filter className="size-3" /> Urgensi:
                                    </span>
                                    <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                                        <button
                                            onClick={() =>
                                                setUrgencyFilter('ALL')
                                            }
                                            className={`rounded-md px-3 py-1 text-xs font-medium transition-all ${
                                                urgencyFilter === 'ALL'
                                                    ? 'bg-white text-slate-900 shadow-sm'
                                                    : 'text-slate-600 hover:text-slate-950'
                                            }`}
                                        >
                                            Semua
                                        </button>
                                        <button
                                            onClick={() =>
                                                setUrgencyFilter('Emergency')
                                            }
                                            className={`rounded-md px-3 py-1 text-xs font-medium transition-all ${
                                                urgencyFilter === 'Emergency'
                                                    ? 'bg-rose-600 text-white shadow-sm'
                                                    : 'text-rose-600 hover:text-rose-950'
                                            }`}
                                        >
                                            Emergency
                                        </button>
                                        <button
                                            onClick={() =>
                                                setUrgencyFilter('Regular')
                                            }
                                            className={`rounded-md px-3 py-1 text-xs font-medium transition-all ${
                                                urgencyFilter === 'Regular'
                                                    ? 'bg-white text-slate-900 shadow-sm'
                                                    : 'text-slate-600 hover:text-slate-950'
                                            }`}
                                        >
                                            Reguler
                                        </button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* List Header Tabs */}
                        <div className="flex border-b border-slate-200">
                            <button
                                onClick={() => setActiveTab('waiting')}
                                className={`relative px-4 pb-3 text-sm font-semibold transition-all ${
                                    activeTab === 'waiting'
                                        ? 'border-b-2 border-emerald-600 text-emerald-700'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                Menunggu Antrean (
                                {
                                    filteredPatients.filter(
                                        (p) => p.status === 'waiting',
                                    ).length
                                }
                                )
                            </button>
                            <button
                                onClick={() => setActiveTab('examining')}
                                className={`relative px-4 pb-3 text-sm font-semibold transition-all ${
                                    activeTab === 'examining'
                                        ? 'border-b-2 border-emerald-600 text-emerald-700'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                Sedang Diperiksa (
                                {
                                    filteredPatients.filter(
                                        (p) => p.status === 'examining',
                                    ).length
                                }
                                )
                            </button>
                            <button
                                onClick={() => setActiveTab('completed')}
                                className={`relative px-4 pb-3 text-sm font-semibold transition-all ${
                                    activeTab === 'completed'
                                        ? 'border-b-2 border-emerald-600 text-emerald-700'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                Selesai Hari Ini (
                                {
                                    filteredPatients.filter(
                                        (p) => p.status === 'completed',
                                    ).length
                                }
                                )
                            </button>
                        </div>

                        {/* Patients List Grid */}
                        <div className="grid gap-4">
                            {filteredPatients.filter(
                                (p) => p.status === activeTab,
                            ).length === 0 ? (
                                <Card className="rounded-xl border border-dashed border-slate-200 bg-white py-12 text-center">
                                    <CardContent className="space-y-3">
                                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                                            <ListOrdered className="size-6" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm font-bold text-slate-700">
                                                Tidak Ada Antrean
                                            </p>
                                            <p className="mx-auto max-w-xs text-xs text-slate-400">
                                                Tidak ada pasien{' '}
                                                {activeTab === 'waiting'
                                                    ? 'menunggu'
                                                    : activeTab === 'examining'
                                                      ? 'sedang diperiksa'
                                                      : 'selesai'}{' '}
                                                yang cocok dengan kriteria
                                                pencarian Anda.
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                filteredPatients
                                    .filter((p) => p.status === activeTab)
                                    .map((patient) => {
                                        const isEmergency =
                                            patient.urgency === 'Emergency';
                                        return (
                                            <Card
                                                key={patient.id}
                                                className={`overflow-hidden rounded-xl border shadow-sm transition-all ${
                                                    isEmergency &&
                                                    patient.status === 'waiting'
                                                        ? 'border-rose-300 bg-rose-50/20 hover:bg-rose-50/40'
                                                        : 'border-slate-200/70 bg-white hover:bg-slate-50/50'
                                                }`}
                                            >
                                                <div className="flex flex-col items-start justify-between gap-4 p-5 md:flex-row">
                                                    {/* Pet Profile Details */}
                                                    <div className="flex items-start gap-4">
                                                        <div
                                                            className={`flex size-12 shrink-0 flex-col items-center justify-center rounded-xl text-sm font-extrabold ${patient.avatarColor}`}
                                                        >
                                                            <span>
                                                                {
                                                                    patient
                                                                        .petName[0]
                                                                }
                                                            </span>
                                                            <span className="text-[9px] font-medium tracking-tight uppercase opacity-80">
                                                                {patient.species.substring(
                                                                    0,
                                                                    3,
                                                                )}
                                                            </span>
                                                        </div>

                                                        <div className="space-y-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h3 className="text-base font-extrabold text-slate-900">
                                                                    {
                                                                        patient.petName
                                                                    }
                                                                </h3>
                                                                <Badge
                                                                    variant="outline"
                                                                    className="border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-700"
                                                                >
                                                                    {patient.id}
                                                                </Badge>

                                                                {isEmergency ? (
                                                                    <Badge className="flex animate-pulse items-center gap-1 bg-rose-600 text-[10px] font-bold text-white hover:bg-rose-600">
                                                                        <ShieldAlert className="size-3" />{' '}
                                                                        EMERGENCY
                                                                    </Badge>
                                                                ) : (
                                                                    <Badge className="border-sky-200 bg-sky-100 text-[10px] font-bold text-sky-800 hover:bg-sky-100">
                                                                        Reguler
                                                                    </Badge>
                                                                )}
                                                            </div>

                                                            <p className="text-xs font-medium text-slate-500">
                                                                {
                                                                    patient.species
                                                                }{' '}
                                                                ·{' '}
                                                                <span className="font-semibold text-slate-700">
                                                                    {
                                                                        patient.breed
                                                                    }
                                                                </span>
                                                            </p>

                                                            <p className="flex items-center gap-1.5 pt-1 text-xs text-slate-600">
                                                                <User className="size-3.5 text-slate-400" />
                                                                Pemilik:{' '}
                                                                <span className="font-semibold text-slate-900">
                                                                    {
                                                                        patient.ownerName
                                                                    }
                                                                </span>
                                                                <span className="text-slate-300">
                                                                    |
                                                                </span>
                                                                <span className="text-slate-500">
                                                                    {
                                                                        patient.ownerPhone
                                                                    }
                                                                </span>
                                                            </p>

                                                            {/* Medical complain details */}
                                                            <div className="mt-3 max-w-2xl rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                                                                <p className="text-xs font-medium text-slate-500">
                                                                    <span className="font-bold text-slate-700">
                                                                        Keluhan
                                                                        Pemilik:
                                                                    </span>{' '}
                                                                    {
                                                                        patient.complaint
                                                                    }
                                                                </p>
                                                            </div>

                                                            {/* Vital signs summary */}
                                                            <div className="flex gap-4 pt-2 text-[11px] font-medium text-slate-500">
                                                                <span>
                                                                    Berat:{' '}
                                                                    <span className="font-semibold text-slate-800">
                                                                        {
                                                                            patient.weight
                                                                        }{' '}
                                                                        kg
                                                                    </span>
                                                                </span>
                                                                <span>•</span>
                                                                <span>
                                                                    Suhu Tubuh:{' '}
                                                                    <span className="font-semibold text-slate-800">
                                                                        {
                                                                            patient.temperature
                                                                        }{' '}
                                                                        °C
                                                                    </span>
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Time and Action Panel */}
                                                    <div className="mt-2 flex w-full shrink-0 items-end justify-between gap-4 border-t pt-4 md:mt-0 md:w-auto md:flex-col md:justify-start md:border-t-0 md:pt-0">
                                                        {/* Appointment Time Badge */}
                                                        <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">
                                                            <Clock className="size-3.5 text-slate-500" />
                                                            <span>
                                                                Janji:{' '}
                                                                {
                                                                    patient.appointmentTime
                                                                }{' '}
                                                                WIB
                                                            </span>
                                                        </div>

                                                        {/* Action Button */}
                                                        {patient.status ===
                                                            'waiting' && (
                                                            <Button
                                                                onClick={() =>
                                                                    handleCallPatient(
                                                                        patient.id,
                                                                    )
                                                                }
                                                                className={`w-full gap-1.5 rounded-lg text-xs font-bold shadow-sm md:w-auto ${
                                                                    isEmergency
                                                                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                                                                        : 'bg-[#10B981] text-white hover:bg-[#0f9f6f]'
                                                                }`}
                                                            >
                                                                <PlayCircle className="size-4" />
                                                                {isEmergency
                                                                    ? 'Tangani Darurat'
                                                                    : 'Panggil Pasien / Periksa'}
                                                            </Button>
                                                        )}

                                                        {patient.status ===
                                                            'examining' && (
                                                            <div className="flex w-full flex-col gap-2 md:w-auto">
                                                                <Button
                                                                    onClick={() =>
                                                                        handleStartMedicalRecord(
                                                                            patient.id,
                                                                        )
                                                                    }
                                                                    className="w-full gap-1.5 rounded-lg bg-amber-500 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-600 md:w-auto"
                                                                >
                                                                    <Activity className="size-4 text-slate-950" />
                                                                    Tulis Rekam
                                                                    Medis
                                                                </Button>
                                                                <Button
                                                                    variant="outline"
                                                                    onClick={() =>
                                                                        handleCompleteExam(
                                                                            patient.id,
                                                                        )
                                                                    }
                                                                    className="w-full gap-1 rounded-lg border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 md:w-auto"
                                                                >
                                                                    <Check className="size-3.5 text-emerald-600" />
                                                                    Selesaikan
                                                                    Pemeriksaan
                                                                </Button>
                                                            </div>
                                                        )}

                                                        {patient.status ===
                                                            'completed' && (
                                                            <Badge className="gap-1 border-emerald-200 bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100">
                                                                <CheckCircle2 className="size-3.5 text-emerald-600" />
                                                                Selesai
                                                                Diperiksa
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </Card>
                                        );
                                    })
                            )}
                        </div>
                    </div>

                    {/* Right Column: Active Examining Sidebar Component */}
                    <div className="space-y-6">
                        {/* Active Examination Dashboard Panel */}
                        <Card className="overflow-hidden rounded-xl border border-slate-200 bg-emerald-950 text-emerald-50 shadow-md">
                            <div className="flex items-center justify-between border-b border-emerald-800 bg-emerald-900 px-4 py-3">
                                <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-300 uppercase">
                                    <Activity className="size-3 animate-pulse text-emerald-400" />
                                    Sesi Pemeriksaan Aktif
                                </span>
                                <span className="rounded bg-emerald-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                                    Klinik A
                                </span>
                            </div>
                            <CardContent className="p-5">
                                {activeExaminingPatient ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-800 font-extrabold text-emerald-100">
                                                {
                                                    activeExaminingPatient
                                                        .petName[0]
                                                }
                                            </div>
                                            <div>
                                                <h4 className="text-sm leading-tight font-extrabold text-white">
                                                    {
                                                        activeExaminingPatient.petName
                                                    }
                                                </h4>
                                                <p className="text-[11px] text-emerald-300">
                                                    {
                                                        activeExaminingPatient.species
                                                    }{' '}
                                                    ·{' '}
                                                    {
                                                        activeExaminingPatient.breed
                                                    }
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-2.5 divide-y divide-emerald-900/60 rounded-lg border border-emerald-800/40 bg-emerald-900/40 p-3 text-xs">
                                            <div className="flex justify-between pt-1">
                                                <span className="text-emerald-300">
                                                    Kode Pasien:
                                                </span>
                                                <span className="font-mono font-bold text-white">
                                                    {activeExaminingPatient.id}
                                                </span>
                                            </div>
                                            <div className="flex justify-between pt-1">
                                                <span className="text-emerald-300">
                                                    Pemilik:
                                                </span>
                                                <span className="font-semibold text-white">
                                                    {
                                                        activeExaminingPatient.ownerName
                                                    }
                                                </span>
                                            </div>
                                            <div className="flex justify-between pt-1">
                                                <span className="text-emerald-300">
                                                    Jam Masuk:
                                                </span>
                                                <span className="font-semibold text-white">
                                                    {
                                                        activeExaminingPatient.appointmentTime
                                                    }{' '}
                                                    WIB
                                                </span>
                                            </div>
                                            <div className="flex justify-between pt-1">
                                                <span className="text-emerald-300">
                                                    Suhu &amp; Berat:
                                                </span>
                                                <span className="font-semibold text-white">
                                                    {
                                                        activeExaminingPatient.temperature
                                                    }{' '}
                                                    °C /{' '}
                                                    {
                                                        activeExaminingPatient.weight
                                                    }{' '}
                                                    kg
                                                </span>
                                            </div>
                                        </div>

                                        <div className="rounded-lg border border-emerald-800/50 bg-emerald-900/60 p-2.5 text-xs">
                                            <p className="font-bold text-emerald-300">
                                                Keluhan:
                                            </p>
                                            <p className="mt-1 text-[11px] leading-normal text-emerald-100">
                                                "
                                                {
                                                    activeExaminingPatient.complaint
                                                }
                                                "
                                            </p>
                                        </div>

                                        <div className="space-y-2 pt-2">
                                            <Button
                                                onClick={() =>
                                                    handleStartMedicalRecord(
                                                        activeExaminingPatient.id,
                                                    )
                                                }
                                                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
                                            >
                                                <Heart className="size-4 fill-slate-950 text-slate-950" />
                                                Tulis Rekam Medis (EMR)
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                onClick={() =>
                                                    handleCompleteExam(
                                                        activeExaminingPatient.id,
                                                    )
                                                }
                                                className="w-full text-xs font-bold text-emerald-300 hover:bg-emerald-900/50 hover:text-emerald-100"
                                            >
                                                Selesaikan Tanpa Resep
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-3 py-8 text-center">
                                        <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-emerald-900 text-emerald-400">
                                            <Heart className="size-5" />
                                        </div>
                                        <div className="space-y-1 px-4">
                                            <p className="text-xs font-bold text-white">
                                                Belum Ada Sesi Aktif
                                            </p>
                                            <p className="text-[11px] text-emerald-300">
                                                Klik tombol "Panggil Pasien" di
                                                panel kiri untuk memulai
                                                pemeriksaan medis pasien baru.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Quick Reference Info Card */}
                        <Card className="rounded-xl border border-slate-200/70 bg-white shadow-sm">
                            <CardHeader className="border-b border-slate-100 p-4">
                                <CardTitle className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-slate-900 uppercase">
                                    <Clock className="size-4 text-emerald-600" />
                                    SOP Pelayanan Dokter
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 p-4 text-xs text-slate-600">
                                <div className="flex items-start gap-2.5">
                                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-rose-100 bg-rose-50 text-[10px] font-extrabold text-rose-700">
                                        1
                                    </span>
                                    <p className="leading-relaxed">
                                        Prioritaskan pasien bertanda{' '}
                                        <strong className="text-rose-600">
                                            EMERGENCY
                                        </strong>{' '}
                                        terlebih dahulu demi keselamatan nyawa
                                        hewan peliharaan.
                                    </p>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-sky-100 bg-sky-50 text-[10px] font-extrabold text-sky-700">
                                        2
                                    </span>
                                    <p className="leading-relaxed">
                                        Pastikan membaca rekam medis lampau
                                        hewan peliharaan di laci rekam medis
                                        sebelum memutuskan tindakan medis baru.
                                    </p>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 text-[10px] font-extrabold text-emerald-700">
                                        3
                                    </span>
                                    <p className="leading-relaxed">
                                        Setelah diagnosis selesai, resep obat
                                        apotek harus dikirim langsung via sistem
                                        agar kasir dapat menghitung total
                                        tagihan struk.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div
                    role="note"
                    className="mt-4 flex flex-col gap-1 border-t border-slate-200/70 pt-4 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between"
                >
                    <p>
                        Antrean pada halaman ini menggunakan data contoh dan
                        belum tersambung ke aplikasi pelanggan.
                    </p>
                    <p>© K4PetCare Employee Portal</p>
                </div>
            </div>
        </EmployeeAppShell>
    );
}
