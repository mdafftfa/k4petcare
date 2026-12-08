import {
    AlertCircle,
    Camera,
    CheckCircle2,
    Clock3,
    CloudUpload,
    ImagePlus,
    LoaderCircle,
    PawPrint,
    RefreshCw,
    Upload,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';

import { EmployeeAppShell } from '@/Pages/EmployeePortal/components/EmployeeAppShell';
import { cn } from '@/lib/utils';

type PhotoStage = 'before' | 'after';

type GroomingSession = {
    id: string;
    petName: string;
    species: string;
    breed: string;
    ownerName: string;
    packageName: string;
    status: 'in_progress' | 'completed';
};

type GroomingPhoto = {
    url: string;
    file?: File;
    publicUrl?: string;
    published: boolean;
};

type UploadTicket = {
    uploadUrl: string;
    publicUrl: string;
};

const SESSIONS: GroomingSession[] = [
    {
        id: 'GRM-3105',
        petName: 'Gery',
        species: 'Kucing',
        breed: 'British Shorthair',
        ownerName: 'Rudi Hadi',
        packageName: 'Medicated Bath',
        status: 'in_progress',
    },
    {
        id: 'GRM-3106',
        petName: 'Luna',
        species: 'Kucing',
        breed: 'Domestic Shorthair',
        ownerName: 'Andi Wijaya',
        packageName: 'Kitten Grooming Package',
        status: 'in_progress',
    },
    {
        id: 'GRM-3107',
        petName: 'Coco',
        species: 'Anjing',
        breed: 'Toy Poodle',
        ownerName: 'Maya Anggraini',
        packageName: 'Full Grooming + Styling',
        status: 'completed',
    },
    {
        id: 'GRM-3108',
        petName: 'Snowy',
        species: 'Kucing',
        breed: 'Ragdoll',
        ownerName: 'Hendra Kusuma',
        packageName: 'Bath & De-shedding',
        status: 'completed',
    },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const API_BASE_URL = import.meta.env.VITE_K4_API_URL?.replace(/\/+$/, '') ?? '';

const STAGE_DETAILS: Record<
    PhotoStage,
    { title: string; description: string }
> = {
    before: {
        title: 'Before Grooming',
        description: 'Kondisi hewan sebelum mulai grooming.',
    },
    after: {
        title: 'After Grooming',
        description: 'Hasil akhir setelah grooming selesai.',
    },
};

function getErrorMessage(error: unknown) {
    return error instanceof Error
        ? error.message
        : 'Terjadi kesalahan saat mengunggah foto. Silakan coba lagi.';
}

async function getResponseError(response: Response) {
    const body = await response.json().catch(() => null);
    if (
        body &&
        typeof body === 'object' &&
        'message' in body &&
        typeof body.message === 'string'
    ) {
        return body.message;
    }
    return `Permintaan gagal (HTTP ${response.status}).`;
}

async function requestUploadTicket(file: File): Promise<UploadTicket> {
    const response = await fetch('/api/uploads/r2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fileName: file.name,
            contentType: file.type,
            folder: 'grooming',
        }),
    });

    if (!response.ok) {
        throw new Error(await getResponseError(response));
    }

    const ticket: unknown = await response.json();
    if (
        !ticket ||
        typeof ticket !== 'object' ||
        !('uploadUrl' in ticket) ||
        typeof ticket.uploadUrl !== 'string' ||
        !('publicUrl' in ticket) ||
        typeof ticket.publicUrl !== 'string'
    ) {
        throw new Error('Respons presigned URL dari server tidak valid.');
    }

    let uploadUrl: URL;
    let publicUrl: URL;
    try {
        uploadUrl = new URL(ticket.uploadUrl);
        publicUrl = new URL(ticket.publicUrl);
    } catch {
        throw new Error('URL unggah atau foto publik dari server tidak valid.');
    }
    if (
        (uploadUrl.protocol !== 'https:' && uploadUrl.protocol !== 'http:') ||
        (publicUrl.protocol !== 'https:' && publicUrl.protocol !== 'http:')
    ) {
        throw new Error('URL unggah atau foto publik dari server tidak valid.');
    }

    return { uploadUrl: uploadUrl.toString(), publicUrl: publicUrl.toString() };
}

function putFileToStorage(
    uploadUrl: string,
    file: File,
    onProgress: (progress: number) => void,
) {
    return new Promise<void>((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open('PUT', uploadUrl);
        request.setRequestHeader('Content-Type', file.type);
        request.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable) {
                onProgress(Math.round((event.loaded / event.total) * 100));
            }
        });
        request.addEventListener('load', () => {
            if (request.status >= 200 && request.status < 300) {
                resolve();
            } else {
                reject(
                    new Error(
                        `Gagal mengunggah ke penyimpanan (HTTP ${request.status}).`,
                    ),
                );
            }
        });
        request.addEventListener('error', () => {
            reject(
                new Error(
                    'Koneksi ke Cloudflare R2 gagal. Periksa jaringan dan CORS bucket.',
                ),
            );
        });
        request.addEventListener('abort', () => {
            reject(new Error('Unggahan foto dibatalkan.'));
        });
        request.send(file);
    });
}

async function publishPhotoToTimeline({
    session,
    stage,
    photoUrl,
}: {
    session: GroomingSession;
    stage: PhotoStage;
    photoUrl: string;
}) {
    const response = await fetch(
        `${API_BASE_URL}/api/grooming/sessions/${encodeURIComponent(session.id)}/photos`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                sessionId: session.id,
                petName: session.petName,
                stage,
                photoUrl,
            }),
        },
    );

    if (!response.ok) {
        throw new Error(
            `Foto sudah tersimpan di R2, tetapi gagal diterbitkan ke timeline pelanggan. ${await getResponseError(response)}`,
        );
    }
}

export default function PetPhotoUploader() {
    const [selectedSessionId, setSelectedSessionId] = useState(SESSIONS[0].id);
    const [photos, setPhotos] = useState<
        Record<PhotoStage, GroomingPhoto | null>
    >({
        before: null,
        after: null,
    });
    const [uploadingStage, setUploadingStage] = useState<PhotoStage | null>(
        null,
    );
    const [progress, setProgress] = useState(0);
    const [errors, setErrors] = useState<Record<PhotoStage, string | null>>({
        before: null,
        after: null,
    });
    const [notice, setNotice] = useState<string | null>(null);
    const inputRefs = useRef<
        Record<
            PhotoStage,
            { camera: HTMLInputElement | null; file: HTMLInputElement | null }
        >
    >({
        before: { camera: null, file: null },
        after: { camera: null, file: null },
    });
    const previewUrls = useRef(new Set<string>());

    const selectedSession =
        SESSIONS.find((session) => session.id === selectedSessionId) ??
        SESSIONS[0];
    const publishedCount =
        Number(Boolean(photos.before?.published)) +
        Number(Boolean(photos.after?.published));

    useEffect(() => {
        return () => {
            previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
            previewUrls.current.clear();
        };
    }, []);

    const revokePreview = (url: string) => {
        if (!url.startsWith('blob:')) return;
        URL.revokeObjectURL(url);
        previewUrls.current.delete(url);
    };

    const setStagePhoto = (stage: PhotoStage, photo: GroomingPhoto | null) => {
        setPhotos((current) => ({ ...current, [stage]: photo }));
    };

    const savePhoto = async (stage: PhotoStage, photo: GroomingPhoto) => {
        setUploadingStage(stage);
        setProgress(photo.publicUrl ? 100 : 0);
        setErrors((current) => ({ ...current, [stage]: null }));
        setNotice(null);

        try {
            let publicUrl = photo.publicUrl;
            if (!publicUrl) {
                if (!photo.file) {
                    throw new Error(
                        'File foto tidak tersedia. Pilih ulang foto untuk mencoba lagi.',
                    );
                }
                const ticket = await requestUploadTicket(photo.file);
                await putFileToStorage(
                    ticket.uploadUrl,
                    photo.file,
                    setProgress,
                );
                publicUrl = ticket.publicUrl;
                photo = { ...photo, publicUrl };
                setStagePhoto(stage, photo);
            }

            await publishPhotoToTimeline({
                session: selectedSession,
                stage,
                photoUrl: publicUrl,
            });

            setStagePhoto(stage, {
                url: publicUrl,
                publicUrl,
                published: true,
            });
            revokePreview(photo.url);
            setNotice(
                `Foto ${STAGE_DETAILS[stage].title.toLowerCase()} ${selectedSession.petName} berhasil diterbitkan ke timeline pelanggan.`,
            );
        } catch (error) {
            setErrors((current) => ({
                ...current,
                [stage]: getErrorMessage(error),
            }));
        } finally {
            setUploadingStage(null);
        }
    };

    const handleFile = async (stage: PhotoStage, file?: File) => {
        if (!file) return;
        setErrors((current) => ({ ...current, [stage]: null }));
        setNotice(null);

        if (!ACCEPTED_TYPES.includes(file.type)) {
            setErrors((current) => ({
                ...current,
                [stage]: 'Format foto harus JPG, PNG, atau WebP.',
            }));
            return;
        }
        if (file.size > MAX_FILE_SIZE) {
            setErrors((current) => ({
                ...current,
                [stage]: 'Ukuran foto maksimal 10 MB.',
            }));
            return;
        }

        revokePreview(photos[stage]?.url ?? '');
        const previewUrl = URL.createObjectURL(file);
        previewUrls.current.add(previewUrl);
        const photo = { url: previewUrl, file, published: false };
        setStagePhoto(stage, photo);
        await savePhoto(stage, photo);
    };

    const handleFileInput =
        (stage: PhotoStage) => (event: ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            void handleFile(stage, file);
        };

    const clearPhoto = (stage: PhotoStage) => {
        const photo = photos[stage];
        if (photo) revokePreview(photo.url);
        setStagePhoto(stage, null);
        setErrors((current) => ({ ...current, [stage]: null }));
        setNotice(null);
    };

    const renderPhotoCard = (stage: PhotoStage) => {
        const detail = STAGE_DETAILS[stage];
        const photo = photos[stage];
        const isUploading = uploadingStage === stage;
        const colorClass =
            stage === 'before'
                ? 'border-amber-200 bg-amber-50 text-amber-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700';

        return (
            <section
                key={stage}
                aria-labelledby={`${stage}-photo-title`}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
                <div className="flex items-start gap-3 border-b border-slate-100 p-4 sm:p-5">
                    <span
                        className={cn(
                            'flex size-10 shrink-0 items-center justify-center rounded-xl border',
                            colorClass,
                        )}
                    >
                        <ImagePlus className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2
                                id={`${stage}-photo-title`}
                                className="font-bold text-slate-900"
                            >
                                {detail.title}
                            </h2>
                            {photo?.published ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                    <CheckCircle2
                                        className="size-3"
                                        aria-hidden="true"
                                    />
                                    Tampil di timeline
                                </span>
                            ) : null}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            {detail.description}
                        </p>
                    </div>
                </div>

                <div className="p-4 sm:p-5">
                    {photo ? (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                            <div className="relative aspect-[16/10] bg-slate-100">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={photo.url}
                                    alt={`${detail.title} ${selectedSession.petName}`}
                                    className="size-full object-cover"
                                />
                                {isUploading ? (
                                    <div className="absolute inset-x-0 bottom-0 bg-slate-950/75 px-3 py-2 text-white">
                                        <div className="mb-1 flex items-center justify-between text-[11px]">
                                            <span className="inline-flex items-center gap-1.5">
                                                <LoaderCircle
                                                    className="size-3 animate-spin"
                                                    aria-hidden="true"
                                                />
                                                {photo.publicUrl
                                                    ? 'Menerbitkan ke timeline...'
                                                    : 'Mengunggah ke R2...'}
                                            </span>
                                            <span>{progress}%</span>
                                        </div>
                                        <div
                                            role="progressbar"
                                            aria-label={`Progres unggah ${detail.title}`}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={progress}
                                            className="h-1 overflow-hidden rounded-full bg-white/25"
                                        >
                                            <div
                                                className="h-full rounded-full bg-emerald-400 transition-[width]"
                                                style={{
                                                    width: `${progress}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 p-3">
                                <p className="min-w-0 flex-1 truncate text-xs text-slate-500">
                                    {photo.published
                                        ? 'Foto tersimpan dan sudah dibagikan ke pelanggan.'
                                        : photo.publicUrl
                                          ? 'Tersimpan di R2, menunggu diterbitkan.'
                                          : photo.file?.name}
                                </p>
                                <div className="flex items-center gap-2">
                                    {!photo.published && !isUploading ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                void savePhoto(stage, photo)
                                            }
                                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                        >
                                            <RefreshCw
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            Coba lagi
                                        </button>
                                    ) : null}
                                    <button
                                        type="button"
                                        disabled={uploadingStage !== null}
                                        onClick={() => clearPhoto(stage)}
                                        className="h-8 rounded-lg px-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center">
                            <span className="flex size-11 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-200">
                                <CloudUpload
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-3 text-sm font-semibold text-slate-800">
                                Tambahkan foto{' '}
                                {stage === 'before' ? 'sebelum' : 'sesudah'}
                            </p>
                            <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                                Ambil foto langsung dengan kamera atau pilih
                                gambar dari perangkat.
                            </p>
                            <div className="mt-4 flex flex-wrap justify-center gap-2">
                                <button
                                    type="button"
                                    disabled={uploadingStage !== null}
                                    onClick={() =>
                                        inputRefs.current[stage].camera?.click()
                                    }
                                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-violet-700 px-3 text-xs font-bold text-white shadow-sm transition hover:bg-violet-800 disabled:opacity-50"
                                >
                                    <Camera
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Ambil foto
                                </button>
                                <button
                                    type="button"
                                    disabled={uploadingStage !== null}
                                    onClick={() =>
                                        inputRefs.current[stage].file?.click()
                                    }
                                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    <Upload
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Pilih berkas
                                </button>
                            </div>
                        </div>
                    )}

                    <input
                        ref={(element) => {
                            inputRefs.current[stage].camera = element;
                        }}
                        type="file"
                        accept={ACCEPTED_TYPES.join(',')}
                        capture="environment"
                        className="sr-only"
                        onChange={handleFileInput(stage)}
                    />
                    <input
                        ref={(element) => {
                            inputRefs.current[stage].file = element;
                        }}
                        type="file"
                        accept={ACCEPTED_TYPES.join(',')}
                        className="sr-only"
                        onChange={handleFileInput(stage)}
                    />
                    {errors[stage] ? (
                        <p
                            role="alert"
                            className="mt-3 flex items-start gap-2 text-xs font-medium text-red-700"
                        >
                            <AlertCircle
                                className="mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                            />
                            <span>{errors[stage]}</span>
                        </p>
                    ) : null}
                </div>
            </section>
        );
    };

    return (
        <EmployeeAppShell>
            <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            Foto Before & After
                        </h1>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500">
                            Siapkan dokumentasi hasil grooming untuk linimasa
                            pelanggan.
                        </p>
                    </div>
                    <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                        <span
                            className="size-2 rounded-full bg-emerald-500"
                            aria-hidden="true"
                        />
                        Foto grooming
                    </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
                    <aside className="h-fit overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 p-4">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <h2 className="text-sm font-bold text-slate-900">
                                        Pilih sesi grooming
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Sesi hari ini
                                    </p>
                                </div>
                                <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
                                    {SESSIONS.length} sesi
                                </span>
                            </div>
                        </div>
                        <div className="space-y-2 p-3">
                            {SESSIONS.map((session) => {
                                const isSelected =
                                    session.id === selectedSessionId;
                                return (
                                    <button
                                        type="button"
                                        key={session.id}
                                        disabled={uploadingStage !== null}
                                        onClick={() => {
                                            revokePreview(
                                                photos.before?.url ?? '',
                                            );
                                            revokePreview(
                                                photos.after?.url ?? '',
                                            );
                                            setSelectedSessionId(session.id);
                                            setPhotos({
                                                before: null,
                                                after: null,
                                            });
                                            setErrors({
                                                before: null,
                                                after: null,
                                            });
                                            setNotice(null);
                                        }}
                                        className={cn(
                                            'w-full rounded-xl border p-3 text-left transition-colors disabled:cursor-not-allowed',
                                            isSelected
                                                ? 'border-violet-300 bg-violet-50/70 ring-1 ring-violet-200'
                                                : 'border-transparent bg-white hover:border-slate-200 hover:bg-slate-50',
                                        )}
                                    >
                                        <div className="flex items-start gap-3">
                                            <span
                                                className={cn(
                                                    'flex size-10 shrink-0 items-center justify-center rounded-xl',
                                                    isSelected
                                                        ? 'bg-violet-100 text-violet-700'
                                                        : 'bg-slate-100 text-slate-500',
                                                )}
                                            >
                                                <PawPrint
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex items-center justify-between gap-2">
                                                    <span className="truncate text-sm font-bold text-slate-900">
                                                        {session.petName}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold',
                                                            session.status ===
                                                                'in_progress'
                                                                ? 'bg-sky-50 text-sky-700'
                                                                : 'bg-emerald-50 text-emerald-700',
                                                        )}
                                                    >
                                                        {session.status ===
                                                        'in_progress'
                                                            ? 'Dikerjakan'
                                                            : 'Selesai'}
                                                    </span>
                                                </span>
                                                <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                                                    {session.species} ·{' '}
                                                    {session.breed}
                                                </span>
                                                <span className="mt-1 block truncate text-[10px] font-medium text-slate-400">
                                                    {session.id} ·{' '}
                                                    {session.ownerName}
                                                </span>
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="border-t border-slate-100 bg-slate-50/70 p-3">
                            <p className="flex items-center gap-2 text-[11px] leading-relaxed text-slate-500">
                                <Clock3
                                    className="size-3.5 shrink-0"
                                    aria-hidden="true"
                                />
                                Foto akan terhubung ke sesi dan profil hewan
                                yang dipilih.
                            </p>
                        </div>
                    </aside>

                    <div className="min-w-0">
                        <section className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                                    <PawPrint
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate font-bold text-slate-900">
                                        {selectedSession.petName}
                                        <span className="font-normal text-slate-500">
                                            {' '}
                                            · {selectedSession.species}
                                        </span>
                                    </p>
                                    <p className="mt-0.5 truncate text-xs text-slate-500">
                                        {selectedSession.ownerName} ·{' '}
                                        {selectedSession.packageName}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 self-start rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 sm:self-auto">
                                <span className="font-mono font-bold">
                                    {selectedSession.id}
                                </span>
                                <span
                                    className="size-1 rounded-full bg-slate-300"
                                    aria-hidden="true"
                                />
                                <span className="font-semibold">
                                    {publishedCount}/2 foto dibagikan
                                </span>
                            </div>
                        </section>

                        {notice ? (
                            <div
                                role="status"
                                className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
                            >
                                <CheckCircle2
                                    className="mt-0.5 size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                {notice}
                            </div>
                        ) : null}

                        <div className="grid gap-4 xl:grid-cols-2">
                            {renderPhotoCard('before')}
                            {renderPhotoCard('after')}
                        </div>

                        <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-500">
                            <AlertCircle
                                className="mt-0.5 size-4 shrink-0 text-slate-400"
                                aria-hidden="true"
                            />
                            <p>
                                Foto diunggah ke Cloudflare R2 melalui presigned
                                URL. Setelah berhasil, metadata foto dikirim ke
                                API sesi grooming agar muncul pada timeline
                                pelanggan di k4petcare-client.
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </EmployeeAppShell>
    );
}
