import { CustomerSidebar } from '@/components/customer-sidebar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Link from '@/lib/link';
import { useRouter } from '@/lib/navigation';
import { ArrowLeft, Check, ChevronRight, Plus, Weight } from 'lucide-react';
import { useState, type FormEvent } from 'react';

const steps = ['Pilih Layanan', 'Pilih Hewan', 'Jadwal', 'Konfirmasi'];

const pets = [
    {
        id: 'mimi',
        name: 'Mimi',
        species: 'Kucing',
        breed: 'Anggora',
        weight: '4.5 kg',
        image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=300&q=80',
        imageAlt: 'Kucing Anggora bernama Mimi',
    },
    {
        id: 'milo',
        name: 'Milo',
        species: 'Anjing',
        breed: 'Golden Retriever',
        weight: '12.5 kg',
        image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=300&q=80',
        imageAlt: 'Anjing Golden Retriever bernama Milo',
    },
];

const serviceNames: Record<string, string> = {
    grooming: 'Grooming',
    'klinik-medis': 'Klinik Medis',
    'pet-hotel': 'Pet Hotel',
};

type CustomerReservationPetPageProps = {
    serviceId: string;
    petId: string;
};

export function CustomerReservationPetPage({
    serviceId,
    petId,
}: CustomerReservationPetPageProps) {
    const [selectedPet, setSelectedPet] = useState(petId);
    const router = useRouter();
    const serviceName = serviceNames[serviceId];
    const serviceQuery = serviceName
        ? `?service=${encodeURIComponent(serviceId)}`
        : '';

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const pet = pets.find((item) => item.id === selectedPet);
        if (!pet) return;

        const params = new URLSearchParams();
        if (serviceId) params.set('service', serviceId);
        params.set('pet', pet.id);
        router.push(
            `/client-portal/reservations/new/schedule?${params.toString()}`,
        );
    }

    return (
        <div className="min-h-svh bg-[#EFF6FF] text-slate-900">
            <CustomerSidebar activeItem="reservations" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-5xl">
                    <header className="mb-7 sm:mb-9">
                        <p className="text-sm font-semibold text-blue-800">
                            {serviceName
                                ? `Layanan dipilih: ${serviceName}`
                                : 'Reservasi perawatan anabul'}
                        </p>
                        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Buat Reservasi
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                            Pilih hewan yang akan menerima layanan dan tambahkan
                            catatan untuk tim kami.
                        </p>
                    </header>

                    <Card className="mb-7 rounded-xl border border-blue-100 bg-white p-4 shadow-sm sm:p-6">
                        <ol
                            aria-label="Langkah pembuatan reservasi"
                            className="grid grid-cols-4 gap-2"
                        >
                            {steps.map((step, index) => {
                                const complete = index === 0;
                                const current = index === 1;
                                return (
                                    <li
                                        aria-current={
                                            current ? 'step' : undefined
                                        }
                                        className="flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row sm:gap-3 sm:text-left"
                                        key={step}
                                    >
                                        <span
                                            className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                                                current || complete
                                                    ? 'bg-[#10B981] text-white'
                                                    : 'bg-slate-100 text-slate-500'
                                            }`}
                                        >
                                            {complete ? (
                                                <Check
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                index + 1
                                            )}
                                        </span>
                                        <span
                                            className={`text-[11px] leading-4 font-semibold sm:text-sm ${
                                                current
                                                    ? 'text-emerald-800'
                                                    : complete
                                                      ? 'text-slate-700'
                                                      : 'text-slate-500'
                                            }`}
                                        >
                                            {step}
                                        </span>
                                        {index < steps.length - 1 && (
                                            <span
                                                aria-hidden="true"
                                                className={`hidden h-px min-w-2 flex-1 sm:block ${
                                                    complete
                                                        ? 'bg-emerald-400'
                                                        : 'bg-slate-200'
                                                }`}
                                            />
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </Card>

                    <form onSubmit={handleSubmit}>
                        <fieldset>
                            <legend className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                                Step 2: Pilih Hewan
                            </legend>
                            <p className="mt-1 text-sm text-slate-600">
                                Pilih satu hewan terdaftar untuk reservasi ini.
                            </p>

                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                                {pets.map((pet) => {
                                    const selected = selectedPet === pet.id;
                                    return (
                                        <Label
                                            className={`flex cursor-pointer items-center gap-4 rounded-xl border bg-white p-4 shadow-sm transition-colors focus-within:ring-2 focus-within:ring-emerald-700 focus-within:ring-offset-2 hover:border-[#10B981] sm:p-5 ${
                                                selected
                                                    ? 'border-[#10B981] ring-2 ring-emerald-500/20'
                                                    : 'border-slate-200'
                                            }`}
                                            htmlFor={`reservation-pet-${pet.id}`}
                                            key={pet.id}
                                        >
                                            <input
                                                checked={selected}
                                                className="size-4 shrink-0 accent-emerald-600"
                                                id={`reservation-pet-${pet.id}`}
                                                name="pet"
                                                onChange={() => {
                                                    setSelectedPet(pet.id);
                                                }}
                                                required
                                                type="radio"
                                                value={pet.id}
                                            />
                                            <img
                                                alt={pet.imageAlt}
                                                className="size-16 shrink-0 rounded-xl object-cover sm:size-18"
                                                loading="lazy"
                                                src={pet.image}
                                            />
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-lg font-bold text-slate-950">
                                                    {pet.name}
                                                </span>
                                                <span className="mt-0.5 block text-sm text-slate-600">
                                                    {pet.species} · {pet.breed}
                                                </span>
                                                <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                                                    <Weight
                                                        className="size-3.5 text-emerald-700"
                                                        aria-hidden="true"
                                                    />
                                                    {pet.weight}
                                                </span>
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${
                                                    selected
                                                        ? 'border-emerald-600 bg-emerald-600 text-white'
                                                        : 'border-slate-300 text-transparent'
                                                }`}
                                            >
                                                <Check className="size-3.5" />
                                            </span>
                                        </Label>
                                    );
                                })}

                                <Link
                                    className="group flex min-h-28 items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm font-bold text-slate-700 transition-colors hover:border-[#10B981] hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none md:col-span-2"
                                    href="/client-portal/pets"
                                >
                                    <span className="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-100">
                                        <Plus
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span>
                                        <span className="block">
                                            Tambah Hewan Baru
                                        </span>
                                        <span className="mt-1 block text-xs font-medium text-slate-500">
                                            Daftarkan anabul di halaman Hewan
                                            Saya
                                        </span>
                                    </span>
                                </Link>
                            </div>
                        </fieldset>

                        <div className="mt-7">
                            <Label
                                className="text-base font-bold text-slate-900"
                                htmlFor="reservation-notes"
                            >
                                Keluhan / Catatan Khusus
                            </Label>
                            <p className="mt-1 text-sm text-slate-600">
                                Ceritakan hal yang perlu diketahui sebelum
                                kunjungan.
                            </p>
                            <Textarea
                                className="mt-3 min-h-32 rounded-xl bg-white text-sm placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                id="reservation-notes"
                                name="notes"
                                placeholder="Contoh: Mimi sensitif terhadap suara keras atau memiliki alergi tertentu."
                                rows={4}
                            />
                        </div>

                        <div className="mt-6 flex flex-col-reverse justify-between gap-3 border-t border-blue-200/70 pt-5 sm:flex-row">
                            <Link
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                href={`/client-portal/reservations/new${serviceQuery}`}
                            >
                                <ArrowLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Kembali
                            </Link>
                            <Button
                                className="h-12 rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700 disabled:bg-emerald-700/50"
                                disabled={!selectedPet}
                                type="submit"
                            >
                                Lanjut Pilih Jadwal
                                <ChevronRight data-icon="inline-end" />
                            </Button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
