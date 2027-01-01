import {
    Check,
    Info,
    Pencil,
    Plus,
    Sparkles,
    Trash2,
    TriangleAlert,
    X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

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
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '@/Pages/EmployeePortal/components/EmployeeAppShell';

import {
    formatRupiah,
    readGroomingAddons,
    saveGroomingAddons,
    type GroomingAddon,
} from '../grooming-data';
import { StatusToggle } from './StatusToggle';

type Feedback = { tone: 'success' | 'error'; message: string };

type AddonDraft = {
    name: string;
    price: string;
    description: string;
    active: boolean;
};

type DraftErrors = Partial<Record<'name' | 'price' | 'description', string>>;

const EMPTY_DRAFT: AddonDraft = {
    name: '',
    price: '25000',
    description: '',
    active: true,
};

const MAX_PRICE = 100_000_000;
const MAX_DESCRIPTION = 140;
const FORM_ID = 'grooming-addon-form';

const FIELD_CLASSES =
    'h-10 rounded-lg border-slate-200 bg-white text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';

export function GroomingAddonsView() {
    const [addons, setAddons] = useState<GroomingAddon[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [feedback, setFeedback] = useState<Feedback | null>(null);

    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [draft, setDraft] = useState<AddonDraft>(EMPTY_DRAFT);
    const [draftErrors, setDraftErrors] = useState<DraftErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<GroomingAddon | null>(
        null,
    );

    useEffect(() => {
        try {
            setAddons(readGroomingAddons());
        } catch (loadError) {
            setFeedback({
                tone: 'error',
                message:
                    loadError instanceof Error
                        ? loadError.message
                        : 'Data add-on grooming tidak dapat dimuat.',
            });
        } finally {
            setLoaded(true);
        }
    }, []);

    const activeCount = addons.filter((item) => item.active).length;
    const editingAddon = addons.find((item) => item.id === editingId) ?? null;

    const persist = (nextAddons: GroomingAddon[], message: string) => {
        try {
            saveGroomingAddons(nextAddons);
            setAddons(nextAddons);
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

    const openEditForm = (item: GroomingAddon) => {
        setEditingId(item.id);
        setDraft({
            name: item.name,
            price: String(item.price),
            description: item.description,
            active: item.active,
        });
        setDraftErrors({});
        setFormError(null);
        setFormOpen(true);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const name = draft.name.trim();
        const price = Number(draft.price);
        const description = draft.description.trim();
        const nextErrors: DraftErrors = {};

        if (!name) {
            nextErrors.name = 'Nama add-on wajib diisi.';
        } else if (
            addons.some(
                (item) =>
                    item.id !== editingId &&
                    item.name.toLocaleLowerCase('id-ID') ===
                        name.toLocaleLowerCase('id-ID'),
            )
        ) {
            nextErrors.name = 'Nama add-on tersebut sudah digunakan.';
        }

        if (!Number.isInteger(price) || price < 0 || price > MAX_PRICE) {
            nextErrors.price =
                'Harga tambahan harus berupa angka rupiah yang valid.';
        }

        if (description.length > MAX_DESCRIPTION) {
            nextErrors.description = `Deskripsi maksimal ${MAX_DESCRIPTION} karakter.`;
        }

        if (Object.keys(nextErrors).length > 0) {
            setDraftErrors(nextErrors);
            setFormError('Periksa kembali data add-on sebelum menyimpan.');
            return;
        }

        const nextAddon: GroomingAddon = {
            id: editingId ?? `addon-${crypto.randomUUID()}`,
            name,
            price,
            description,
            active: draft.active,
        };

        const nextAddons = editingId
            ? addons.map((item) => (item.id === editingId ? nextAddon : item))
            : [...addons, nextAddon];

        const saved = persist(
            nextAddons,
            editingId
                ? `Add-on "${name}" berhasil diperbarui.`
                : `Add-on "${name}" berhasil ditambahkan.`,
        );

        if (saved) {
            setFormOpen(false);
            setEditingId(null);
            setDraft(EMPTY_DRAFT);
            setDraftErrors({});
            setFormError(null);
        }
    };

    const toggleStatus = (item: GroomingAddon) => {
        const nextAddons = addons.map((entry) =>
            entry.id === item.id ? { ...entry, active: !entry.active } : entry,
        );

        persist(
            nextAddons,
            `Add-on "${item.name}" ${item.active ? 'dinonaktifkan' : 'diaktifkan'}.`,
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;

        const nextAddons = addons.filter((item) => item.id !== deleteTarget.id);

        if (persist(nextAddons, `Add-on "${deleteTarget.name}" dihapus.`)) {
            if (editingId === deleteTarget.id) setEditingId(null);
            setDeleteTarget(null);
        }
    };

    return (
        <EmployeeAppShell>
            <section
                className="min-h-full"
                aria-labelledby="grooming-addons-title"
            >
                <div className="w-full space-y-6">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h1
                                id="grooming-addons-title"
                                className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                            >
                                Add-ons Grooming
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                                Kelola layanan tambahan opsional yang dapat
                                dipilih pelanggan saat memesan sesi grooming.
                            </p>
                        </div>

                        <Button
                            type="button"
                            onClick={openCreateForm}
                            disabled={!loaded}
                            className="h-10 shrink-0 gap-2 bg-[#10B981] px-4 text-white hover:bg-[#059669]"
                        >
                            <Plus aria-hidden="true" />
                            Tambah Add-on Baru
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
                                <Sparkles
                                    className="size-4 text-emerald-600"
                                    aria-hidden="true"
                                />
                                Daftar add-on grooming
                            </CardTitle>
                            <CardDescription>
                                {loaded
                                    ? `${addons.length} add-on terdaftar · ${activeCount} aktif`
                                    : 'Memuat data add-on...'}
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[820px] text-left text-sm">
                                    <caption className="sr-only">
                                        Daftar add-on grooming beserta harga
                                        tambahan, deskripsi singkat, dan status
                                        aktifnya.
                                    </caption>
                                    <thead>
                                        <tr className="border-b border-border bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                            <th
                                                scope="col"
                                                className="px-5 py-3"
                                            >
                                                Nama Add-on
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3 text-right"
                                            >
                                                Harga Tambahan
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3"
                                            >
                                                Deskripsi Singkat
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
                                        {addons.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="hover:bg-slate-50/80"
                                            >
                                                <th
                                                    scope="row"
                                                    className="px-5 py-4 text-left font-semibold text-slate-900"
                                                >
                                                    {item.name}
                                                </th>
                                                <td className="px-5 py-4 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums">
                                                    {formatRupiah(item.price)}
                                                </td>
                                                <td className="max-w-[320px] px-5 py-4 text-slate-600">
                                                    {item.description || (
                                                        <span className="text-slate-400">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <StatusToggle
                                                        active={item.active}
                                                        label={`add-on ${item.name}`}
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
                                                            aria-label={`Ubah add-on ${item.name}`}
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
                                                            aria-label={`Hapus add-on ${item.name}`}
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

                                        {loaded && addons.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={5}
                                                    className="px-5 py-12 text-center text-muted-foreground"
                                                >
                                                    Belum ada add-on grooming.
                                                    Tambahkan layanan tambahan
                                                    pertama melalui tombol
                                                    &quot;Tambah Add-on
                                                    Baru&quot;.
                                                </td>
                                            </tr>
                                        ) : null}

                                        {!loaded ? (
                                            <tr>
                                                <td
                                                    colSpan={5}
                                                    className="px-5 py-12 text-center text-muted-foreground"
                                                >
                                                    Memuat data add-on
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
                                Harga add-on ditambahkan ke tarif dasar paket
                                grooming. Data disimpan di browser ini
                                (localStorage) dan belum tersinkron ke server.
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
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>
                            {editingAddon
                                ? 'Ubah add-on grooming'
                                : 'Tambah add-on baru'}
                        </DialogTitle>
                        <DialogDescription>
                            Add-on bersifat opsional dan ditawarkan sebagai
                            layanan tambahan saat pelanggan memesan grooming.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        id={FORM_ID}
                        onSubmit={handleSubmit}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div className="sm:col-span-2">
                            <label
                                htmlFor="addon-name"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Nama add-on{' '}
                                <span className="text-destructive">*</span>
                            </label>
                            <Input
                                id="addon-name"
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
                                placeholder="Contoh: Potong Kuku"
                                maxLength={60}
                                className={FIELD_CLASSES}
                                aria-invalid={Boolean(draftErrors.name)}
                                aria-describedby={
                                    draftErrors.name
                                        ? 'addon-name-error'
                                        : undefined
                                }
                                autoFocus
                                required
                            />
                            {draftErrors.name ? (
                                <p
                                    id="addon-name-error"
                                    className="mt-1 text-xs text-destructive"
                                >
                                    {draftErrors.name}
                                </p>
                            ) : null}
                        </div>

                        <div>
                            <label
                                htmlFor="addon-price"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Harga tambahan (Rp){' '}
                                <span className="text-destructive">*</span>
                            </label>
                            <Input
                                id="addon-price"
                                type="number"
                                inputMode="numeric"
                                min={0}
                                step={1000}
                                value={draft.price}
                                onChange={(event) => {
                                    setDraft((current) => ({
                                        ...current,
                                        price: event.target.value,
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
                                        ? 'addon-price-error'
                                        : undefined
                                }
                                required
                            />
                            {draftErrors.price ? (
                                <p
                                    id="addon-price-error"
                                    className="mt-1 text-xs text-destructive"
                                >
                                    {draftErrors.price}
                                </p>
                            ) : (
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {draft.price && Number(draft.price) >= 0
                                        ? formatRupiah(Number(draft.price))
                                        : 'Masukkan nominal rupiah.'}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="addon-description"
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                                Deskripsi singkat
                            </label>
                            <Input
                                id="addon-description"
                                value={draft.description}
                                onChange={(event) => {
                                    setDraft((current) => ({
                                        ...current,
                                        description: event.target.value,
                                    }));
                                    setDraftErrors((current) => ({
                                        ...current,
                                        description: undefined,
                                    }));
                                }}
                                placeholder="Contoh: Merapikan kuku tanpa melukai bantalan kaki."
                                maxLength={MAX_DESCRIPTION}
                                className={FIELD_CLASSES}
                                aria-invalid={Boolean(draftErrors.description)}
                                aria-describedby={
                                    draftErrors.description
                                        ? 'addon-description-error'
                                        : 'addon-description-hint'
                                }
                            />
                            <p
                                id="addon-description-hint"
                                className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground"
                            >
                                <span>
                                    {draftErrors.description ??
                                        'Opsional, maksimal 140 karakter.'}
                                </span>
                                <span className="font-mono tabular-nums">
                                    {draft.description.length}/{MAX_DESCRIPTION}
                                </span>
                            </p>
                        </div>

                        <div className="sm:col-span-2">
                            <span className="mb-1.5 block text-sm font-medium text-slate-700">
                                Status aktif
                            </span>
                            <div className="flex h-10 items-center rounded-lg border border-slate-200 bg-slate-50/60 px-3">
                                <StatusToggle
                                    active={draft.active}
                                    label="add-on ini"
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
                            {editingAddon
                                ? 'Simpan perubahan'
                                : 'Tambah add-on'}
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
                        <DialogTitle>Hapus add-on grooming?</DialogTitle>
                        <DialogDescription>
                            Add-on{' '}
                            <span className="font-semibold text-slate-900">
                                {deleteTarget?.name}
                            </span>{' '}
                            akan dihapus dari daftar layanan tambahan. Tindakan
                            ini tidak dapat dibatalkan.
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
                            Hapus add-on
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </EmployeeAppShell>
    );
}
