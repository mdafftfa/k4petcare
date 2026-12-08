import {
    Check,
    CheckCheck,
    ClipboardCheck,
    Droplets,
    LoaderCircle,
    Scissors,
    Sparkles,
    SprayCan,
    TriangleAlert,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { Button } from '@/admin-ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/admin-ui/dialog';

export const GROOMING_CHECKLIST_ITEMS = [
    { id: 'earCleaning', label: 'Pembersihan Telinga', icon: Sparkles },
    { id: 'nailTrimming', label: 'Potong Kuku', icon: Scissors },
    { id: 'fleaBath', label: 'Mandi Kutu', icon: Droplets },
    { id: 'coatBrushing', label: 'Sisir Bulu', icon: ClipboardCheck },
    { id: 'fragranceSpray', label: 'Fragrance Spray', icon: SprayCan },
] as const;

export type GroomingChecklistItemId =
    (typeof GROOMING_CHECKLIST_ITEMS)[number]['id'];

export type GroomingChecklistValues = {
    checklist: Record<GroomingChecklistItemId, boolean>;
    careNotes: string;
};

export type GroomingChecklistModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    petName: string;
    packageName?: string;
    initialValues?: GroomingChecklistValues;
    onSave: (values: GroomingChecklistValues) => void | Promise<void>;
};

const EMPTY_CHECKLIST: GroomingChecklistValues['checklist'] = {
    earCleaning: false,
    nailTrimming: false,
    fleaBath: false,
    coatBrushing: false,
    fragranceSpray: false,
};

const MAX_NOTES_LENGTH = 1000;

function createValues(
    initialValues?: GroomingChecklistValues,
): GroomingChecklistValues {
    return {
        checklist: { ...EMPTY_CHECKLIST, ...initialValues?.checklist },
        careNotes: initialValues?.careNotes ?? '',
    };
}

export function GroomingChecklistModal({
    open,
    onOpenChange,
    petName,
    packageName,
    initialValues,
    onSave,
}: GroomingChecklistModalProps) {
    const [values, setValues] = useState(() => createValues(initialValues));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setValues(createValues(initialValues));
            setError(null);
        }
    }, [open, initialValues]);

    const completedCount = GROOMING_CHECKLIST_ITEMS.filter(
        ({ id }) => values.checklist[id],
    ).length;

    const handleOpenChange = (nextOpen: boolean) => {
        if (saving && !nextOpen) return;
        onOpenChange(nextOpen);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (saving) return;

        setSaving(true);
        setError(null);
        try {
            await onSave({
                checklist: { ...values.checklist },
                careNotes: values.careNotes.trim(),
            });
            onOpenChange(false);
        } catch (saveError) {
            setError(
                saveError instanceof Error
                    ? saveError.message
                    : 'Catatan perawatan gagal disimpan. Silakan coba lagi.',
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                showCloseButton={!saving}
                className="max-h-[min(90dvh,760px)] gap-0 overflow-y-auto p-0 sm:max-w-xl"
            >
                <form onSubmit={handleSubmit}>
                    <DialogHeader className="border-b border-slate-100 px-5 py-5 pr-12 sm:px-6">
                        <div className="mb-1 flex items-center gap-2 text-violet-700">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-violet-50">
                                <ClipboardCheck
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <span className="text-[10px] font-bold tracking-[0.12em] uppercase">
                                Grooming · Checklist layanan
                            </span>
                        </div>
                        <DialogTitle className="text-lg font-extrabold text-slate-900">
                            Checklist & Catatan Perawatan
                        </DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed text-slate-500">
                            Tandai perawatan yang sudah dilakukan dan catat
                            kondisi kulit atau bulu untuk dilaporkan kepada
                            pemilik.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5 px-5 py-5 sm:px-6">
                        <section aria-labelledby="checklist-heading">
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <div>
                                    <h3
                                        id="checklist-heading"
                                        className="text-sm font-bold text-slate-900"
                                    >
                                        Perawatan yang dilakukan
                                    </h3>
                                    <p className="mt-0.5 text-[11px] text-slate-500">
                                        Pilih semua layanan yang sudah selesai.
                                    </p>
                                </div>
                                <span
                                    aria-live="polite"
                                    className="shrink-0 rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold text-violet-700"
                                >
                                    {completedCount}/
                                    {GROOMING_CHECKLIST_ITEMS.length} selesai
                                </span>
                            </div>

                            <div className="space-y-2">
                                {GROOMING_CHECKLIST_ITEMS.map(
                                    ({ id, label, icon: Icon }) => {
                                        const checked = values.checklist[id];
                                        const inputId = `grooming-checklist-${id}`;
                                        return (
                                            <label
                                                key={id}
                                                htmlFor={inputId}
                                                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors ${
                                                    checked
                                                        ? 'border-violet-200 bg-violet-50/60'
                                                        : 'border-slate-200 bg-white hover:bg-slate-50'
                                                }`}
                                            >
                                                <input
                                                    id={inputId}
                                                    type="checkbox"
                                                    checked={checked}
                                                    disabled={saving}
                                                    onChange={(event) => {
                                                        setValues(
                                                            (current) => ({
                                                                ...current,
                                                                checklist: {
                                                                    ...current.checklist,
                                                                    [id]: event
                                                                        .target
                                                                        .checked,
                                                                },
                                                            }),
                                                        );
                                                    }}
                                                    className="peer sr-only"
                                                />
                                                <span
                                                    aria-hidden="true"
                                                    className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-violet-500 peer-focus-visible:ring-offset-2 peer-focus-visible:outline-none ${
                                                        checked
                                                            ? 'border-violet-700 bg-violet-700 text-white'
                                                            : 'border-slate-300 bg-white text-transparent'
                                                    }`}
                                                >
                                                    <Check
                                                        className="size-3.5"
                                                        strokeWidth={3}
                                                    />
                                                </span>
                                                <span
                                                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                                                        checked
                                                            ? 'bg-white text-violet-700'
                                                            : 'bg-slate-100 text-slate-500'
                                                    }`}
                                                >
                                                    <Icon
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <span
                                                    className={`flex-1 text-sm font-semibold ${
                                                        checked
                                                            ? 'text-violet-950'
                                                            : 'text-slate-700'
                                                    }`}
                                                >
                                                    {label}
                                                </span>
                                                {checked ? (
                                                    <span className="text-[10px] font-bold text-violet-700">
                                                        Selesai
                                                    </span>
                                                ) : null}
                                            </label>
                                        );
                                    },
                                )}
                            </div>
                        </section>

                        <section>
                            <div className="mb-2 flex items-start justify-between gap-3">
                                <div>
                                    <label
                                        htmlFor="grooming-care-notes"
                                        className="text-sm font-bold text-slate-900"
                                    >
                                        Catatan perawatan kulit & bulu
                                    </label>
                                    <p
                                        id="grooming-care-notes-hint"
                                        className="mt-0.5 text-[11px] leading-relaxed text-slate-500"
                                    >
                                        Catat kondisi atau saran perawatan di
                                        rumah untuk pemilik.
                                    </p>
                                </div>
                                <span
                                    className="shrink-0 pt-0.5 text-[10px] text-slate-400"
                                    aria-live="polite"
                                >
                                    {values.careNotes.length}/{MAX_NOTES_LENGTH}
                                </span>
                            </div>
                            <textarea
                                id="grooming-care-notes"
                                value={values.careNotes}
                                disabled={saving}
                                maxLength={MAX_NOTES_LENGTH}
                                aria-describedby="grooming-care-notes-hint"
                                onChange={(event) =>
                                    setValues((current) => ({
                                        ...current,
                                        careNotes: event.target.value,
                                    }))
                                }
                                placeholder={`Contoh: kondisi kulit ${petName} baik. Bulu di area leher agak kusut, sisir perlahan setiap hari.`}
                                rows={4}
                                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-800 transition outline-none placeholder:text-slate-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/15 disabled:bg-slate-50"
                            />
                        </section>

                        <div
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                            aria-live="polite"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-slate-800">
                                    {petName}
                                </p>
                                {packageName ? (
                                    <p className="mt-0.5 truncate text-[10px] text-slate-500">
                                        {packageName}
                                    </p>
                                ) : null}
                            </div>
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                                <CheckCheck
                                    className="size-3.5 text-violet-600"
                                    aria-hidden="true"
                                />
                                Ringkasan untuk pemilik
                            </span>
                        </div>

                        {error ? (
                            <p
                                role="alert"
                                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"
                            >
                                <TriangleAlert
                                    className="mt-0.5 size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                {error}
                            </p>
                        ) : null}
                    </div>

                    <DialogFooter className="border-t border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
                        <DialogClose
                            render={<Button type="button" variant="outline" />}
                            disabled={saving}
                        >
                            Batal
                        </DialogClose>
                        <Button
                            type="submit"
                            disabled={saving}
                            className="bg-violet-700 text-white hover:bg-violet-800"
                        >
                            {saving ? (
                                <>
                                    <LoaderCircle
                                        className="size-4 animate-spin"
                                        aria-hidden="true"
                                    />
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    <CheckCheck
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Simpan catatan
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
