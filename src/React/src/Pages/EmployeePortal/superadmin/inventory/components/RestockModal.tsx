import {
    Banknote,
    CalendarDays,
    CheckCircle2,
    ImagePlus,
    Loader2,
    PackagePlus,
    Tag,
    TriangleAlert,
    Upload,
    X,
} from 'lucide-react';
import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type DragEvent,
    type FormEvent,
} from 'react';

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
import { Input } from '@/admin-ui/input';
import { cn } from '@/lib/utils';

export type RestockMode = 'restock' | 'price' | 'new';

export type RestockProduct = {
    name: string;
    sku: string;
    batch?: string;
    price: number;
    stock: number;
    image?: string;
    imageAlt?: string;
};

/**
 * Foto produk yang dipilih Super Admin.
 * `publicUrl` terisi hanya jika uploader R2 sudah dijalankan; pada mode demo
 * file tetap dikirim ke `onSubmit` agar backend dapat mengunggahnya.
 */
export type RestockPhoto = {
    file: File;
    previewUrl: string;
    publicUrl: string | null;
};

/**
 * Adapter unggah foto ke Cloudflare R2.
 *
 * Alur yang disarankan: backend membuat presigned PUT URL lewat S3 API R2
 * (`POST /api/uploads/r2` → `{ uploadUrl, publicUrl }`), lalu adapter melakukan
 * `PUT uploadUrl` dengan body file dan memanggil `onProgress` selama unggah.
 * Kembalikan `publicUrl` (custom domain / r2.dev) setelah selesai.
 */
export type ProductPhotoUploader = (
    file: File,
    onProgress: (percent: number) => void,
) => Promise<string>;

export type RestockValues = {
    /** Jumlah stok masuk. `0` untuk mode edit harga. */
    additionalStock: number;
    price: number;
    /** Tanggal kadaluarsa batch format `YYYY-MM-DD`. Kosong untuk edit harga. */
    expiryDate: string;
    photo: RestockPhoto | null;
};

export type RestockModalProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode?: RestockMode;
    product?: RestockProduct | null;
    /** Kosongkan untuk mode demo (unggahan diserahkan ke backend saat submit). */
    uploadPhoto?: ProductPhotoUploader;
    onSubmit: (
        values: RestockValues,
        mode: RestockMode,
    ) => void | Promise<void>;
};

type FormState = {
    stock: string;
    price: string;
    expiry: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

const MAX_STOCK_INPUT = 999;
const MAX_PRICE = 1_000_000_000;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const MODE_META: Record<
    RestockMode,
    {
        title: string;
        description: string;
        submitLabel: string;
        icon: typeof PackagePlus;
    }
> = {
    restock: {
        title: 'Tambah Stok Produk',
        description:
            'Catat stok masuk, sesuaikan harga jual, dan tentukan masa berlaku batch.',
        submitLabel: 'Simpan Stok',
        icon: PackagePlus,
    },
    price: {
        title: 'Edit Harga Jual',
        description:
            'Perbarui harga jual produk. Perubahan langsung dipakai katalog toko pelanggan.',
        submitLabel: 'Simpan Harga',
        icon: Tag,
    },
    new: {
        title: 'Tambah Item Produk Baru',
        description:
            'Daftarkan item baru ke inventaris beserta stok awal, harga, batch, dan foto produk.',
        submitLabel: 'Tambah Item',
        icon: ImagePlus,
    },
};

const FIELD_CLASSES =
    'h-10 rounded-lg border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20 aria-invalid:border-red-300 aria-invalid:ring-red-500/20';

const numberFormatter = new Intl.NumberFormat('id-ID');

function formatRupiah(value: number) {
    return `Rp ${numberFormatter.format(value)}`;
}

function formatFileSize(bytes: number) {
    if (bytes < 1024 * 1024)
        return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function toDateInputValue(date: Date) {
    const offset = date.getTimezoneOffset() * 60_000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

function validate(
    values: FormState,
    mode: RestockMode,
    todayIso: string,
): FormErrors {
    const errors: FormErrors = {};

    if (mode !== 'price') {
        const stock = Number(values.stock);

        if (!values.stock.trim()) {
            errors.stock = 'Jumlah stok tambahan wajib diisi.';
        } else if (!Number.isInteger(stock) || stock < 1) {
            errors.stock = 'Jumlah stok tambahan minimal 1 item.';
        } else if (stock > MAX_STOCK_INPUT) {
            errors.stock = `Jumlah stok tambahan maksimal ${MAX_STOCK_INPUT} item.`;
        }
    }

    const price = Number(values.price);

    if (!values.price.trim()) {
        errors.price = 'Harga jual wajib diisi.';
    } else if (!Number.isInteger(price) || price < 1) {
        errors.price = 'Harga jual harus berupa angka lebih dari 0.';
    } else if (price > MAX_PRICE) {
        errors.price = 'Harga jual terlalu besar. Periksa kembali nominalnya.';
    }

    if (mode !== 'price') {
        if (!values.expiry) {
            errors.expiry = 'Tanggal kadaluarsa batch wajib diisi.';
        } else if (values.expiry < todayIso) {
            errors.expiry = 'Tanggal kadaluarsa tidak boleh di masa lalu.';
        }
    }

    return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
    if (!message) return null;

    return (
        <p
            id={id}
            className="mt-1 flex items-start gap-1 text-[11px] font-medium text-red-600"
        >
            <TriangleAlert
                className="mt-px size-3 shrink-0"
                aria-hidden="true"
            />
            {message}
        </p>
    );
}

function PhotoUploadField({
    value,
    onChange,
    onUploadingChange,
    uploadPhoto,
    disabled,
}: {
    value: RestockPhoto | null;
    onChange: (photo: RestockPhoto | null) => void;
    onUploadingChange?: (uploading: boolean) => void;
    uploadPhoto?: ProductPhotoUploader;
    disabled?: boolean;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const previewUrlRef = useRef<string | null>(null);
    const demoTimerRef = useRef<number | null>(null);

    const [dragging, setDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        previewUrlRef.current = value?.previewUrl ?? null;
    }, [value]);

    useEffect(() => {
        return () => {
            if (demoTimerRef.current !== null) {
                window.clearInterval(demoTimerRef.current);
            }
            if (previewUrlRef.current?.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrlRef.current);
            }
        };
    }, []);

    const setBusy = (busy: boolean) => {
        setUploading(busy);
        onUploadingChange?.(busy);
    };

    const revokePreview = (url: string | null) => {
        if (url?.startsWith('blob:')) URL.revokeObjectURL(url);
    };

    const selectFile = (file: File) => {
        setError(null);

        if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
            setError('Format foto harus JPG, PNG, atau WebP.');
            return;
        }

        if (file.size > MAX_PHOTO_BYTES) {
            setError('Ukuran foto maksimal 5 MB.');
            return;
        }

        const previousPreview = value?.previewUrl ?? null;
        const previewUrl = URL.createObjectURL(file);

        onChange({ file, previewUrl, publicUrl: null });
        revokePreview(previousPreview);
        setProgress(0);

        if (!uploadPhoto) {
            // Mode demo: tampilkan progres lokal; file diteruskan saat submit.
            setBusy(true);
            let current = 0;
            demoTimerRef.current = window.setInterval(() => {
                current = Math.min(100, current + 25);
                setProgress(current);

                if (current >= 100) {
                    if (demoTimerRef.current !== null) {
                        window.clearInterval(demoTimerRef.current);
                        demoTimerRef.current = null;
                    }
                    setBusy(false);
                }
            }, 70);
            return;
        }

        setBusy(true);

        void (async () => {
            try {
                const publicUrl = await uploadPhoto(file, (percent) => {
                    setProgress(
                        Math.min(100, Math.max(0, Math.round(percent))),
                    );
                });

                onChange({ file, previewUrl, publicUrl });
                setProgress(100);
            } catch {
                setError(
                    'Gagal mengunggah foto ke Cloudflare R2. Coba lagi atau hubungi admin.',
                );
                onChange(null);
                revokePreview(previewUrl);
                setProgress(0);
            } finally {
                setBusy(false);
            }
        })();
    };

    const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (file) selectFile(file);
    };

    const handleDrop = (event: DragEvent<HTMLElement>) => {
        event.preventDefault();
        setDragging(false);
        if (disabled || uploading) return;

        const file = event.dataTransfer.files?.[0];
        if (file) selectFile(file);
    };

    const clearPhoto = () => {
        revokePreview(value?.previewUrl ?? null);
        onChange(null);
        setError(null);
        setProgress(0);
    };

    const openPicker = () => {
        if (disabled || uploading) return;
        inputRef.current?.click();
    };

    const fileInput = (
        <input
            ref={inputRef}
            id="restock-photo-input"
            type="file"
            accept={ACCEPTED_PHOTO_TYPES.join(',')}
            className="sr-only"
            tabIndex={-1}
            onChange={handleFileInput}
        />
    );

    return (
        <div>
            <div className="mb-1 flex items-center justify-between gap-2">
                <label
                    htmlFor="restock-photo-input"
                    className="text-xs font-semibold text-slate-700"
                >
                    Foto Produk
                </label>
                <span className="text-[10px] font-medium text-slate-400">
                    JPG, PNG, WebP · maks. 5 MB
                </span>
            </div>

            {value ? (
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                    <span className="block size-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={value.previewUrl}
                            alt="Pratinjau foto produk"
                            className="size-full object-cover"
                        />
                    </span>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-900">
                            {value.file.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                            {formatFileSize(value.file.size)} ·{' '}
                            {value.publicUrl
                                ? 'Terunggah ke Cloudflare R2'
                                : uploading
                                  ? 'Mengunggah...'
                                  : 'Siap diunggah'}
                        </p>

                        {uploading ? (
                            <div
                                role="progressbar"
                                aria-label="Progres unggah foto produk"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={progress}
                                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
                            >
                                <div
                                    className="h-full rounded-full bg-[#10B981] transition-[width] duration-200"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                        <button
                            type="button"
                            onClick={openPicker}
                            disabled={disabled || uploading}
                            className="inline-flex h-7 items-center rounded-md border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-50"
                        >
                            Ganti
                        </button>
                        <button
                            type="button"
                            onClick={clearPhoto}
                            disabled={disabled || uploading}
                            aria-label="Hapus foto produk"
                            className="flex size-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-50"
                        >
                            <X className="size-3.5" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={openPicker}
                    onDragOver={(event) => {
                        event.preventDefault();
                        if (!disabled) setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                    disabled={disabled}
                    aria-describedby="restock-photo-hint"
                    className={cn(
                        'flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-4 py-5 text-center transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60',
                        dragging
                            ? 'border-emerald-400 bg-emerald-50/70'
                            : 'border-slate-300 bg-slate-50/60 hover:border-emerald-300 hover:bg-emerald-50/40',
                    )}
                >
                    <span className="flex size-9 items-center justify-center rounded-full bg-white text-emerald-600 shadow-sm ring-1 ring-slate-200">
                        <Upload className="size-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                        Seret foto ke sini atau pilih file
                    </span>
                    <span
                        id="restock-photo-hint"
                        className="text-[10px] text-slate-500"
                    >
                        {uploadPhoto
                            ? 'Diunggah langsung ke Cloudflare R2 via presigned URL.'
                            : 'Mode demo: foto dipratinjau lokal dan dikirim bersama form.'}
                    </span>
                </button>
            )}

            {fileInput}

            {error ? (
                <p
                    role="alert"
                    className="mt-1.5 flex items-start gap-1 text-[11px] font-medium text-red-600"
                >
                    <TriangleAlert
                        className="mt-px size-3 shrink-0"
                        aria-hidden="true"
                    />
                    {error}
                </p>
            ) : null}
        </div>
    );
}

export function RestockModal({
    open,
    onOpenChange,
    mode = 'restock',
    product,
    uploadPhoto,
    onSubmit,
}: RestockModalProps) {
    const modeMeta = MODE_META[mode];
    const ModeIcon = modeMeta.icon;

    const [values, setValues] = useState<FormState>({
        stock: '1',
        price: product ? String(product.price) : '',
        expiry: '',
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [photo, setPhoto] = useState<RestockPhoto | null>(null);
    const [photoUploading, setPhotoUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [todayIso, setTodayIso] = useState('');

    const wasOpen = useRef(false);
    const stockInputRef = useRef<HTMLInputElement>(null);
    const priceInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setTodayIso(toDateInputValue(new Date()));
    }, []);

    useEffect(() => {
        if (!open) {
            wasOpen.current = false;
            return;
        }

        if (wasOpen.current) return;
        wasOpen.current = true;

        setValues({
            stock: '1',
            price: product ? String(product.price) : '',
            expiry: '',
        });
        setErrors({});
        setFormError(null);
        setPhoto(null);
        setPhotoUploading(false);
        setSubmitting(false);
    }, [open, mode, product]);

    const updateValue = (key: keyof FormState, next: string) => {
        setValues((current) => ({ ...current, [key]: next }));
        setErrors((current) => {
            if (!current[key]) return current;

            const nextErrors = { ...current };
            delete nextErrors[key];
            return nextErrors;
        });
        setFormError(null);
    };

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen && (submitting || photoUploading)) return;
        onOpenChange(nextOpen);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting || photoUploading) return;

        const today = toDateInputValue(new Date());
        const nextErrors = validate(values, mode, today);
        setErrors(nextErrors);

        const firstInvalid = (['stock', 'price', 'expiry'] as const).find(
            (field) => nextErrors[field],
        );

        if (firstInvalid) {
            document.getElementById(`restock-${firstInvalid}`)?.focus();
            return;
        }

        const additionalStock = mode === 'price' ? 0 : Number(values.stock);
        const payload: RestockValues = {
            additionalStock,
            price: Number(values.price),
            expiryDate: mode === 'price' ? '' : values.expiry,
            photo,
        };

        setSubmitting(true);
        setFormError(null);

        try {
            await onSubmit(payload, mode);
            onOpenChange(false);
        } catch (error) {
            setSubmitting(false);
            setFormError(
                error instanceof Error
                    ? error.message
                    : 'Terjadi kesalahan pada server. Coba lagi beberapa saat.',
            );
        }
    };

    const numericStock = Number(values.stock);
    const numericPrice = Number(values.price);
    const stockPreview =
        Number.isFinite(numericStock) && numericStock > 0
            ? (product?.stock ?? 0) + numericStock
            : (product?.stock ?? 0);

    const isPriceMode = mode === 'price';

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                showCloseButton={false}
                initialFocus={() =>
                    mode === 'price'
                        ? priceInputRef.current
                        : stockInputRef.current
                }
                aria-labelledby="restock-modal-title"
                className="max-w-xl gap-0 overflow-hidden p-0 sm:max-w-xl"
            >
                <form onSubmit={handleSubmit} noValidate className="contents">
                    <DialogHeader className="relative gap-1 border-b border-slate-100 px-5 py-4">
                        <div className="flex items-start gap-3 pr-8">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <ModeIcon
                                    className="size-4.5"
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="min-w-0">
                                <DialogTitle
                                    id="restock-modal-title"
                                    className="text-base font-bold text-slate-900"
                                >
                                    {modeMeta.title}
                                </DialogTitle>
                                <DialogDescription className="mt-0.5 text-xs leading-5 text-slate-500">
                                    {modeMeta.description}
                                </DialogDescription>
                            </div>
                        </div>

                        <DialogClose
                            render={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="absolute top-3 right-3 text-slate-400 hover:text-slate-700"
                                />
                            }
                            aria-label="Tutup formulir inventaris"
                        >
                            <X className="size-4" aria-hidden="true" />
                        </DialogClose>
                    </DialogHeader>

                    <div className="max-h-[70dvh] space-y-4 overflow-y-auto px-5 py-4">
                        {product ? (
                            <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                                {product.image ? (
                                    <span className="block size-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={product.image}
                                            alt={
                                                product.imageAlt ?? product.name
                                            }
                                            className="size-full object-cover"
                                        />
                                    </span>
                                ) : (
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400">
                                        <ImagePlus
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                )}

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-slate-900">
                                        {product.name}
                                    </p>
                                    <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                                        {product.sku}
                                        {product.batch
                                            ? ` · Batch ${product.batch}`
                                            : ''}
                                    </p>
                                </div>

                                <div className="shrink-0 text-right">
                                    <p className="text-[10px] font-medium tracking-wide text-slate-400 uppercase">
                                        Stok saat ini
                                    </p>
                                    <p className="text-sm font-bold text-slate-900 tabular-nums">
                                        {numberFormatter.format(product.stock)}{' '}
                                        item
                                    </p>
                                </div>
                            </div>
                        ) : null}

                        <div
                            className={cn(
                                'grid gap-4',
                                isPriceMode ? '' : 'sm:grid-cols-2',
                            )}
                        >
                            {!isPriceMode ? (
                                <div className="min-w-0">
                                    <label
                                        htmlFor="restock-stock"
                                        className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700"
                                    >
                                        Jumlah Stok Tambahan
                                        <span
                                            className="text-red-500"
                                            aria-hidden="true"
                                        >
                                            *
                                        </span>
                                    </label>
                                    <Input
                                        ref={stockInputRef}
                                        id="restock-stock"
                                        name="additionalStock"
                                        type="number"
                                        inputMode="numeric"
                                        min={1}
                                        max={MAX_STOCK_INPUT}
                                        value={values.stock}
                                        onChange={(event) =>
                                            updateValue(
                                                'stock',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="Contoh: 12"
                                        autoComplete="off"
                                        aria-invalid={
                                            errors.stock ? true : undefined
                                        }
                                        aria-describedby={
                                            errors.stock
                                                ? 'restock-stock-error'
                                                : 'restock-stock-hint'
                                        }
                                        className={cn(
                                            FIELD_CLASSES,
                                            'w-full tabular-nums',
                                        )}
                                    />
                                    <FieldError
                                        id="restock-stock-error"
                                        message={errors.stock}
                                    />
                                    {!errors.stock ? (
                                        <p
                                            id="restock-stock-hint"
                                            className="mt-1 text-[11px] text-slate-500"
                                        >
                                            {product
                                                ? `Stok menjadi ${numberFormatter.format(stockPreview)} item.`
                                                : 'Stok awal item baru di inventaris.'}
                                        </p>
                                    ) : null}
                                </div>
                            ) : null}

                            <div className="min-w-0">
                                <label
                                    htmlFor="restock-price"
                                    className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700"
                                >
                                    Harga Jual Baru
                                    <span
                                        className="text-red-500"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </label>
                                <div className="relative">
                                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold text-slate-400">
                                        Rp
                                    </span>
                                    <Input
                                        ref={priceInputRef}
                                        id="restock-price"
                                        name="price"
                                        type="number"
                                        inputMode="numeric"
                                        min={1}
                                        max={MAX_PRICE}
                                        step={500}
                                        value={values.price}
                                        onChange={(event) =>
                                            updateValue(
                                                'price',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="185000"
                                        autoComplete="off"
                                        aria-invalid={
                                            errors.price ? true : undefined
                                        }
                                        aria-describedby={
                                            errors.price
                                                ? 'restock-price-error'
                                                : 'restock-price-hint'
                                        }
                                        className={cn(
                                            FIELD_CLASSES,
                                            'w-full pl-8 tabular-nums',
                                        )}
                                    />
                                </div>
                                <FieldError
                                    id="restock-price-error"
                                    message={errors.price}
                                />
                                {!errors.price ? (
                                    <p
                                        id="restock-price-hint"
                                        className="mt-1 flex items-center gap-1 text-[11px] text-slate-500"
                                    >
                                        <Banknote
                                            className="size-3 text-slate-400"
                                            aria-hidden="true"
                                        />
                                        {Number.isFinite(numericPrice) &&
                                        numericPrice > 0
                                            ? formatRupiah(numericPrice)
                                            : 'Harga jual yang tampil di katalog.'}
                                    </p>
                                ) : null}
                            </div>
                        </div>

                        {!isPriceMode ? (
                            <div>
                                <label
                                    htmlFor="restock-expiry"
                                    className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700"
                                >
                                    Tanggal Kadaluarsa Batch
                                    <span
                                        className="text-red-500"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </label>
                                <div className="relative">
                                    <CalendarDays
                                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <Input
                                        id="restock-expiry"
                                        name="expiryDate"
                                        type="date"
                                        min={todayIso || undefined}
                                        value={values.expiry}
                                        onChange={(event) =>
                                            updateValue(
                                                'expiry',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={
                                            errors.expiry ? true : undefined
                                        }
                                        aria-describedby={
                                            errors.expiry
                                                ? 'restock-expiry-error'
                                                : 'restock-expiry-hint'
                                        }
                                        className={cn(
                                            FIELD_CLASSES,
                                            'w-full pl-9',
                                        )}
                                    />
                                </div>
                                <FieldError
                                    id="restock-expiry-error"
                                    message={errors.expiry}
                                />
                                {!errors.expiry ? (
                                    <p
                                        id="restock-expiry-hint"
                                        className="mt-1 text-[11px] text-slate-500"
                                    >
                                        Batch otomatis ditandai kedaluwarsa pada
                                        tanggal ini.
                                    </p>
                                ) : null}
                            </div>
                        ) : null}

                        <PhotoUploadField
                            value={photo}
                            onChange={setPhoto}
                            onUploadingChange={setPhotoUploading}
                            uploadPhoto={uploadPhoto}
                            disabled={submitting}
                        />
                    </div>

                    {formError ? (
                        <div
                            role="alert"
                            className="mx-5 mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700"
                        >
                            <TriangleAlert
                                className="mt-0.5 size-3.5 shrink-0"
                                aria-hidden="true"
                            />
                            {formError}
                        </div>
                    ) : null}

                    <DialogFooter className="gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={submitting}
                            onClick={() => handleOpenChange(false)}
                            className="h-9 rounded-lg border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            Batal
                        </Button>

                        <Button
                            type="submit"
                            disabled={submitting || photoUploading}
                            className="h-9 gap-2 rounded-lg bg-[#10B981] px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-500/30 hover:bg-emerald-600 disabled:bg-emerald-500/70"
                        >
                            {submitting ? (
                                <Loader2
                                    className="size-4 animate-spin"
                                    aria-hidden="true"
                                />
                            ) : (
                                <CheckCircle2
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            )}
                            {submitting ? 'Menyimpan...' : modeMeta.submitLabel}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default RestockModal;
