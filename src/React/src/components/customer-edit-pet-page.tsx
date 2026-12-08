import { AddPetForm, type NewPetProfile } from '@/components/add-pet-form';
import { CustomerSidebar } from '@/components/customer-sidebar';
import { Card } from '@/components/ui/card';
import {
    getCustomerPets,
    subscribeToCustomerPets,
    updateCustomerPet,
} from '@/lib/customer-pets-store';
import Link from '@/lib/link';
import { useRouter } from '@/lib/navigation';
import { ArrowLeft, PawPrint } from 'lucide-react';
import { useSyncExternalStore } from 'react';

const emptyPetProfiles: NewPetProfile[] = [];

type CustomerEditPetPageProps = {
    petId: string;
};

export function CustomerEditPetPage({ petId }: CustomerEditPetPageProps) {
    const router = useRouter();
    const petProfiles = useSyncExternalStore(
        subscribeToCustomerPets,
        getCustomerPets,
        () => emptyPetProfiles,
    );
    const pet = petProfiles.find((profile) => profile.id === petId);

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

                    {pet ? (
                        <>
                            <header className="mb-7 sm:mb-9">
                                <p className="text-sm font-semibold text-emerald-800">
                                    Profil anabul
                                </p>
                                <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                                    Edit Profil Hewan
                                </h1>
                                <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                                    Perbarui informasi {pet.name} agar catatan
                                    perawatannya tetap akurat.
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
                                            Informasi {pet.name}
                                        </h2>
                                        <p className="mt-0.5 text-sm text-slate-600">
                                            Ubah data yang ingin diperbarui,
                                            lalu simpan perubahan.
                                        </p>
                                    </div>
                                </div>

                                <AddPetForm
                                    initialPet={pet}
                                    onAdd={(updatedPet) => {
                                        updateCustomerPet(updatedPet);
                                        router.push('/client-portal/pets');
                                    }}
                                    onCancel={() =>
                                        router.push('/client-portal/pets')
                                    }
                                />
                            </Card>
                        </>
                    ) : (
                        <Card className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-10">
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">
                                Profil hewan tidak ditemukan
                            </h1>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Kembali ke daftar hewan dan pilih profil yang
                                ingin diedit.
                            </p>
                            <Link
                                className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                href="/client-portal/pets"
                            >
                                Kembali ke Hewan Saya
                            </Link>
                        </Card>
                    )}
                </div>
            </main>
        </div>
    );
}
