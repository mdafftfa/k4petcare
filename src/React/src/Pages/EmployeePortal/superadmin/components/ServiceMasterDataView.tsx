import { Check, Pencil, Plus, Trash2, TriangleAlert } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

import { Button } from '@/admin-ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/admin-ui/card';
import { Input } from '@/admin-ui/input';
import { EmployeeAppShell } from '@/Pages/EmployeePortal/components/EmployeeAppShell';

export type MasterDataService = 'grooming' | 'medical' | 'hotel';

type ServiceEntry = {
    id: string;
    name: string;
    description: string;
    price: number;
    detail: number;
};

const SERVICE_CONFIG: Record<
    MasterDataService,
    {
        title: string;
        description: string;
        nameLabel: string;
        namePlaceholder: string;
        detailLabel: string;
        detailColumn: string;
        detailUnit: string;
        storageKey: string;
    }
> = {
    grooming: {
        title: 'Master Data Pet Grooming',
        description:
            'Atur jenis perawatan, durasi, dan tarif layanan grooming.',
        nameLabel: 'Nama layanan',
        namePlaceholder: 'Contoh: Mandi dan pengeringan',
        detailLabel: 'Durasi (menit)',
        detailColumn: 'Durasi',
        detailUnit: 'menit',
        storageKey: 'k4petcare.master-data.grooming.v1',
    },
    medical: {
        title: 'Master Data Pet Medical',
        description: 'Atur jenis tindakan medis, durasi, dan tarif layanan.',
        nameLabel: 'Nama tindakan',
        namePlaceholder: 'Contoh: Pemeriksaan umum',
        detailLabel: 'Durasi (menit)',
        detailColumn: 'Durasi',
        detailUnit: 'menit',
        storageKey: 'k4petcare.master-data.medical.v1',
    },
    hotel: {
        title: 'Master Data Pet Hotel',
        description:
            'Atur tipe kamar, kapasitas, dan tarif penitipan per malam.',
        nameLabel: 'Tipe kamar',
        namePlaceholder: 'Contoh: Kamar standar',
        detailLabel: 'Kapasitas (hewan)',
        detailColumn: 'Kapasitas',
        detailUnit: 'hewan',
        storageKey: 'k4petcare.master-data.hotel.v1',
    },
};

function isServiceEntry(value: unknown): value is ServiceEntry {
    if (!value || typeof value !== 'object') return false;
    const entry = value as Record<string, unknown>;

    return (
        typeof entry.id === 'string' &&
        typeof entry.name === 'string' &&
        typeof entry.description === 'string' &&
        typeof entry.price === 'number' &&
        Number.isSafeInteger(entry.price) &&
        entry.price >= 0 &&
        typeof entry.detail === 'number' &&
        Number.isSafeInteger(entry.detail) &&
        entry.detail >= 1
    );
}

function formatPrice(value: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

export function ServiceMasterDataView({
    service,
}: {
    service: MasterDataService;
}) {
    const config = SERVICE_CONFIG[service];
    const [entries, setEntries] = useState<ServiceEntry[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [detail, setDetail] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        try {
            const saved = window.localStorage.getItem(config.storageKey);
            if (saved) {
                const parsed: unknown = JSON.parse(saved);
                if (!Array.isArray(parsed) || !parsed.every(isServiceEntry)) {
                    throw new Error('Format data master tidak valid.');
                }
                setEntries(parsed);
            }
        } catch (loadError) {
            setError(
                loadError instanceof Error
                    ? `Data tidak dapat dimuat: ${loadError.message}`
                    : 'Data tidak dapat dimuat dari penyimpanan lokal.',
            );
        } finally {
            setLoaded(true);
        }
    }, [config.storageKey]);

    const persistEntries = (nextEntries: ServiceEntry[]) => {
        try {
            window.localStorage.setItem(
                config.storageKey,
                JSON.stringify(nextEntries),
            );
            setEntries(nextEntries);
            setError(null);
            return true;
        } catch (saveError) {
            setError(
                saveError instanceof Error
                    ? `Perubahan belum tersimpan: ${saveError.message}`
                    : 'Perubahan belum dapat disimpan di browser ini.',
            );
            return false;
        }
    };

    const resetForm = () => {
        setName('');
        setDescription('');
        setPrice('');
        setDetail('');
        setEditingId(null);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmedName = name.trim();
        const parsedPrice = Number(price);
        const parsedDetail = Number(detail);

        if (!trimmedName) {
            setError(`${config.nameLabel} wajib diisi.`);
            return;
        }
        if (
            !Number.isSafeInteger(parsedPrice) ||
            parsedPrice < 0 ||
            !Number.isSafeInteger(parsedDetail) ||
            parsedDetail < 1
        ) {
            setError(
                'Tarif harus berupa angka nol atau lebih, dan nilai detail minimal 1.',
            );
            return;
        }
        if (
            entries.some(
                (entry) =>
                    entry.id !== editingId &&
                    entry.name.toLocaleLowerCase('id-ID') ===
                        trimmedName.toLocaleLowerCase('id-ID'),
            )
        ) {
            setError(`${config.nameLabel} tersebut sudah digunakan.`);
            return;
        }

        const nextEntry: ServiceEntry = {
            id: editingId ?? `service-${crypto.randomUUID()}`,
            name: trimmedName,
            description: description.trim(),
            price: parsedPrice,
            detail: parsedDetail,
        };
        const nextEntries = editingId
            ? entries.map((entry) =>
                  entry.id === editingId ? nextEntry : entry,
              )
            : [...entries, nextEntry];

        if (persistEntries(nextEntries)) resetForm();
    };

    const startEdit = (entry: ServiceEntry) => {
        setEditingId(entry.id);
        setName(entry.name);
        setDescription(entry.description);
        setPrice(String(entry.price));
        setDetail(String(entry.detail));
        setError(null);
    };

    const deleteEntry = (entry: ServiceEntry) => {
        if (editingId === entry.id) resetForm();
        persistEntries(entries.filter((item) => item.id !== entry.id));
    };

    return (
        <EmployeeAppShell>
            <section
                className="min-h-full"
                aria-labelledby="service-master-data-title"
            >
                <div className="w-full space-y-6">
                    <header>
                        <h1
                            id="service-master-data-title"
                            className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                        >
                            {config.title}
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                            {config.description}
                        </p>
                    </header>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Plus
                                    className="size-4 text-primary"
                                    aria-hidden="true"
                                />
                                {editingId ? 'Ubah data' : 'Tambah data'}
                            </CardTitle>
                            <CardDescription>
                                Data disimpan di browser ini dan belum
                                tersinkron ke server.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handleSubmit}
                                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                            >
                                <div>
                                    <label
                                        htmlFor="service-name"
                                        className="mb-1.5 block text-sm font-medium"
                                    >
                                        {config.nameLabel}
                                    </label>
                                    <Input
                                        id="service-name"
                                        value={name}
                                        onChange={(event) =>
                                            setName(event.target.value)
                                        }
                                        placeholder={config.namePlaceholder}
                                        maxLength={60}
                                        required
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="service-description"
                                        className="mb-1.5 block text-sm font-medium"
                                    >
                                        Deskripsi
                                    </label>
                                    <Input
                                        id="service-description"
                                        value={description}
                                        onChange={(event) =>
                                            setDescription(event.target.value)
                                        }
                                        placeholder="Keterangan singkat (opsional)"
                                        maxLength={120}
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="service-detail"
                                        className="mb-1.5 block text-sm font-medium"
                                    >
                                        {config.detailLabel}
                                    </label>
                                    <Input
                                        id="service-detail"
                                        type="number"
                                        min={1}
                                        step={1}
                                        value={detail}
                                        onChange={(event) =>
                                            setDetail(event.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="service-price"
                                        className="mb-1.5 block text-sm font-medium"
                                    >
                                        {service === 'hotel'
                                            ? 'Tarif per malam (Rp)'
                                            : 'Tarif (Rp)'}
                                    </label>
                                    <Input
                                        id="service-price"
                                        type="number"
                                        min={0}
                                        step={1}
                                        value={price}
                                        onChange={(event) =>
                                            setPrice(event.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div className="flex gap-2 sm:col-span-2 xl:col-span-4">
                                    <Button
                                        type="submit"
                                        disabled={!loaded}
                                        className="gap-2"
                                    >
                                        {editingId ? (
                                            <Check aria-hidden="true" />
                                        ) : (
                                            <Plus aria-hidden="true" />
                                        )}
                                        {editingId
                                            ? 'Simpan perubahan'
                                            : 'Tambah data'}
                                    </Button>
                                    {editingId ? (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={resetForm}
                                        >
                                            Batal
                                        </Button>
                                    ) : null}
                                </div>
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

                    <Card>
                        <CardHeader className="border-b border-border">
                            <CardTitle>Daftar data</CardTitle>
                            <CardDescription>
                                {loaded
                                    ? `${entries.length} data tersimpan`
                                    : 'Memuat data...'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[680px] text-left text-sm">
                                    <caption className="sr-only">
                                        Daftar{' '}
                                        {config.title.toLocaleLowerCase(
                                            'id-ID',
                                        )}
                                        .
                                    </caption>
                                    <thead>
                                        <tr className="border-b border-border bg-muted/60">
                                            <th
                                                scope="col"
                                                className="px-5 py-3 font-semibold"
                                            >
                                                {config.nameLabel}
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3 font-semibold"
                                            >
                                                Deskripsi
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3 font-semibold"
                                            >
                                                {config.detailColumn}
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3 text-right font-semibold"
                                            >
                                                Tarif
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-5 py-3 text-right font-semibold"
                                            >
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {entries.map((entry) => (
                                            <tr
                                                key={entry.id}
                                                className="hover:bg-muted/40"
                                            >
                                                <th
                                                    scope="row"
                                                    className="px-5 py-4 font-medium"
                                                >
                                                    {entry.name}
                                                </th>
                                                <td className="px-5 py-4 text-muted-foreground">
                                                    {entry.description || '—'}
                                                </td>
                                                <td className="px-5 py-4">
                                                    {entry.detail}{' '}
                                                    {config.detailUnit}
                                                </td>
                                                <td className="px-5 py-4 text-right tabular-nums">
                                                    {formatPrice(entry.price)}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-sm"
                                                            aria-label={`Ubah ${entry.name}`}
                                                            onClick={() =>
                                                                startEdit(entry)
                                                            }
                                                        >
                                                            <Pencil aria-hidden="true" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-sm"
                                                            aria-label={`Hapus ${entry.name}`}
                                                            onClick={() =>
                                                                deleteEntry(
                                                                    entry,
                                                                )
                                                            }
                                                            className="text-destructive"
                                                        >
                                                            <Trash2 aria-hidden="true" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {loaded && entries.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={5}
                                                    className="px-5 py-12 text-center text-muted-foreground"
                                                >
                                                    Belum ada data. Tambahkan
                                                    data pertama melalui
                                                    formulir di atas.
                                                </td>
                                            </tr>
                                        ) : null}
                                    </tbody>
                                </table>
                            </div>
                            <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
                                {service === 'hotel'
                                    ? 'Kapasitas dihitung dalam jumlah hewan per kamar; tarif dihitung per malam.'
                                    : `Durasi dihitung dalam menit; tarif ditampilkan dalam rupiah.`}
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </section>
        </EmployeeAppShell>
    );
}
