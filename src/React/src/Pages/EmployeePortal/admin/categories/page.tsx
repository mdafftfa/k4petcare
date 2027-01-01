import {
    Check,
    Pencil,
    Plus,
    Tags,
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
import { Input } from '@/admin-ui/input';
import { cn } from '@/lib/utils';

import { EmployeeAppShell } from '../../components/EmployeeAppShell';
import {
    DEFAULT_INVENTORY_CATEGORIES,
    readInventoryCategories,
    saveInventoryCategories,
    type InventoryCategoryRecord,
} from '../inventory/inventory-categories';
import {
    INITIAL_PRODUCTS,
    readInventoryProducts,
    type InventoryProduct,
} from '../inventory/inventory-data';

export default function ProductCategoriesPage() {
    const [categories, setCategories] = useState<InventoryCategoryRecord[]>(
        DEFAULT_INVENTORY_CATEGORIES,
    );
    const [products, setProducts] =
        useState<InventoryProduct[]>(INITIAL_PRODUCTS);
    const [error, setError] = useState<string | null>(null);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');
    const [editingDescription, setEditingDescription] = useState('');

    useEffect(() => {
        try {
            setCategories(readInventoryCategories());
        } catch (readError) {
            setError(
                readError instanceof Error
                    ? `Kategori tidak dapat dimuat: ${readError.message}`
                    : 'Kategori tidak dapat dimuat dari penyimpanan lokal.',
            );
        }

        try {
            setProducts(readInventoryProducts());
        } catch (readError) {
            setError(
                readError instanceof Error
                    ? `Data produk tidak dapat dimuat: ${readError.message}`
                    : 'Data produk tidak dapat dimuat dari penyimpanan lokal.',
            );
        }
    }, []);

    const persistCategories = (nextCategories: InventoryCategoryRecord[]) => {
        try {
            saveInventoryCategories(nextCategories);
            setCategories(nextCategories);
            setError(null);
            return true;
        } catch (saveError) {
            setError(
                saveError instanceof Error
                    ? `Kategori belum tersimpan: ${saveError.message}`
                    : 'Kategori belum dapat disimpan di browser ini.',
            );
            return false;
        }
    };

    const handleAddCategory = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const newName = name.trim();
        if (!newName) {
            setError('Nama kategori wajib diisi.');
            return;
        }
        if (
            categories.some(
                (category) =>
                    category.name.toLocaleLowerCase('id-ID') ===
                    newName.toLocaleLowerCase('id-ID'),
            )
        ) {
            setError('Nama kategori tersebut sudah digunakan.');
            return;
        }

        const nextCategories = [
            ...categories,
            {
                id: `category-${crypto.randomUUID()}`,
                name: newName,
                description: description.trim(),
            },
        ];
        if (persistCategories(nextCategories)) {
            setName('');
            setDescription('');
        }
    };

    const saveCategoryEdit = (categoryId: string) => {
        const updatedName = editingName.trim();
        if (!updatedName) {
            setError('Nama kategori wajib diisi.');
            return;
        }
        if (
            categories.some(
                (category) =>
                    category.id !== categoryId &&
                    category.name.toLocaleLowerCase('id-ID') ===
                        updatedName.toLocaleLowerCase('id-ID'),
            )
        ) {
            setError('Nama kategori tersebut sudah digunakan.');
            return;
        }

        const nextCategories = categories.map((category) =>
            category.id === categoryId
                ? {
                      ...category,
                      name: updatedName,
                      description: editingDescription.trim(),
                  }
                : category,
        );
        if (persistCategories(nextCategories)) setEditingId(null);
    };

    const deleteCategory = (category: InventoryCategoryRecord) => {
        const productCount = products.filter(
            (product) => product.category === category.id,
        ).length;
        if (productCount > 0) {
            setError(
                `Kategori "${category.name}" masih dipakai ${productCount} produk. Pindahkan produk tersebut sebelum menghapus kategori.`,
            );
            return;
        }
        if (categories.length <= 1) {
            setError('Inventaris harus memiliki setidaknya satu kategori.');
            return;
        }

        persistCategories(categories.filter((item) => item.id !== category.id));
    };

    return (
        <EmployeeAppShell>
            <main className="min-h-full bg-slate-50">
                <div className="w-full space-y-6">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                                Kategori produk
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                                Kelola pengelompokan produk yang digunakan pada
                                inventaris dan formulir produk.
                            </p>
                        </div>
                    </header>

                    <Card className="gap-0 rounded-xl border border-slate-200/80 bg-white shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                                <Plus
                                    className="size-4 text-emerald-600"
                                    aria-hidden="true"
                                />
                                Tambah kategori
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Buat kategori baru untuk mengelompokkan produk
                                inventaris.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 sm:p-5">
                            <form
                                onSubmit={handleAddCategory}
                                className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] sm:items-end"
                            >
                                <div>
                                    <label
                                        htmlFor="category-name"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Nama Kategori Baru
                                    </label>
                                    <Input
                                        id="category-name"
                                        value={name}
                                        onChange={(event) =>
                                            setName(event.target.value)
                                        }
                                        placeholder="Contoh: Vitamin"
                                        maxLength={40}
                                        required
                                        className="h-10 border-slate-200"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="category-description"
                                        className="mb-1.5 block text-sm font-medium text-slate-700"
                                    >
                                        Deskripsi singkat
                                    </label>
                                    <Input
                                        id="category-description"
                                        value={description}
                                        onChange={(event) =>
                                            setDescription(event.target.value)
                                        }
                                        placeholder="Keterangan kategori (opsional)"
                                        maxLength={120}
                                        className="h-10 border-slate-200"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    className="h-10 gap-2 bg-[#10B981] px-4 font-semibold text-white hover:bg-emerald-600"
                                >
                                    <Plus aria-hidden="true" />
                                    Tambah Kategori Baru
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {error ? (
                        <div
                            role="alert"
                            className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
                        >
                            <TriangleAlert
                                className="mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                            />
                            {error}
                        </div>
                    ) : null}

                    <Card className="gap-0 rounded-xl border border-slate-200/80 bg-white shadow-sm">
                        <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-slate-100">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                                    <Tags
                                        className="size-4 text-emerald-600"
                                        aria-hidden="true"
                                    />
                                    Daftar kategori
                                </CardTitle>
                                <CardDescription className="mt-1 text-xs">
                                    Jumlah produk dihitung dari inventaris pada
                                    browser ini.
                                </CardDescription>
                            </div>
                            <Badge
                                variant="outline"
                                className="shrink-0 border-slate-200 bg-slate-50 text-slate-600"
                            >
                                {categories.length} kategori
                            </Badge>
                        </CardHeader>

                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[560px] text-left">
                                    <caption className="sr-only">
                                        Kategori produk beserta deskripsi dan
                                        jumlah produk.
                                    </caption>
                                    <thead>
                                        <tr className="border-b border-slate-100 bg-slate-50/80">
                                            <th
                                                scope="col"
                                                className="px-5 py-3 text-xs font-semibold text-slate-600"
                                            >
                                                Kategori
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3 text-xs font-semibold text-slate-600"
                                            >
                                                Deskripsi
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3 text-right text-xs font-semibold text-slate-600"
                                            >
                                                Jumlah produk
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3 text-right text-xs font-semibold text-slate-600"
                                            >
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {categories.map((category, index) => {
                                            const count = products.filter(
                                                (product) =>
                                                    product.category ===
                                                    category.id,
                                            ).length;
                                            const isEditing =
                                                editingId === category.id;

                                            return (
                                                <tr
                                                    key={category.id}
                                                    className="transition-colors hover:bg-slate-50/70"
                                                >
                                                    <th
                                                        scope="row"
                                                        className="px-5 py-4 text-left text-sm font-medium text-slate-900"
                                                    >
                                                        {isEditing ? (
                                                            <Input
                                                                aria-label={`Nama kategori ${category.name}`}
                                                                value={
                                                                    editingName
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    setEditingName(
                                                                        event
                                                                            .target
                                                                            .value,
                                                                    )
                                                                }
                                                                maxLength={40}
                                                                className="h-9 min-w-40 border-slate-200"
                                                            />
                                                        ) : (
                                                            <span className="flex items-center gap-2.5">
                                                                <span
                                                                    aria-hidden="true"
                                                                    className={cn(
                                                                        'size-2 rounded-full',
                                                                        index %
                                                                            4 ===
                                                                            0
                                                                            ? 'bg-emerald-500'
                                                                            : index %
                                                                                    4 ===
                                                                                1
                                                                              ? 'bg-sky-500'
                                                                              : index %
                                                                                      4 ===
                                                                                  2
                                                                                ? 'bg-violet-500'
                                                                                : 'bg-amber-500',
                                                                    )}
                                                                />
                                                                {category.name}
                                                            </span>
                                                        )}
                                                    </th>
                                                    <td className="px-5 py-4 text-sm text-slate-600">
                                                        {isEditing ? (
                                                            <Input
                                                                aria-label={`Deskripsi kategori ${category.name}`}
                                                                value={
                                                                    editingDescription
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    setEditingDescription(
                                                                        event
                                                                            .target
                                                                            .value,
                                                                    )
                                                                }
                                                                placeholder="Deskripsi singkat"
                                                                maxLength={120}
                                                                className="h-9 min-w-48 border-slate-200"
                                                            />
                                                        ) : (
                                                            category.description ||
                                                            '—'
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-4 text-right">
                                                        <span className="inline-flex min-w-10 justify-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums">
                                                            {count}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-4 text-right">
                                                        <div className="flex justify-end gap-1">
                                                            {isEditing ? (
                                                                <>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon-sm"
                                                                        aria-label="Simpan perubahan kategori"
                                                                        onClick={() =>
                                                                            saveCategoryEdit(
                                                                                category.id,
                                                                            )
                                                                        }
                                                                        className="text-emerald-700 hover:bg-emerald-50"
                                                                    >
                                                                        <Check aria-hidden="true" />
                                                                    </Button>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon-sm"
                                                                        aria-label="Batalkan edit kategori"
                                                                        onClick={() =>
                                                                            setEditingId(
                                                                                null,
                                                                            )
                                                                        }
                                                                    >
                                                                        <X aria-hidden="true" />
                                                                    </Button>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon-sm"
                                                                        aria-label={`Edit kategori ${category.name}`}
                                                                        onClick={() => {
                                                                            setEditingId(
                                                                                category.id,
                                                                            );
                                                                            setEditingName(
                                                                                category.name,
                                                                            );
                                                                            setEditingDescription(
                                                                                category.description,
                                                                            );
                                                                            setError(
                                                                                null,
                                                                            );
                                                                        }}
                                                                    >
                                                                        <Pencil aria-hidden="true" />
                                                                    </Button>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon-sm"
                                                                        aria-label={`Hapus kategori ${category.name}`}
                                                                        onClick={() =>
                                                                            deleteCategory(
                                                                                category,
                                                                            )
                                                                        }
                                                                        className="text-slate-500 hover:bg-red-50 hover:text-red-700"
                                                                    >
                                                                        <Trash2 aria-hidden="true" />
                                                                    </Button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {categories.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={4}
                                                    className="px-5 py-12 text-center text-sm text-slate-500"
                                                >
                                                    Belum ada kategori.
                                                    Tambahkan kategori pertama
                                                    untuk mengelompokkan produk.
                                                </td>
                                            </tr>
                                        ) : null}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                                <p>
                                    Kategori yang digunakan produk tidak dapat
                                    dihapus sebelum produknya dipindahkan.
                                </p>
                                <p>Data tersimpan di browser ini.</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </EmployeeAppShell>
    );
}
