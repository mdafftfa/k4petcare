import Link from '@/lib/link';
import { useRouter } from '@/lib/navigation';
import {
    ArrowLeft,
    Image as ImageIcon,
    ImagePlus,
    PackageCheck,
    Plus,
    Save,
    Trash2,
    TriangleAlert,
} from 'lucide-react';
import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';

import { Button } from '@/admin-ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/admin-ui/select';
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../../components/EmployeeAppShell';
import {
    DEFAULT_INVENTORY_CATEGORIES,
    readInventoryCategories,
    type InventoryCategoryRecord,
} from './inventory-categories';
import {
    INITIAL_PRODUCTS,
    readInventoryProducts,
    saveInventoryProducts,
    type InventoryCategory,
    type InventoryProduct,
} from './inventory-data';

const INVENTORY_PATH = '/employee-portal/superadmin/inventory';
const INPUT_CLASSES =
    'h-10 rounded-lg border-slate-200 bg-white text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20';

type FormValues = {
    name: string;
    category: InventoryCategory;
    image: string;
    description: string;
    notes: string;
};

type VariantValues = {
    id: string;
    name: string;
    batch: string;
    price: string;
    stock: string;
    expiryDate: string;
    imageId: string;
};

type ProductPhoto = {
    id: string;
    src: string;
    name: string;
};

const EMPTY_FORM: FormValues = {
    name: '',
    category: 'food',
    image: '',
    description: '',
    notes: '',
};

const EMPTY_VARIANT: VariantValues = {
    id: 'variant-initial',
    name: '',
    batch: '',
    price: '',
    stock: '0',
    expiryDate: '',
    imageId: '',
};

function toFormValues(product: InventoryProduct): FormValues {
    return {
        name: product.name,
        category: product.category,
        image: product.image,
        description: product.description ?? '',
        notes: product.notes ?? '',
    };
}

function makeSku(existingSkus: Set<string>) {
    let sku = '';
    do {
        sku = `K4-PS-${crypto.randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase()}`;
    } while (existingSkus.has(sku));
    existingSkus.add(sku);
    return sku;
}

async function optimizeProductImage(file: File) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        throw new Error('Pilih foto berformat JPG, PNG, atau WebP.');
    }
    if (file.size > 10 * 1024 * 1024) {
        throw new Error('Ukuran foto maksimal 10 MB.');
    }

    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    try {
        await new Promise<void>((resolve, reject) => {
            image.onload = () => resolve();
            image.onerror = () => reject(new Error('Foto tidak dapat dibuka.'));
            image.src = objectUrl;
        });

        const scale = Math.min(
            1,
            1200 / Math.max(image.naturalWidth, image.naturalHeight),
        );
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Foto tidak dapat diproses.');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, 'image/jpeg', 0.82),
        );
        if (!blob) throw new Error('Foto tidak dapat diproses.');

        return await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () =>
                typeof reader.result === 'string'
                    ? resolve(reader.result)
                    : reject(new Error('Foto tidak dapat dibaca.'));
            reader.onerror = () =>
                reject(new Error('Foto tidak dapat dibaca.'));
            reader.readAsDataURL(blob);
        });
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}

export function InventoryProductForm({
    mode,
    productId,
}: {
    mode: 'add' | 'edit';
    productId?: string;
}) {
    const router = useRouter();
    const [values, setValues] = useState<FormValues>(EMPTY_FORM);
    const [variants, setVariants] = useState<VariantValues[]>([EMPTY_VARIANT]);
    const [photos, setPhotos] = useState<ProductPhoto[]>([]);
    const [products, setProducts] =
        useState<InventoryProduct[]>(INITIAL_PRODUCTS);
    const [categories, setCategories] = useState<InventoryCategoryRecord[]>(
        DEFAULT_INVENTORY_CATEGORIES,
    );
    const [loading, setLoading] = useState(mode === 'edit');
    const [processingPhotos, setProcessingPhotos] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const photoInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        try {
            const currentProducts = readInventoryProducts();
            setProducts(currentProducts);

            if (mode === 'edit') {
                const product = currentProducts.find(
                    (item) => item.sku === productId,
                );
                if (!product) {
                    setError('Produk tidak ditemukan pada inventaris lokal.');
                } else {
                    const existingPhoto = product.image
                        ? {
                              id: 'existing-product-photo',
                              src: product.image,
                              name: 'Foto produk',
                          }
                        : null;
                    setValues(toFormValues(product));
                    setPhotos(existingPhoto ? [existingPhoto] : []);
                    setVariants([
                        {
                            id: 'variant-edit',
                            name: product.variant ?? 'Reguler',
                            batch: product.batch,
                            price: String(product.price),
                            stock: String(product.stock),
                            expiryDate: product.expiryDate ?? '',
                            imageId: existingPhoto?.id ?? '',
                        },
                    ]);
                }
            }
        } catch (readError) {
            setError(
                readError instanceof Error
                    ? readError.message
                    : 'Data inventaris tidak dapat dibaca.',
            );
        } finally {
            setLoading(false);
        }

        try {
            const currentCategories = readInventoryCategories();
            setCategories(currentCategories);
            setValues((current) => {
                if (
                    currentCategories.some(
                        (category) => category.id === current.category,
                    )
                ) {
                    return current;
                }
                return {
                    ...current,
                    category: currentCategories[0]?.id ?? '',
                };
            });
        } catch (categoryError) {
            setError(
                categoryError instanceof Error
                    ? `Kategori tidak dapat dimuat: ${categoryError.message}`
                    : 'Kategori tidak dapat dimuat.',
            );
        }
    }, [mode, productId]);

    const updateValue = <K extends keyof FormValues>(
        key: K,
        value: FormValues[K],
    ) => {
        setValues((current) => ({ ...current, [key]: value }));
    };

    const updateVariant = (
        variantId: string,
        key: keyof Omit<VariantValues, 'id'>,
        value: string,
    ) => {
        setVariants((current) =>
            current.map((variant) =>
                variant.id === variantId
                    ? { ...variant, [key]: value }
                    : variant,
            ),
        );
    };

    const handlePhotoChange = async (files?: FileList | null) => {
        if (!files?.length) return;

        const remainingSlots = 9 - photos.length;
        if (remainingSlots <= 0) {
            setError('Maksimal 9 foto untuk satu produk.');
            return;
        }

        const selectedFiles = Array.from(files).slice(0, remainingSlots);
        const skippedCount = files.length - selectedFiles.length;
        setProcessingPhotos(true);
        setError(null);

        try {
            const newPhotos: ProductPhoto[] = [];
            for (const file of selectedFiles) {
                newPhotos.push({
                    id: crypto.randomUUID(),
                    src: await optimizeProductImage(file),
                    name: file.name,
                });
            }
            setPhotos((current) => [...current, ...newPhotos]);
            if (skippedCount > 0) {
                setError('Maksimal 9 foto. Sebagian foto tidak ditambahkan.');
            }
        } catch (photoError) {
            setError(
                photoError instanceof Error
                    ? photoError.message
                    : 'Foto tidak dapat diproses.',
            );
        } finally {
            setProcessingPhotos(false);
        }
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);

        if (!values.name.trim()) {
            setError('Nama produk wajib diisi.');
            return;
        }
        if (
            variants.some(
                (variant) =>
                    !variant.name.trim() ||
                    !variant.batch.trim() ||
                    variant.price.trim() === '' ||
                    variant.stock.trim() === '' ||
                    !photos.some((photo) => photo.id === variant.imageId),
            )
        ) {
            setError(
                'Lengkapi nama, batch, harga, stok, dan pilih satu foto untuk setiap varian.',
            );
            return;
        }
        if (
            new Set(
                variants.map((variant) =>
                    variant.name.trim().toLocaleLowerCase('id-ID'),
                ),
            ).size !== variants.length
        ) {
            setError('Nama varian tidak boleh sama.');
            return;
        }
        if (!categories.some((category) => category.id === values.category)) {
            setError('Pilih kategori yang masih aktif.');
            return;
        }
        for (const variant of variants) {
            const price = Number(variant.price);
            const stock = Number(variant.stock);
            if (!Number.isFinite(price) || price < 0) {
                setError(
                    'Harga setiap varian harus berupa angka nol atau lebih.',
                );
                return;
            }
            if (!Number.isInteger(stock) || stock < 0 || stock > 999) {
                setError(
                    'Stok setiap varian harus bilangan bulat antara 0 dan 999.',
                );
                return;
            }
        }

        const currentProduct =
            mode === 'edit'
                ? products.find((product) => product.sku === productId)
                : undefined;
        if (mode === 'edit' && !currentProduct) {
            setError('Produk tidak ditemukan pada inventaris lokal.');
            return;
        }

        const existingSkus = new Set(products.map((product) => product.sku));
        const variantProducts = variants.map(
            (variant, index): InventoryProduct => {
                const sku =
                    mode === 'edit' && index === 0 && currentProduct
                        ? currentProduct.sku
                        : makeSku(existingSkus);
                return {
                    catalogId:
                        mode === 'edit' && index === 0 && currentProduct
                            ? currentProduct.catalogId
                            : sku.toLowerCase(),
                    sku,
                    batch: variant.batch.trim().toUpperCase(),
                    image:
                        photos.find((photo) => photo.id === variant.imageId)
                            ?.src ?? '',
                    imageAlt: values.name.trim(),
                    name: values.name.trim(),
                    variant: variant.name.trim(),
                    category: values.category,
                    stock: Number(variant.stock),
                    price: Number(variant.price),
                    expiryDate: variant.expiryDate,
                    description: values.description.trim(),
                    notes: values.notes.trim(),
                };
            },
        );

        const updatedProducts = [
            ...products.filter(
                (item) => item.sku !== productId || mode === 'add',
            ),
            ...variantProducts,
        ];

        try {
            saveInventoryProducts(updatedProducts);
        } catch (saveError) {
            setError(
                saveError instanceof Error
                    ? `Produk belum tersimpan: ${saveError.message}`
                    : 'Produk belum dapat disimpan pada penyimpanan lokal.',
            );
            return;
        }

        router.push(INVENTORY_PATH);
    };

    const isEdit = mode === 'edit';

    return (
        <EmployeeAppShell>
            <main className="min-h-full bg-slate-50">
                <div className="w-full space-y-6">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                                {isEdit
                                    ? 'Edit Produk Petshop'
                                    : 'Tambah Produk Petshop Baru'}
                            </h1>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                {isEdit
                                    ? 'Perbarui informasi produk dan stok inventaris.'
                                    : 'Lengkapi detail produk yang akan dicatat pada inventaris.'}
                            </p>
                        </div>
                        <Button
                            type="button"
                            nativeButton={false}
                            variant="outline"
                            render={<Link href={INVENTORY_PATH} />}
                            className="w-fit gap-2 border-slate-200 bg-white"
                        >
                            <ArrowLeft aria-hidden="true" />
                            Kembali ke Inventaris
                        </Button>
                    </header>

                    {loading ? (
                        <Card className="rounded-xl border-slate-200 bg-white shadow-sm">
                            <CardContent className="p-6 text-sm text-slate-500">
                                Memuat data produk...
                            </CardContent>
                        </Card>
                    ) : isEdit && error && !values.name ? (
                        <Card className="rounded-xl border-slate-200 bg-white shadow-sm">
                            <CardContent className="space-y-4 p-6">
                                <p
                                    role="alert"
                                    className="text-sm text-red-700"
                                >
                                    {error}
                                </p>
                                <Button
                                    type="button"
                                    nativeButton={false}
                                    variant="outline"
                                    render={<Link href={INVENTORY_PATH} />}
                                >
                                    Kembali ke Inventaris
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <Card className="rounded-xl border-slate-200 bg-white shadow-sm">
                                <CardHeader className="border-b border-slate-100 px-5 py-4 sm:px-6">
                                    <CardTitle className="flex items-center gap-2 text-base font-semibold">
                                        <PackageCheck
                                            className="size-4 text-emerald-600"
                                            aria-hidden="true"
                                        />
                                        Informasi Produk
                                    </CardTitle>
                                    <CardDescription>
                                        Informasi dasar untuk identifikasi
                                        produk pada inventaris.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                                    <Field
                                        label="Nama Produk"
                                        htmlFor="product-name"
                                        required
                                    >
                                        <Input
                                            id="product-name"
                                            value={values.name}
                                            onChange={(event) =>
                                                updateValue(
                                                    'name',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Contoh: Makanan Kucing Adult"
                                            required
                                            className={INPUT_CLASSES}
                                        />
                                    </Field>
                                    <Field
                                        label="Kategori"
                                        htmlFor="product-category"
                                        required
                                    >
                                        <Select<InventoryCategory>
                                            items={categories.map(
                                                ({ id, name }) => ({
                                                    value: id,
                                                    label: name,
                                                }),
                                            )}
                                            value={values.category}
                                            onValueChange={(value) => {
                                                if (value)
                                                    updateValue(
                                                        'category',
                                                        value,
                                                    );
                                            }}
                                        >
                                            <SelectTrigger
                                                id="product-category"
                                                disabled={
                                                    categories.length === 0
                                                }
                                                className={cn(
                                                    INPUT_CLASSES,
                                                    'w-full',
                                                )}
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {categories.map((option) => (
                                                    <SelectItem
                                                        key={option.id}
                                                        value={option.id}
                                                    >
                                                        {option.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                    <section
                                        aria-labelledby="product-variants-title"
                                        className="space-y-3 sm:col-span-2"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <h3
                                                    id="product-variants-title"
                                                    className="text-sm font-semibold text-slate-800"
                                                >
                                                    Varian produk
                                                </h3>
                                                <p className="mt-0.5 text-xs text-slate-500">
                                                    Atur ukuran atau tipe,
                                                    harga, stok, dan batch tiap
                                                    varian.
                                                </p>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="h-9 gap-1.5 border-slate-200 px-3 text-xs"
                                                onClick={() =>
                                                    setVariants((current) => [
                                                        ...current,
                                                        {
                                                            ...EMPTY_VARIANT,
                                                            id: crypto.randomUUID(),
                                                            name: '',
                                                        },
                                                    ])
                                                }
                                            >
                                                <Plus aria-hidden="true" />
                                                Tambah varian
                                            </Button>
                                        </div>
                                        <div className="space-y-3">
                                            {variants.map((variant, index) => (
                                                <div
                                                    key={variant.id}
                                                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-4"
                                                >
                                                    <div className="mb-3 flex items-center justify-between">
                                                        <p className="text-xs font-semibold text-slate-700">
                                                            Varian {index + 1}
                                                        </p>
                                                        {variants.length > 1 ? (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon-sm"
                                                                aria-label={`Hapus varian ${index + 1}`}
                                                                onClick={() =>
                                                                    setVariants(
                                                                        (
                                                                            current,
                                                                        ) =>
                                                                            current.filter(
                                                                                (
                                                                                    item,
                                                                                ) =>
                                                                                    item.id !==
                                                                                    variant.id,
                                                                            ),
                                                                    )
                                                                }
                                                                className="text-slate-500 hover:bg-red-50 hover:text-red-700"
                                                            >
                                                                <Trash2 aria-hidden="true" />
                                                            </Button>
                                                        ) : null}
                                                    </div>
                                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                                        <Field
                                                            label="Nama / Ukuran Varian"
                                                            htmlFor={`variant-name-${variant.id}`}
                                                            required
                                                        >
                                                            <Input
                                                                id={`variant-name-${variant.id}`}
                                                                value={
                                                                    variant.name
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    updateVariant(
                                                                        variant.id,
                                                                        'name',
                                                                        event
                                                                            .target
                                                                            .value,
                                                                    )
                                                                }
                                                                placeholder="Contoh: 250 ml"
                                                                required
                                                                className={
                                                                    INPUT_CLASSES
                                                                }
                                                            />
                                                        </Field>
                                                        <Field
                                                            label="No. Batch"
                                                            htmlFor={`variant-batch-${variant.id}`}
                                                            required
                                                        >
                                                            <Input
                                                                id={`variant-batch-${variant.id}`}
                                                                value={
                                                                    variant.batch
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    updateVariant(
                                                                        variant.id,
                                                                        'batch',
                                                                        event.target.value.toUpperCase(),
                                                                    )
                                                                }
                                                                placeholder="BT-2611-A"
                                                                required
                                                                className={cn(
                                                                    INPUT_CLASSES,
                                                                    'font-mono',
                                                                )}
                                                            />
                                                        </Field>
                                                        <Field
                                                            label="Harga Jual (Rp)"
                                                            htmlFor={`variant-price-${variant.id}`}
                                                            required
                                                        >
                                                            <Input
                                                                id={`variant-price-${variant.id}`}
                                                                type="number"
                                                                inputMode="numeric"
                                                                min={0}
                                                                step={1}
                                                                value={
                                                                    variant.price
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    updateVariant(
                                                                        variant.id,
                                                                        'price',
                                                                        event
                                                                            .target
                                                                            .value,
                                                                    )
                                                                }
                                                                placeholder="0"
                                                                required
                                                                className={
                                                                    INPUT_CLASSES
                                                                }
                                                            />
                                                        </Field>
                                                        <Field
                                                            label="Jumlah Stok"
                                                            htmlFor={`variant-stock-${variant.id}`}
                                                            required
                                                        >
                                                            <Input
                                                                id={`variant-stock-${variant.id}`}
                                                                type="number"
                                                                inputMode="numeric"
                                                                min={0}
                                                                max={999}
                                                                step={1}
                                                                value={
                                                                    variant.stock
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    updateVariant(
                                                                        variant.id,
                                                                        'stock',
                                                                        event
                                                                            .target
                                                                            .value,
                                                                    )
                                                                }
                                                                required
                                                                className={
                                                                    INPUT_CLASSES
                                                                }
                                                            />
                                                        </Field>
                                                        <Field
                                                            label="Tanggal Kadaluarsa Batch"
                                                            htmlFor={`variant-expiry-${variant.id}`}
                                                            hint="Opsional"
                                                        >
                                                            <Input
                                                                id={`variant-expiry-${variant.id}`}
                                                                type="date"
                                                                value={
                                                                    variant.expiryDate
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    updateVariant(
                                                                        variant.id,
                                                                        'expiryDate',
                                                                        event
                                                                            .target
                                                                            .value,
                                                                    )
                                                                }
                                                                className={
                                                                    INPUT_CLASSES
                                                                }
                                                            />
                                                        </Field>
                                                        <fieldset className="sm:col-span-2 lg:col-span-3">
                                                            <legend className="mb-1.5 text-sm font-medium text-slate-700">
                                                                Foto varian
                                                                <span className="ml-1 text-red-600">
                                                                    *
                                                                </span>
                                                            </legend>
                                                            {photos.length ? (
                                                                <div
                                                                    role="radiogroup"
                                                                    aria-label={`Foto untuk varian ${index + 1}`}
                                                                    className="flex flex-wrap gap-2"
                                                                >
                                                                    {photos.map(
                                                                        (
                                                                            photo,
                                                                        ) => (
                                                                            <label
                                                                                key={
                                                                                    photo.id
                                                                                }
                                                                                className={cn(
                                                                                    'relative size-16 cursor-pointer overflow-hidden rounded-lg border-2',
                                                                                    variant.imageId ===
                                                                                        photo.id
                                                                                        ? 'border-emerald-500'
                                                                                        : 'border-slate-200 hover:border-slate-400',
                                                                                )}
                                                                            >
                                                                                <input
                                                                                    type="radio"
                                                                                    name={`variant-photo-${variant.id}`}
                                                                                    value={
                                                                                        photo.id
                                                                                    }
                                                                                    checked={
                                                                                        variant.imageId ===
                                                                                        photo.id
                                                                                    }
                                                                                    onChange={() =>
                                                                                        updateVariant(
                                                                                            variant.id,
                                                                                            'imageId',
                                                                                            photo.id,
                                                                                        )
                                                                                    }
                                                                                    aria-label={`Pilih foto ${photo.name}`}
                                                                                    className="peer sr-only"
                                                                                />
                                                                                <img
                                                                                    src={
                                                                                        photo.src
                                                                                    }
                                                                                    alt=""
                                                                                    className="size-full object-cover"
                                                                                />
                                                                                <span className="pointer-events-none absolute inset-0 rounded-md peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500 peer-focus-visible:ring-offset-2" />
                                                                                {variant.imageId ===
                                                                                photo.id ? (
                                                                                    <span className="absolute inset-x-0 bottom-0 bg-emerald-600/90 py-0.5 text-[9px] font-semibold text-white">
                                                                                        Dipilih
                                                                                    </span>
                                                                                ) : null}
                                                                            </label>
                                                                        ),
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <p className="text-xs text-slate-500">
                                                                    Unggah foto
                                                                    produk
                                                                    terlebih
                                                                    dahulu.
                                                                </p>
                                                            )}
                                                        </fieldset>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                    <div className="sm:col-span-2">
                                        <Field
                                            label="Foto Produk"
                                            htmlFor="product-photos"
                                            hint={`${photos.length}/9 foto · JPG, PNG, atau WebP · maks. 10 MB per foto`}
                                        >
                                            <input
                                                ref={photoInputRef}
                                                id="product-photos"
                                                type="file"
                                                multiple
                                                accept="image/jpeg,image/png,image/webp"
                                                className="sr-only"
                                                onChange={(event) => {
                                                    void handlePhotoChange(
                                                        event.target.files,
                                                    );
                                                    event.target.value = '';
                                                }}
                                            />
                                            <div className="space-y-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4">
                                                {photos.length ? (
                                                    <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
                                                        {photos.map(
                                                            (photo, index) => {
                                                                const assignedVariants =
                                                                    variants.filter(
                                                                        (
                                                                            variant,
                                                                        ) =>
                                                                            variant.imageId ===
                                                                            photo.id,
                                                                    ).length;
                                                                return (
                                                                    <li
                                                                        key={
                                                                            photo.id
                                                                        }
                                                                        className="min-w-0"
                                                                    >
                                                                        <div className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-white">
                                                                            <img
                                                                                src={
                                                                                    photo.src
                                                                                }
                                                                                alt={`Foto produk ${index + 1}`}
                                                                                className="size-full object-cover"
                                                                            />
                                                                            <span className="absolute bottom-1 left-1 rounded bg-black/65 px-1.5 py-0.5 text-[10px] font-medium text-white">
                                                                                {index +
                                                                                    1}
                                                                            </span>
                                                                            <button
                                                                                type="button"
                                                                                aria-label={`Hapus foto ${index + 1}`}
                                                                                onClick={() => {
                                                                                    setPhotos(
                                                                                        (
                                                                                            current,
                                                                                        ) =>
                                                                                            current.filter(
                                                                                                (
                                                                                                    item,
                                                                                                ) =>
                                                                                                    item.id !==
                                                                                                    photo.id,
                                                                                            ),
                                                                                    );
                                                                                    setVariants(
                                                                                        (
                                                                                            current,
                                                                                        ) =>
                                                                                            current.map(
                                                                                                (
                                                                                                    variant,
                                                                                                ) =>
                                                                                                    variant.imageId ===
                                                                                                    photo.id
                                                                                                        ? {
                                                                                                              ...variant,
                                                                                                              imageId:
                                                                                                                  '',
                                                                                                          }
                                                                                                        : variant,
                                                                                            ),
                                                                                    );
                                                                                }}
                                                                                className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm hover:bg-red-50 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none"
                                                                            >
                                                                                <Trash2
                                                                                    className="size-3.5"
                                                                                    aria-hidden="true"
                                                                                />
                                                                            </button>
                                                                        </div>
                                                                        <p className="mt-1 truncate text-[10px] text-slate-500">
                                                                            Dipakai{' '}
                                                                            {
                                                                                assignedVariants
                                                                            }{' '}
                                                                            varian
                                                                        </p>
                                                                    </li>
                                                                );
                                                            },
                                                        )}
                                                    </ul>
                                                ) : (
                                                    <div className="flex items-center gap-3 text-slate-500">
                                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white">
                                                            <ImageIcon
                                                                className="size-5"
                                                                aria-hidden="true"
                                                            />
                                                        </span>
                                                        <p className="text-sm">
                                                            Belum ada foto
                                                            produk.
                                                        </p>
                                                    </div>
                                                )}
                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    <p className="text-xs leading-5 text-slate-500">
                                                        Setiap varian
                                                        menggunakan satu foto
                                                        dari galeri.
                                                    </p>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        disabled={
                                                            photos.length >=
                                                                9 ||
                                                            processingPhotos
                                                        }
                                                        className="h-9 gap-2 border-slate-200 bg-white"
                                                        onClick={() =>
                                                            photoInputRef.current?.click()
                                                        }
                                                    >
                                                        <ImagePlus aria-hidden="true" />
                                                        {processingPhotos
                                                            ? 'Memproses foto...'
                                                            : photos.length
                                                              ? 'Tambah foto'
                                                              : 'Pilih foto'}
                                                    </Button>
                                                </div>
                                                {photos.length >= 9 ? (
                                                    <p className="text-xs text-amber-700">
                                                        Batas 9 foto sudah
                                                        tercapai.
                                                    </p>
                                                ) : null}
                                            </div>
                                        </Field>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-xl border-slate-200 bg-white shadow-sm">
                                <CardHeader className="border-b border-slate-100 px-5 py-4 sm:px-6">
                                    <CardTitle className="text-base font-semibold">
                                        Deskripsi &amp; Catatan
                                    </CardTitle>
                                    <CardDescription>
                                        Informasi tambahan untuk pegawai yang
                                        mengelola produk.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-4 p-5 sm:p-6">
                                    <Field
                                        label="Deskripsi Produk"
                                        htmlFor="product-description"
                                    >
                                        <textarea
                                            id="product-description"
                                            value={values.description}
                                            onChange={(event) =>
                                                updateValue(
                                                    'description',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Jelaskan kegunaan atau detail produk..."
                                            rows={4}
                                            className="min-h-24 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-500/20 focus-visible:outline-none"
                                        />
                                    </Field>
                                    <Field
                                        label="Catatan Produk"
                                        htmlFor="product-notes"
                                    >
                                        <textarea
                                            id="product-notes"
                                            value={values.notes}
                                            onChange={(event) =>
                                                updateValue(
                                                    'notes',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Catatan internal, misalnya penyimpanan atau supplier..."
                                            rows={3}
                                            className="min-h-20 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-500/20 focus-visible:outline-none"
                                        />
                                    </Field>
                                </CardContent>
                            </Card>

                            {error ? (
                                <p
                                    role="alert"
                                    className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
                                >
                                    <TriangleAlert
                                        className="mt-0.5 size-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                    {error}
                                </p>
                            ) : null}

                            <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
                                <Button
                                    type="button"
                                    nativeButton={false}
                                    variant="outline"
                                    render={<Link href={INVENTORY_PATH} />}
                                    className="h-10 border-slate-200 bg-white px-4"
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    className="h-10 gap-2 bg-[#10B981] px-4 font-semibold text-white hover:bg-emerald-600"
                                >
                                    <Save aria-hidden="true" />
                                    {isEdit
                                        ? 'Simpan Perubahan Produk'
                                        : 'Simpan Produk Baru'}
                                </Button>
                            </div>
                            <p className="text-center text-xs text-slate-500">
                                Mode demo: perubahan disimpan pada penyimpanan
                                lokal browser, belum dikirim ke katalog
                                pelanggan.
                            </p>
                        </form>
                    )}
                </div>
            </main>
        </EmployeeAppShell>
    );
}

function Field({
    label,
    htmlFor,
    required = false,
    hint,
    children,
}: {
    label: string;
    htmlFor: string;
    required?: boolean;
    hint?: string;
    children: ReactNode;
}) {
    return (
        <div className="min-w-0">
            <label
                htmlFor={htmlFor}
                className="mb-1.5 block text-sm font-medium text-slate-700"
            >
                {label}
                {required ? <span className="ml-1 text-red-600">*</span> : null}
                {hint ? (
                    <span className="ml-1.5 text-xs font-normal text-slate-400">
                        {hint}
                    </span>
                ) : null}
            </label>
            {children}
        </div>
    );
}
