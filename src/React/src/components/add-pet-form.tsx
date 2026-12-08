import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Check, ChevronDown, ImagePlus, Upload, X } from 'lucide-react';
import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type DragEvent,
    type FormEvent,
} from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';

export type NewPetProfile = {
    id: string;
    name: string;
    breed: string;
    weight: string;
    status: string;
    statusTone: 'healthy' | 'grooming';
    image: string;
    imageAlt: string;
    details: { label: string; value: string }[];
};

type AddPetFormProps = {
    onAdd: (pet: NewPetProfile) => void;
    onCancel: () => void;
    initialPet?: NewPetProfile;
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const OUTPUT_SIZE = 500;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const BREEDS_BY_SPECIES: Record<string, string[]> = {
    Kucing: [
        'Domestik',
        'Anggora',
        'Persia',
        'Maine Coon',
        'British Shorthair',
        'Bengal',
        'Siamese',
        'Lainnya',
    ],
    Anjing: [
        'Campuran',
        'Golden Retriever',
        'Pomeranian',
        'Shih Tzu',
        'Poodle',
        'Corgi',
        'Husky',
        'Bulldog',
        'Lainnya',
    ],
    Kelinci: [
        'Holland Lop',
        'Netherland Dwarf',
        'Lionhead',
        'Rex',
        'Anggora',
        'Lainnya',
    ],
    Lainnya: ['Lainnya'],
};

function getSpeciesAndBreed(pet?: NewPetProfile) {
    if (!pet) return { species: '', breed: '' };
    const [species, ...breedParts] = pet.breed.split(' · ');
    return {
        species: breedParts.length ? species : '',
        breed: breedParts.length ? breedParts.join(' · ') : pet.breed,
    };
}

function getAllergyNotes(pet?: NewPetProfile) {
    return (
        pet?.details.find((detail) =>
            detail.label.toLowerCase().includes('alergi'),
        )?.value ?? ''
    );
}

export function AddPetForm({ onAdd, onCancel, initialPet }: AddPetFormProps) {
    const initialBreed = getSpeciesAndBreed(initialPet);
    const [selectedSpecies, setSelectedSpecies] = useState(
        initialBreed.species,
    );
    const [selectedBreed, setSelectedBreed] = useState(initialBreed.breed);
    const [breedMenuOpen, setBreedMenuOpen] = useState(false);
    const [customBreedEntryOpen, setCustomBreedEntryOpen] = useState(false);
    const [customBreedDraft, setCustomBreedDraft] = useState('');
    const [photo, setPhoto] = useState<string | null>(
        initialPet?.image ?? null,
    );
    const [sourcePhoto, setSourcePhoto] = useState<string | null>(
        initialPet?.image ?? null,
    );
    const [cropSource, setCropSource] = useState<string | null>(null);
    const [cropOpen, setCropOpen] = useState(false);
    const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
    const [cropZoom, setCropZoom] = useState(MIN_ZOOM);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(
        null,
    );
    const [error, setError] = useState<string | null>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!cropOpen) return;
        setCrop({ x: 0, y: 0 });
        setCropZoom(MIN_ZOOM);
        setCroppedAreaPixels(null);
    }, [cropOpen]);

    function readPhoto(file?: File) {
        setError(null);
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError('Pilih file gambar, seperti JPG, PNG, atau WEBP.');
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setError('Ukuran foto maksimal 5 MB.');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result !== 'string') {
                setError('Foto tidak dapat dibaca. Silakan pilih file lain.');
                return;
            }

            const image = new window.Image();
            image.onload = () => {
                const source = reader.result;
                if (typeof source !== 'string') {
                    setError(
                        'Foto tidak dapat dibaca. Silakan pilih file lain.',
                    );
                    return;
                }
                setCropSource(source);
                setCropZoom(MIN_ZOOM);
                setCrop({ x: 0, y: 0 });
                setCroppedAreaPixels(null);
                setCropOpen(true);
            };
            image.onerror = () =>
                setError('Foto tidak dapat dibuka. Silakan pilih file lain.');
            image.src = reader.result;
        };
        reader.onerror = () =>
            setError('Foto tidak dapat dibaca. Silakan pilih file lain.');
        reader.readAsDataURL(file);
    }

    function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        readPhoto(event.currentTarget.files?.[0]);
        event.currentTarget.value = '';
    }

    function handleDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault();
        readPhoto(event.dataTransfer.files[0]);
    }

    function applyCrop() {
        if (!cropSource || !croppedAreaPixels) {
            setError('Tunggu foto selesai dimuat sebelum menerapkan crop.');
            return;
        }

        const image = new window.Image();
        image.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = OUTPUT_SIZE;
            canvas.height = OUTPUT_SIZE;
            const context = canvas.getContext('2d');

            if (!context) {
                setError('Foto tidak dapat diproses di browser ini.');
                return;
            }

            context.drawImage(
                image,
                croppedAreaPixels.x,
                croppedAreaPixels.y,
                croppedAreaPixels.width,
                croppedAreaPixels.height,
                0,
                0,
                OUTPUT_SIZE,
                OUTPUT_SIZE,
            );
            setPhoto(canvas.toDataURL('image/png'));
            setSourcePhoto(cropSource);
            setError(null);
            setCropOpen(false);
        };
        image.onerror = () =>
            setError('Foto tidak dapat diproses. Silakan pilih foto lain.');
        image.src = cropSource;
    }

    function cancelCrop() {
        setCropOpen(false);
        setCropSource(null);
        setCroppedAreaPixels(null);
    }

    function openCropEditor() {
        if (!sourcePhoto) {
            fileInputRef.current?.click();
            return;
        }

        const image = new window.Image();
        image.onload = () => {
            setCropSource(sourcePhoto);
            setCropZoom(MIN_ZOOM);
            setCrop({ x: 0, y: 0 });
            setCroppedAreaPixels(null);
            setCropOpen(true);
        };
        image.onerror = () =>
            setError('Foto tidak dapat dibuka. Silakan pilih foto lain.');
        image.src = sourcePhoto;
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!photo) {
            setError(
                'Pilih foto hewan dan terapkan crop 500 × 500 sebelum menyimpan.',
            );
            return;
        }
        if (!selectedBreed.trim()) {
            setError('Pilih ras hewan atau masukkan ras lainnya.');
            return;
        }

        const form = event.currentTarget;
        const formData = new FormData(event.currentTarget);
        const name = String(formData.get('name')).trim();
        const species = String(formData.get('species'));
        const breed = String(formData.get('breed')).trim();
        const weight = String(formData.get('weight')).trim();
        const allergyNotes = String(formData.get('allergy-notes')).trim();

        const pet: NewPetProfile = {
            id: initialPet?.id ?? `pet-${Date.now()}`,
            name,
            breed: `${species} · ${breed}`,
            weight: `${weight} kg`,
            status: initialPet?.status ?? 'Sehat',
            statusTone: initialPet?.statusTone ?? 'healthy',
            image: photo,
            imageAlt: `Foto ${name}`,
            details: initialPet
                ? initialPet.details.map((detail) =>
                      detail.label.toLowerCase().includes('alergi')
                          ? {
                                ...detail,
                                value:
                                    allergyNotes || 'Tidak ada catatan alergi',
                            }
                          : detail,
                  )
                : [
                      {
                          label: 'Alergi / catatan',
                          value: allergyNotes || 'Tidak ada catatan alergi',
                      },
                  ],
        };

        form.reset();
        setSelectedSpecies('');
        setSelectedBreed('');
        setBreedMenuOpen(false);
        setCustomBreedEntryOpen(false);
        setCustomBreedDraft('');
        setPhoto(null);
        setSourcePhoto(null);
        setCropSource(null);
        setCroppedAreaPixels(null);
        setError(null);
        onAdd(pet);
    }

    function handleCancel() {
        formRef.current?.reset();
        setSelectedSpecies('');
        setSelectedBreed('');
        setBreedMenuOpen(false);
        setCustomBreedEntryOpen(false);
        setCustomBreedDraft('');
        setPhoto(null);
        setSourcePhoto(null);
        setCropSource(null);
        setCroppedAreaPixels(null);
        setError(null);
        onCancel();
    }

    return (
        <form className="space-y-5" onSubmit={handleSubmit} ref={formRef}>
            <div>
                <Label className="mb-2 block text-sm font-semibold text-slate-800">
                    Foto Hewan
                </Label>
                {photo ? (
                    <div className="mb-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="mx-auto mt-3 mb-3 aspect-square w-full max-w-72 overflow-hidden rounded-xl border border-slate-200 bg-white">
                            <img
                                alt="Pratinjau foto hewan"
                                className="size-full object-cover"
                                height={OUTPUT_SIZE}
                                src={photo}
                                width={OUTPUT_SIZE}
                            />
                        </div>
                        <div className="flex flex-col gap-2 border-t border-slate-100 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs font-medium text-slate-600">
                                500 × 500
                            </p>
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <Button
                                    className="h-9 w-full rounded-lg border-slate-300 text-xs font-semibold sm:w-auto"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    type="button"
                                    variant="outline"
                                >
                                    <ImagePlus
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Ganti foto
                                </Button>
                                <Button
                                    className="h-9 w-full rounded-lg border-slate-300 text-xs font-semibold sm:w-auto"
                                    onClick={openCropEditor}
                                    type="button"
                                    variant="outline"
                                >
                                    Ubah crop
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div
                        className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-emerald-800/30 bg-[#F0FDF4] px-5 py-8 text-center"
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={handleDrop}
                    >
                        <span className="flex size-11 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                            <Upload className="size-5" aria-hidden="true" />
                        </span>
                        <p className="text-sm text-slate-600">
                            Pilih foto, atur crop di modal, lalu hasilnya akan
                            tampil di sini.
                        </p>
                        <Button
                            className="h-10 rounded-xl border-emerald-700 bg-transparent px-4 text-sm font-semibold text-emerald-800 hover:bg-transparent hover:text-emerald-900"
                            onClick={() => fileInputRef.current?.click()}
                            type="button"
                            variant="outline"
                        >
                            <ImagePlus className="size-4" aria-hidden="true" />
                            Pilih foto hewan
                        </Button>
                    </div>
                )}
                <input
                    accept="image/*"
                    aria-label="Pilih foto hewan"
                    className="sr-only"
                    onChange={handleFileChange}
                    ref={fileInputRef}
                    tabIndex={-1}
                    type="file"
                />
            </div>

            <Dialog
                onOpenChange={(open) => {
                    if (!open) cancelCrop();
                    else setCropOpen(true);
                }}
                open={cropOpen}
            >
                <DialogContent
                    className="max-h-[calc(100svh-2rem)] gap-0 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:max-w-[30rem] sm:p-6"
                    overlayClassName="bg-slate-950/60 supports-backdrop-filter:backdrop-blur-sm"
                    showCloseButton={false}
                >
                    <DialogHeader className="mb-5 flex-row items-start gap-3 pr-10">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <ImagePlus className="size-5" aria-hidden="true" />
                        </span>
                        <div className="space-y-1">
                            <DialogTitle className="text-lg font-bold tracking-tight text-slate-950">
                                Atur foto hewan
                            </DialogTitle>
                            <DialogDescription className="text-sm leading-5 text-slate-600">
                                Posisikan hewan di dalam bingkai. Foto disimpan
                                dalam ukuran 500 × 500 piksel.
                            </DialogDescription>
                        </div>
                    </DialogHeader>

                    <DialogClose
                        aria-label="Tutup crop foto"
                        className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none sm:top-4 sm:right-4"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </DialogClose>

                    {cropSource && (
                        <div className="space-y-5">
                            <div
                                aria-label="Atur crop foto hewan"
                                className="relative mx-auto aspect-square w-full max-w-[17rem] overflow-hidden bg-slate-100"
                            >
                                <Cropper
                                    aspect={1}
                                    crop={crop}
                                    image={cropSource}
                                    maxZoom={MAX_ZOOM}
                                    minZoom={MIN_ZOOM}
                                    onCropChange={setCrop}
                                    onCropComplete={(_area, areaPixels) =>
                                        setCroppedAreaPixels(areaPixels)
                                    }
                                    onZoomChange={setCropZoom}
                                    showGrid
                                    zoom={cropZoom}
                                    zoomWithScroll={false}
                                />
                            </div>

                            <div className="space-y-4 rounded-xl bg-slate-50 p-4">
                                <div className="space-y-2">
                                    <Label
                                        className="flex items-center justify-between text-sm font-semibold text-slate-800"
                                        htmlFor="pet-photo-zoom"
                                    >
                                        <span>Perbesar foto</span>
                                        <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-slate-600 tabular-nums ring-1 ring-slate-200">
                                            {cropZoom.toFixed(1)}×
                                        </span>
                                    </Label>
                                    <input
                                        className="h-2 w-full cursor-pointer accent-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-4 focus-visible:outline-none"
                                        id="pet-photo-zoom"
                                        max={MAX_ZOOM}
                                        min={MIN_ZOOM}
                                        onChange={(event) =>
                                            setCropZoom(
                                                Number(event.target.value),
                                            )
                                        }
                                        step={0.05}
                                        type="range"
                                        value={cropZoom}
                                    />
                                </div>
                            </div>

                            {error && (
                                <p
                                    aria-live="polite"
                                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-800"
                                    role="alert"
                                >
                                    {error}
                                </p>
                            )}

                            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                                <Button
                                    className="h-11 rounded-xl border-slate-300 px-5 text-sm font-semibold sm:min-w-28"
                                    onClick={cancelCrop}
                                    type="button"
                                    variant="outline"
                                >
                                    Batal
                                </Button>
                                <Button
                                    className="h-11 rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700 sm:min-w-40"
                                    onClick={applyCrop}
                                    type="button"
                                >
                                    Terapkan
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="pet-name"
                    >
                        Nama Hewan
                    </Label>
                    <Input
                        autoComplete="off"
                        className="h-11 rounded-xl bg-white text-sm focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                        id="pet-name"
                        name="name"
                        placeholder="Contoh: Mimi"
                        defaultValue={initialPet?.name}
                        required
                    />
                </div>

                <div className="space-y-2">
                    <Label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="pet-species"
                    >
                        Spesies
                    </Label>
                    <Select
                        className="h-11 rounded-xl bg-white text-sm focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                        id="pet-species"
                        name="species"
                        onChange={(event) => {
                            setSelectedSpecies(event.target.value);
                            setSelectedBreed('');
                            setCustomBreedEntryOpen(false);
                            setCustomBreedDraft('');
                            setError(null);
                        }}
                        required
                        value={selectedSpecies}
                    >
                        <option disabled value="">
                            Pilih spesies
                        </option>
                        <option value="Kucing">Kucing</option>
                        <option value="Anjing">Anjing</option>
                        <option value="Kelinci">Kelinci</option>
                        <option value="Lainnya">Lainnya</option>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="pet-breed"
                    >
                        Ras
                    </Label>
                    <input name="breed" type="hidden" value={selectedBreed} />
                    <Popover
                        onOpenChange={(open) => {
                            setBreedMenuOpen(open);
                            if (!open) setCustomBreedEntryOpen(false);
                        }}
                        open={breedMenuOpen}
                    >
                        <PopoverTrigger
                            aria-expanded={breedMenuOpen}
                            aria-haspopup="listbox"
                            aria-invalid={Boolean(error && !selectedBreed)}
                            aria-label="Pilih ras hewan"
                            className="flex h-11 w-full items-center justify-between rounded-xl border border-input bg-white px-3 text-left text-sm text-slate-800 shadow-none transition-colors focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-600/20 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                            disabled={!selectedSpecies}
                            id="pet-breed"
                            type="button"
                        >
                            <span
                                className={
                                    selectedBreed ? '' : 'text-slate-400'
                                }
                            >
                                {selectedBreed ||
                                    (selectedSpecies
                                        ? 'Pilih ras'
                                        : 'Pilih spesies terlebih dahulu')}
                            </span>
                            <ChevronDown
                                aria-hidden="true"
                                className={`size-4 text-slate-500 transition-transform ${breedMenuOpen ? 'rotate-180' : ''}`}
                            />
                        </PopoverTrigger>
                        <PopoverContent
                            align="start"
                            aria-label="Pilihan ras hewan"
                            backdropClassName="hidden"
                            className="w-(--anchor-width) overflow-hidden rounded-xl border border-slate-200 p-1 shadow-lg"
                            sideOffset={4}
                        >
                            {customBreedEntryOpen ? (
                                <div className="space-y-2 p-2">
                                    <p className="text-sm font-semibold text-slate-800">
                                        Masukkan ras lainnya
                                    </p>
                                    <Input
                                        autoComplete="off"
                                        autoFocus
                                        className="h-10 rounded-lg bg-white text-sm focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                                        onChange={(event) =>
                                            setCustomBreedDraft(
                                                event.target.value,
                                            )
                                        }
                                        onKeyDown={(event) => {
                                            if (event.key === 'Enter') {
                                                event.preventDefault();
                                                const breed =
                                                    customBreedDraft.trim();
                                                if (!breed) return;
                                                setSelectedBreed(breed);
                                                setError(null);
                                                setBreedMenuOpen(false);
                                            }
                                        }}
                                        placeholder="Ketik nama ras"
                                        value={customBreedDraft}
                                    />
                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            className="rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                                            onClick={() =>
                                                setCustomBreedEntryOpen(false)
                                            }
                                            type="button"
                                        >
                                            Kembali
                                        </button>
                                        <Button
                                            className="h-8 rounded-lg bg-[#10B981] px-3 text-xs font-semibold text-white hover:bg-emerald-700"
                                            disabled={!customBreedDraft.trim()}
                                            onClick={() => {
                                                setSelectedBreed(
                                                    customBreedDraft.trim(),
                                                );
                                                setError(null);
                                                setBreedMenuOpen(false);
                                            }}
                                            type="button"
                                        >
                                            Gunakan ras
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    className="max-h-56 overflow-y-auto"
                                    role="listbox"
                                >
                                    {(
                                        BREEDS_BY_SPECIES[selectedSpecies] ?? []
                                    ).map((breed) => (
                                        <button
                                            aria-selected={
                                                selectedBreed === breed
                                            }
                                            className="flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-emerald-50 focus-visible:bg-emerald-50 focus-visible:outline-none"
                                            key={breed}
                                            onClick={() => {
                                                if (breed === 'Lainnya') {
                                                    setCustomBreedDraft('');
                                                    setCustomBreedEntryOpen(
                                                        true,
                                                    );
                                                    return;
                                                }
                                                setSelectedBreed(breed);
                                                setError(null);
                                                setBreedMenuOpen(false);
                                            }}
                                            role="option"
                                            type="button"
                                        >
                                            {breed}
                                            {selectedBreed === breed && (
                                                <Check
                                                    aria-hidden="true"
                                                    className="size-4 text-emerald-700"
                                                />
                                            )}
                                        </button>
                                    ))}
                                    {selectedBreed &&
                                        selectedBreed !== 'Lainnya' &&
                                        !(
                                            BREEDS_BY_SPECIES[
                                                selectedSpecies
                                            ] ?? []
                                        ).includes(selectedBreed) && (
                                            <button
                                                aria-selected
                                                className="flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700"
                                                role="option"
                                                type="button"
                                            >
                                                {selectedBreed}
                                                <Check
                                                    aria-hidden="true"
                                                    className="size-4 text-emerald-700"
                                                />
                                            </button>
                                        )}
                                </div>
                            )}
                        </PopoverContent>
                    </Popover>
                </div>

                <div className="space-y-2">
                    <Label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="pet-weight"
                    >
                        Berat (kg)
                    </Label>
                    <Input
                        className="h-11 rounded-xl bg-white text-sm focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                        id="pet-weight"
                        max="200"
                        min="0.1"
                        name="weight"
                        placeholder="Contoh: 4.2"
                        defaultValue={initialPet?.weight.replace(/\s*kg$/i, '')}
                        required
                        step="0.1"
                        type="number"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label
                    className="text-sm font-semibold text-slate-800"
                    htmlFor="pet-allergy-notes"
                >
                    Catatan Alergi
                </Label>
                <Textarea
                    className="min-h-24 rounded-xl bg-white text-sm placeholder:text-slate-400 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/20"
                    id="pet-allergy-notes"
                    name="allergy-notes"
                    placeholder="Tuliskan alergi atau hal penting yang perlu diketahui tim klinik."
                    defaultValue={getAllergyNotes(initialPet)}
                    rows={3}
                />
            </div>

            {error && (
                <p
                    aria-live="polite"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-800"
                    role="alert"
                >
                    {error}
                </p>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <Button
                    className="h-11 rounded-xl px-5 text-sm font-semibold"
                    onClick={handleCancel}
                    type="button"
                    variant="outline"
                >
                    Batal
                </Button>
                <Button
                    className="h-11 rounded-xl bg-[#10B981] px-5 text-sm font-bold text-white hover:bg-emerald-700 focus-visible:ring-emerald-700"
                    type="submit"
                >
                    {initialPet ? 'Simpan Perubahan' : 'Simpan Data Hewan'}
                </Button>
            </div>
        </form>
    );
}
