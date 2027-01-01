import {
    Check,
    Info,
    Pencil,
    Plus,
    Scissors,
    Trash2,
    TriangleAlert,
    X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { Badge } from '@/admin-ui/badge';
import { Button } from '@/admin-ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/admin-ui/dialog';
import { Input } from '@/admin-ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/admin-ui/select';
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '@/Pages/EmployeePortal/components/EmployeeAppShell';

import {
    ANIMAL_CATEGORIES,
    formatRupiah,
    getAnimalCategoryBadge,
    getAnimalCategoryLabel,
    readGroomingPackages,
    saveGroomingPackages,
    type AnimalCategory,
    type GroomingPackage,
} from '../grooming-data';
import { StatusToggle } from './StatusToggle';

type Feedback = { tone: 'success' | 'error'; message: string };

type PackageDraft = {
    name: string;
    category: AnimalCategory;
    durationMinutes: string;
    basePrice: string;
    active: boolean;
};

type DraftErrors = Partial<Record<'name' | 'duration' | 'price', string>>;

const CATEGORY_OPTIONS = ANIMAL_CATEGORIES.map(({ value, label }) => ({
    value,
    label,
}));

const EMPTY_DRAFT: PackageDraft = {
    name: '',
    category: 'cat',
    durationMinutes: '60',
    basePrice: '100000',
    active: true,
};

const MIN_DURATION = 5;
const MAX_DURATION = 480;
const MAX_PRICE = 100_000_000;
const FORM_ID = 'grooming-package-form';

const FIELD_CLASSES =
    'h-10 rounded-lg border-slate-200 bg-white text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';

export function GroomingServicesView() {
    const [packages, setPackages] = useState<GroomingPackage[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [feedback, setFeedback] = useState<Feedback | null>(null);

    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [draft, setDraft] = useState<PackageDraft>(EMPTY_DRAFT);
    const [draftErrors, setDraftErrors] = useState<DraftErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<GroomingPackage | null>(
        null,
    );

    useEffect(() => {
        try {
            setPackages(readGroomingPackages());
        } catch (loadError) {
            setFeedback({
                tone: 'error',
                message:
                    loadError instanceof Error
                        ? loadError.message
                        : 'Data paket grooming tidak dapat dimuat.',
            });
        } finally {
            setLoaded(true);
        }
    }, []);

    const activeCount = packages.filter((item) => item.active).length;
    const editingPackage =
        packages.find((item) => item.id === editingId) ?? null;

    const persist = (nextPackages: GroomingPackage[], message: string) => {
        try {
            saveGroomingPackages(nextPackages);
            setPackages(nextPackages);
            setFeedback({ tone: 'success', message });
            return true;
        } catch (saveError) {
            setFeedback({
                tone: 'error',
                message:
                    saveError instanceof Error
                        ? `Perubahan belum tersimpan: ${saveError.message}`
                        : 'Perubahan belum dapat disimpan di browser ini.',
            });
            return false;
        }
    };

    const openCreateForm = () => {
        setEditingId(null);
        setDraft(EMPTY_DRAFT);
        setDraftErrors({});
        setFormError(null);
        setFormOpen(true);
    };

    const openEditForm = (item: GroomingPackage) => {
        setEditingId(item.id);
        setDraft({
            name: item.name,
            category: item.category,
            durationMinutes: String(item.durationMinutes),
            basePrice: String(item.basePrice),
            active: item.active,
        });
        setDraftErrors({});
        setFormError(null);
        setFormOpen(true);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const name = draft.name.trim();
        const duration = Number(draft.durationMinutes);
        const price = Number(draft.basePrice);
        const nextErrors: DraftErrors = {};

        if (!name) {
            nextErrors.name = 'Nama layanan wajib diisi.';
        } else if (
            packages.some(
                (item) =>
                    item.id !== editingId &&
                    item.name.toLocaleLowerCase('id-ID') ===
                        name.toLocaleLowerCase('id-ID') &&
                    item.category === draft.category,
            )
        ) {
            nextErrors.name =
                'Paket dengan nama dan kategori hewan ini sudah ada.';
        }

        if (
            !Number.isInteger(duration) ||
            duration < MIN_DURATION ||
            duration > MAX_DURATION
        ) {
            nextErrors.duration = `Durasi harus ${MIN_DURATION}–${MAX_DURATION} menit.`;
        }

        if (!Number.isInteger(price) || price < 0 || price > MAX_PRICE) {
            nextErrors.price =
                'Tarif dasar harus berupa angka rupiah yang valid.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setDraftErrors(nextErrors);
            setFormError(
                'Periksa kembali data paket grooming sebelum menyimpan.',
            );
            return;
        }

        const nextPackage: GroomingPackage = {
            id: editingId ?? `groom-${crypto.randomUUID()}`,
            name,
            category: draft.category,
            durationMinutes: duration,
            basePrice: price,
            active: draft.active,
        };

        const nextPackages = editingId
            ? packages.map((item) =>
                  item.id === editingId ? nextPackage : item,
              )
            : [...packages, nextPackage];

        const saved = persist(
            nextPackages,
            editingId
                ? `Paket "${name}" berhasil diperbarui.`
                : `Paket "${name}" berhasil ditambahkan.`,
        );

        if (saved) {
            setFormOpen(false);
            setEditingId(null);
            setDraft(EMPTY_DRAFT);
            setDraftErrors({});
            setFormError(null);
        }
    };

    const toggleStatus = (item: GroomingPackage) => {
        const nextPackages = packages.map((entry) =>
            entry.id === item.id ? { ...entry, active: !entry.active } : entry,
        );

        persist(
            nextPackages,
            `Paket "${item.name}" ${item.active ? 'dinonaktifkan' : 'diaktifkan'}.`,
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;

        const nextPackages = packages.filter(
            (item) => item.id !== deleteTarget.id,
        );

        if (persist(nextPackages, `Paket "${deleteTarget.name}" dihapus.`)) {
            if (editingId === deleteTarget.id) setEditingId(null);
            setDeleteTarget(null);
        }
    };

    return (
        <EmployeeAppShell>
            <section
                className="min-h-full"
                aria-labelledby="grooming-services-title"
            >
                <div className="w-full space-y-6">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h1
                                id="grooming-services-title"
                                className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                            >
                                Layanan &amp; Paket Grooming
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                                Kelola paket perawatan grooming beserta kategori
                                hewan, estimasi durasi, dan tarif dasarnya.
                            </p>
                        </div>

                        <Button
                            type="button"
                            onClick={openCreateForm}
                            disabled={!loaded}
                            className="h-10 shrink-0 gap-2 bg-[#10B981] px-4 text-white hover:bg-[#059669]"
                        >
                            <Plus aria-hidden="true" />
                            Tambah Paket Grooming
                        </Button>
                    </header>

                    {feedback ? (
                        <div
                            role={
                                feedback.tone === 'error' ? 'alert' : 'status'
                            }
                            className={cn(
                                'flex items-start gap-2 rounded-lg border px-4 py-3 text-sm',
                                feedback.tone === 'error'
                                    ? 'border-amber-200 bg-amber-50 text-amber-900'
                                    : 'border-emerald-200 bg-emerald-50 text-emerald-800',
                            )}
                        >
                            {feedback.tone === 'error' ? (
                                <TriangleAlert
                                    className="mt-0.5 size-4 shrink-0"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Check
                                    className="mt-0.5 size-4 shrink-0"
                                    aria-hidden="true"
                                />
                            )}
                            <p className="flex-1">{feedback.message}</p>
                            <button
                                type="button"
                                aria-label="Tutup notifikasi"
                                onClick={() => setFeedback(null)}
                                className="rounded p-0.5 text-current/70 transition-colors hover:text-current focus-visible:ring-2 focus-visible:ring-current/30 focus-visible:outline-none"
                            >
                                <X className="size-4" aria-hidden="true" />
                            </button>
                        </div>
                    ) : null}

                    <Card className="shadow-sm">
                        <CardHeader className="border-b border-border">
                            <CardTitle className="flex items-center gap-2">
                                <Scissors
                                    className="size-4 text-emerald-600"
                                    aria-hidden="true"
                                />
                                Daftar paket grooming
                            </CardTitle>
                            <CardDescription>
                                {loaded
                                    ? `${packages.length} paket terdaftar · ${activeCount} aktif`
                                    : 'Memuat data paket...'}
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[900px] text-left text-sm">
                                    <caption className="sr-only">
                                        Daftar paket layanan grooming beserta
                                        kategori hewan, durasi, tarif dasar, dan
                                        status aktifnya.
                                    </caption>
                                    <thead>
                                        <tr className="border-b border-border bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                            <th
                                                scope="col"
                                                className="px-5 py-3"
                                            >
                                                Nama Layanan
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3"
                                            >
                                                Kategori Hewan
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3"
                                            >
                                                Estimasi Durasi
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3 text-right"
                                            >
                                                Tarif Dasar
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3"
                                            >
                                                Status Aktif
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3 text-right"
                                            >
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-border">
                                        {packages.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="hover:bg-slate-50/80"
                                            >
                                                <th
                                                    scope="row"
                                                    className="px-5 py-4 text-left font-semibold text-slate-900"
                                                >
                                                    {item.name}
                                                    {!item.active ? (
                                                        <span className="ml-2 align-middle text-xs font-medium text-slate-400">
                                                            disembunyikan
                                                        </span>
                                                    ) : null}
                                                </th>
                                                <td className="px-5 py-4">
                                                    <Badge
                                                        variant="outline"
                                                        className={getAnimalCategoryBadge(
                                                            item.category,
                                                        )}
                                                    >
                                                        {getAnimalCategoryLabel(
                                                            item.category,
                                                        )}
                                                    </Badge>
                                                </td>
                                                <td className="px-5 py-4 text-slate-600">
                                                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                                                        {item.durationMinutes}
                                                    </span>{' '}
                                                    menit
                                                </td>
                                                <td className="px-5 py-4 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums">
                                                    {formatRupiah(
                                                        item.basePrice,
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <StatusToggle
                                                        active={item.active}
                                                        label={`paket ${item.name} (${getAnimalCategoryLabel(
                                                            item.category,
                                                        )})`}
                                                        onToggle={() =>
                                                            toggleStatus(item)
                                                        }
                                                    />
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-sm"
                                                            aria-label={`Ubah paket ${item.name}`}
                                                            title="Ubah"
                                                            onClick={() =>
                                                                openEditForm(
                                                                    item,
                                                                )
                                                            }
                                                            className="text-slate-600"
                                                        >
                                                            <Pencil aria-hidden="true" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-sm"
                                                            aria-label={`Hapus paket ${item.name}`}
                                                            title="Hapus"
                                                            onClick={() =>
                                                                setDeleteTarget(
                                                                    item,
                                                                )
                                                            }
                                                            className="text-destructive hover:bg-destructive/10"
                                                        >
                                                            <Trash2 aria-hidden="true" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {loaded && packages.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="px-5 py-12 text-center text-muted-foreground"
                                                >
                                                    Belum ada paket grooming.
                                                    Tambahkan paket pertama
                                                    melalui tombol &quot;Tambah
                                                    Paket Grooming&quot;.
                                                </td>
                                            </tr>
                                        ) : null}

                                        {!loaded ? (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="px-5 py-12 text-center text-muted-foreground"
                                                >
                                                    Memuat data paket
                                                    grooming...
                                                </td>
                                            </tr>
                                        ) : null}
                                    </tbody>
                                </table>
                            </div>

                            <p className="flex items-start gap-2 border-t border-border px-5 py-3 text-xs text-muted-foreground">
                                <Info
                                    className="mt-0.5 size-3.5 shrink-0"
                                    aria-hidden="true"
                                />
                                Data disimpan di browser ini (localStorage) dan
                                belum tersinkron ke server. Tarif dasar belum
                                termasuk add-on grooming.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </section>

            <Dialog
                open={formOpen}
                onOpenChange={(open) => {
                    setFormOpen(open);
                    if (!open) {
                        setEditingId(null);
                        setDraftErrors({});
                        setFormError(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingPackage
                                ? 'Ubah paket grooming'
                                : 'Tambah paket grooming'}
                        </DialogTitle>
                        <DialogDescription>
                            Lengkapi data paket perawatan. Nama paket harus unik
                            untuk setiap kategori hewan.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        id={FORM_ID}
                        onSubmit={handleSubmit}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div className="sm:col-span-2">
                            <label
                                htmlFor="package-name"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Nama layanan{' '}
                                <span className="text-destructive">*</span>
                            </label>
                            <Input
                                id="package-name"
                                value={draft.name}
                                onChange={(event) => {
                                    setDraft((current) => ({
                                        ...current,
                                        name: event.target.value,
                                    }));
                                    setDraftErrors((current) => ({
                                        ...current,
                                        name: undefined,
                                    }));
                                }}
                                placeholder="Contoh: Full Grooming"
                                maxLength={60}
                                className={FIELD_CLASSES}
                                aria-invalid={Boolean(draftErrors.name)}
                                aria-describedby={
                                    draftErrors.name
                                        ? 'package-name-error'
                                        : undefined
                                }
                                autoFocus
                                required
                            />
                            {draftErrors.name ? (
                                <p
                                    id="package-name-error"
                                    className="mt-1 text-xs text-destructive"
                                >
                                    {draftErrors.name}
                                </p>
                            ) : null}
                        </div>

                        <div>
                            <label
                                htmlFor="package-category"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Kategori hewan{' '}
                                <span className="text-destructive">*</span>
                            </label>
                            <Select
                                items={CATEGORY_OPTIONS}
                                value={draft.category}
                                onValueChange={(value) => {
                                    if (value) {
                                        setDraft((current) => ({
                                            ...current,
                                            category: value,
                                        }));
                                    }
                                }}
                            >
                                <SelectTrigger
                                    id="package-category"
                                    className={cn(FIELD_CLASSES, 'w-full')}
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {CATEGORY_OPTIONS.map((option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <label
                                htmlFor="package-duration"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Estimasi durasi (menit){' '}
                                <span className="text-destructive">*</span>
                            </label>
                            <Input
                                id="package-duration"
                                type="number"
                                inputMode="numeric"
                                min={MIN_DURATION}
                                max={MAX_DURATION}
                                step={5}
                                value={draft.durationMinutes}
                                onChange={(event) => {
                                    setDraft((current) => ({
                                        ...current,
                                        durationMinutes: event.target.value,
                                    }));
                                    setDraftErrors((current) => ({
                                        ...current,
                                        duration: undefined,
                                    }));
                                }}
                                className={cn(
                                    FIELD_CLASSES,
                                    'font-mono tabular-nums',
                                )}
                                aria-invalid={Boolean(draftErrors.duration)}
                                aria-describedby={
                                    draftErrors.duration
                                        ? 'package-duration-error'
                                        : undefined
                                }
                                required
                            />
                            {draftErrors.duration ? (
                                <p
                                    id="package-duration-error"
                                    className="mt-1 text-xs text-destructive"
                                >
                                    {draftErrors.duration}
                                </p>
                            ) : (
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {MIN_DURATION}–{MAX_DURATION} menit.
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="package-price"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Tarif dasar (Rp){' '}
                                <span className="text-destructive">*</span>
                            </label>
                            <Input
                                id="package-price"
                                type="number"
                                inputMode="numeric"
                                min={0}
                                step={5000}
                                value={draft.basePrice}
                                onChange={(event) => {
                                    setDraft((current) => ({
                                        ...current,
                                        basePrice: event.target.value,
                                    }));
                                    setDraftErrors((current) => ({
                                        ...current,
                                        price: undefined,
                                    }));
                                }}
                                className={cn(
                                    FIELD_CLASSES,
                                    'font-mono tabular-nums',
                                )}
                                aria-invalid={Boolean(draftErrors.price)}
                                aria-describedby={
                                    draftErrors.price
                                        ? 'package-price-error'
                                        : undefined
                                }
                                required
                            />
                            {draftErrors.price ? (
                                <p
                                    id="package-price-error"
                                    className="mt-1 text-xs text-destructive"
                                >
                                    {draftErrors.price}
                                </p>
                            ) : (
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {draft.basePrice &&
                                    Number(draft.basePrice) >= 0
                                        ? formatRupiah(Number(draft.basePrice))
                                        : 'Masukkan nominal rupiah.'}
                                </p>
                            )}
                        </div>

                        <div className="sm:col-span-2">
                            <span className="mb-1.5 block text-sm font-medium text-slate-700">
                                Status aktif
                            </span>
                            <div className="flex h-10 items-center rounded-lg border border-slate-200 bg-slate-50/60 px-3">
                                <StatusToggle
                                    active={draft.active}
                                    label="paket grooming ini"
                                    onToggle={() =>
                                        setDraft((current) => ({
                                            ...current,
                                            active: !current.active,
                                        }))
                                    }
                                />
                            </div>
                        </div>

                        {formError ? (
                            <p
                                role="alert"
                                className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 sm:col-span-2"
                            >
                                <TriangleAlert
                                    className="mt-0.5 size-3.5 shrink-0"
                                    aria-hidden="true"
                                />
                                {formError}
                            </p>
                        ) : null}
                    </form>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setFormOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form={FORM_ID}
                            className="gap-2 bg-[#10B981] text-white hover:bg-[#059669]"
                        >
                            <Check aria-hidden="true" />
                            {editingPackage
                                ? 'Simpan perubahan'
                                : 'Tambah paket'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null);
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus paket grooming?</DialogTitle>
                        <DialogDescription>
                            Paket{' '}
                            <span className="font-semibold text-slate-900">
                                {deleteTarget?.name}
                            </span>{' '}
                            untuk kategori{' '}
                            {deleteTarget
                                ? getAnimalCategoryLabel(deleteTarget.category)
                                : 'hewan'}{' '}
                            akan dihapus dari daftar layanan. Tindakan ini tidak
                            dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteTarget(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDelete}
                        >
                            <Trash2 aria-hidden="true" />
                            Hapus paket
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </EmployeeAppShell>
    );
}
