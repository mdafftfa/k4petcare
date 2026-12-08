import type { NewPetProfile } from '@/components/add-pet-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Pencil } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';

type EditPetDialogProps = {
    pet: NewPetProfile;
    onUpdate: (pet: NewPetProfile) => void;
};

function getAllergyNotes(pet: NewPetProfile) {
    return pet.details.find((detail) => detail.label === 'Alergi')?.value ?? '';
}

export function EditPetDialog({ pet, onUpdate }: EditPetDialogProps) {
    const [open, setOpen] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const nameRef = useRef<HTMLInputElement>(null);
    const [name, setName] = useState(pet.name);
    const [weight, setWeight] = useState(pet.weight.replace(/\s*kg$/i, ''));
    const [allergyNotes, setAllergyNotes] = useState(getAllergyNotes(pet));

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open && !dialog.open) {
            setName(pet.name);
            setWeight(pet.weight.replace(/\s*kg$/i, ''));
            setAllergyNotes(getAllergyNotes(pet));
            dialog.showModal();
            nameRef.current?.focus();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open, pet]);

    function closeDialog() {
        setOpen(false);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const updatedName = String(formData.get('name')).trim();
        const updatedWeight = String(formData.get('weight')).trim();
        const updatedAllergyNotes = String(
            formData.get('allergy-notes'),
        ).trim();

        onUpdate({
            ...pet,
            name: updatedName,
            weight: `${updatedWeight} kg`,
            details: pet.details.map((detail) =>
                detail.label === 'Alergi'
                    ? {
                          ...detail,
                          value:
                              updatedAllergyNotes || 'Tidak ada catatan alergi',
                      }
                    : detail,
            ),
        });
        closeDialog();
    }

    return (
        <>
            <Button
                className="h-10 w-full rounded-lg border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 sm:text-sm"
                onClick={() => setOpen(true)}
                type="button"
                variant="outline"
            >
                <Pencil data-icon="inline-start" />
                Edit Data
            </Button>

            <dialog
                aria-labelledby="edit-pet-title"
                className="edit-pet-dialog fixed inset-0 m-auto max-h-[min(90svh,44rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
                onCancel={(event) => {
                    event.preventDefault();
                    closeDialog();
                }}
                onClose={() => {
                    if (open) closeDialog();
                }}
                onClick={(event) => {
                    if (event.target === event.currentTarget) closeDialog();
                }}
                ref={dialogRef}
            >
                <div className="border-b border-slate-100 px-5 py-5 pr-14 sm:px-7 sm:py-6">
                    <p className="text-sm font-semibold text-emerald-700">
                        Profil anabul
                    </p>
                    <h2
                        className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950"
                        id="edit-pet-title"
                    >
                        Edit Data Hewan
                    </h2>
                    <p className="mt-1 text-sm leading-5 text-slate-600">
                        Perbarui informasi Mimi agar catatan perawatannya tetap
                        akurat.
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

                <form
                    className="space-y-5 px-5 py-5 sm:px-7 sm:py-6"
                    onSubmit={handleSubmit}
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="edit-pet-name"
                            >
                                Nama Hewan
                            </Label>
                            <Input
                                autoComplete="off"
                                className="h-11 rounded-xl border-slate-300 bg-white text-sm focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                id="edit-pet-name"
                                name="name"
                                onChange={(event) =>
                                    setName(event.target.value)
                                }
                                ref={nameRef}
                                required
                                value={name}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label
                                className="text-sm font-semibold text-slate-800"
                                htmlFor="edit-pet-weight"
                            >
                                Berat (kg)
                            </Label>
                            <Input
                                className="h-11 rounded-xl border-slate-300 bg-white text-sm focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                id="edit-pet-weight"
                                max="200"
                                min="0.1"
                                name="weight"
                                onChange={(event) =>
                                    setWeight(event.target.value)
                                }
                                required
                                step="0.1"
                                type="number"
                                value={weight}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label
                            className="text-sm font-semibold text-slate-800"
                            htmlFor="edit-pet-allergy-notes"
                        >
                            Catatan Alergi
                        </Label>
                        <Textarea
                            className="min-h-28 rounded-xl border-slate-300 bg-white text-sm placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                            id="edit-pet-allergy-notes"
                            name="allergy-notes"
                            onChange={(event) =>
                                setAllergyNotes(event.target.value)
                            }
                            rows={3}
                            value={allergyNotes}
                        />
                    </div>

                    <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                        <Button
                            className="h-11 rounded-xl px-5 text-sm font-semibold"
                            onClick={closeDialog}
                            type="button"
                            variant="outline"
                        >
                            Batal
                        </Button>
                        <Button
                            className="h-11 rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700"
                            type="submit"
                        >
                            Update Profil Hewan
                        </Button>
                    </div>
                </form>
            </dialog>
        </>
    );
}
