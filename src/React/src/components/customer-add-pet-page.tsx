import { AddPetForm } from '@/components/add-pet-form';
import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import { addCustomerPet } from '@/lib/customer-pets-store';
import Link from '@/lib/link';
import { useRouter } from '@/lib/navigation';
import { ArrowLeft, PawPrint } from 'lucide-react';

export function CustomerAddPetPage() {
    const router = useRouter();

    return (
        <div className="min-h-svh bg-[#F3F4F6] text-slate-900">
            <CustomerSidebar activeItem="pets" />

            <main className="customer-page-main">
                <div className="mx-auto max-w-6xl">
                    <Link
                        className="mb-5 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-slate-600 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        href="/client-portal/pets"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Kembali ke hewan saya
                    </Link>

                    <header className="mb-7 sm:mb-9">
                        <p className="text-sm font-semibold text-emerald-800">
                            Profil anabul
                        </p>
                        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Tambah Hewan Baru
                        </h1>
                        <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                            Lengkapi informasi dasar agar catatan perawatan
                            anabul lebih mudah dikelola.
                        </p>
                    </header>

                    <Card className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-5">
                            <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                                <PawPrint
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <h2 className="font-bold text-slate-950">
                                    Informasi hewan
                                </h2>
                                <p className="mt-0.5 text-sm text-slate-600">
                                    Kolom bertanda wajib diisi untuk membuat
                                    profil.
                                </p>
                            </div>
                        </div>

                        <AddPetForm
                            onAdd={(pet) => {
                                addCustomerPet(pet);
                                router.push('/client-portal/pets');
                            }}
                            onCancel={() => router.push('/client-portal/pets')}
                        />
                    </Card>
                </div>
            </main>
        </div>
    );
}
