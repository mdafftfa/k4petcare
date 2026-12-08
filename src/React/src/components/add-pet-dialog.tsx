import { AddPetForm, type NewPetProfile } from '@/components/add-pet-form';
import { PawPrint } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export type { NewPetProfile } from '@/components/add-pet-form';

type AddPetDialogProps = {
    onAdd: (pet: NewPetProfile) => void;
    buttonLabel?: string;
};

export function AddPetDialog({
    onAdd,
    buttonLabel = 'Tambah Hewan Baru',
}: AddPetDialogProps) {
    const [open, setOpen] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
            dialog.querySelector<HTMLInputElement>('#pet-name')?.focus();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    function closeDialog() {
        setOpen(false);
    }

    return (
        <>
            <button
                className="inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                onClick={() => setOpen(true)}
                type="button"
            >
                <PawPrint className="size-4" aria-hidden="true" />
                {buttonLabel}
            </button>

            <dialog
                aria-labelledby="add-pet-title"
                className="add-pet-dialog fixed inset-0 m-auto max-h-[min(90svh,52rem)] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
                onCancel={(event) => {
                    event.preventDefault();
                    closeDialog();
                }}
                onClose={() => {
                    if (open) closeDialog();
                }}
                ref={dialogRef}
            >
                <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-5 pr-14 sm:px-7 sm:py-6">
                    <p className="text-sm font-semibold text-emerald-700">
                        Profil anabul
                    </p>
                    <h2
                        className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950"
                        id="add-pet-title"
                    >
                        Tambah Hewan Baru
                    </h2>
                    <p className="mt-1 text-sm leading-5 text-slate-600">
                        Lengkapi informasi dasar agar catatan perawatan anabul
                        lebih mudah dikelola.
                    </p>
                </div>

                <button
                    aria-label="Tutup dialog"
                    className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                    onClick={closeDialog}
                    type="button"
                >
                    <span aria-hidden="true" className="text-xl leading-none">
                        ×
                    </span>
                </button>

                <div className="px-5 py-5 sm:px-7 sm:py-6">
                    <AddPetForm
                        onAdd={(pet) => {
                            onAdd(pet);
                            closeDialog();
                        }}
                        onCancel={closeDialog}
                    />
                </div>
            </dialog>
        </>
    );
}
