export type AnimalCategory = 'cat' | 'small-dog' | 'large-dog';

export type GroomingPackage = {
    id: string;
    name: string;
    category: AnimalCategory;
    durationMinutes: number;
    basePrice: number;
    active: boolean;
};

export type GroomingAddon = {
    id: string;
    name: string;
    price: number;
    description: string;
    active: boolean;
};

export const GROOMING_PACKAGES_STORAGE_KEY =
    'k4petcare.master-data.grooming.services.v1';
export const GROOMING_ADDONS_STORAGE_KEY =
    'k4petcare.master-data.grooming-addons.v1';

export const ANIMAL_CATEGORIES: {
    value: AnimalCategory;
    label: string;
    badge: string;
}[] = [
    {
        value: 'cat',
        label: 'Kucing',
        badge: 'border-sky-200 bg-sky-50 text-sky-700',
    },
    {
        value: 'small-dog',
        label: 'Anjing Kecil',
        badge: 'border-amber-200 bg-amber-50 text-amber-700',
    },
    {
        value: 'large-dog',
        label: 'Anjing Besar',
        badge: 'border-violet-200 bg-violet-50 text-violet-700',
    },
];

export const DEFAULT_GROOMING_PACKAGES: GroomingPackage[] = [
    {
        id: 'groom-basic-cat',
        name: 'Basic Grooming',
        category: 'cat',
        durationMinutes: 45,
        basePrice: 85000,
        active: true,
    },
    {
        id: 'groom-full-cat',
        name: 'Full Grooming',
        category: 'cat',
        durationMinutes: 90,
        basePrice: 150000,
        active: true,
    },
    {
        id: 'groom-basic-small-dog',
        name: 'Basic Grooming',
        category: 'small-dog',
        durationMinutes: 60,
        basePrice: 110000,
        active: true,
    },
    {
        id: 'groom-styling-small-dog',
        name: 'Full Grooming & Styling',
        category: 'small-dog',
        durationMinutes: 120,
        basePrice: 210000,
        active: true,
    },
    {
        id: 'groom-anti-tick-large-dog',
        name: 'Anti-Tick & Flea Treatment',
        category: 'large-dog',
        durationMinutes: 75,
        basePrice: 175000,
        active: true,
    },
    {
        id: 'groom-spa-large-dog',
        name: 'Spa & Styling Premium',
        category: 'large-dog',
        durationMinutes: 150,
        basePrice: 320000,
        active: true,
    },
    {
        id: 'groom-show-cat',
        name: 'Cat Show Styling',
        category: 'cat',
        durationMinutes: 180,
        basePrice: 450000,
        active: false,
    },
];

export const DEFAULT_GROOMING_ADDONS: GroomingAddon[] = [
    {
        id: 'addon-nail-trim',
        name: 'Potong Kuku',
        price: 15000,
        description: 'Merapikan kuku tanpa melukai bantalan kaki.',
        active: true,
    },
    {
        id: 'addon-ear-clean',
        name: 'Pembersihan Telinga',
        price: 20000,
        description: 'Membersihkan kotoran dan cairan pembersih khusus.',
        active: true,
    },
    {
        id: 'addon-perfume',
        name: 'Parfum Khusus',
        price: 25000,
        description: 'Parfum pet-safe dengan aroma tahan lama.',
        active: true,
    },
    {
        id: 'addon-fur-vitamin',
        name: 'Vitamin Bulu',
        price: 35000,
        description: 'Suplemen bulu agar lebih sehat dan berkilau.',
        active: true,
    },
    {
        id: 'addon-tick-removal',
        name: 'Pembersihan Kutu Manual',
        price: 45000,
        description: 'Penyisiran dan pembersihan kutu satu per satu.',
        active: false,
    },
];

const numberFormatter = new Intl.NumberFormat('id-ID');

export function formatRupiah(value: number) {
    return `Rp ${numberFormatter.format(value)}`;
}

export function getAnimalCategoryLabel(category: AnimalCategory) {
    return (
        ANIMAL_CATEGORIES.find((item) => item.value === category)?.label ??
        category
    );
}

export function getAnimalCategoryBadge(category: AnimalCategory) {
    return (
        ANIMAL_CATEGORIES.find((item) => item.value === category)?.badge ??
        'border-slate-200 bg-slate-50 text-slate-700'
    );
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isAnimalCategory(value: unknown): value is AnimalCategory {
    return ANIMAL_CATEGORIES.some((category) => category.value === value);
}

function isGroomingPackage(value: unknown): value is GroomingPackage {
    if (!isRecord(value)) return false;

    return (
        typeof value.id === 'string' &&
        typeof value.name === 'string' &&
        value.name.trim().length > 0 &&
        isAnimalCategory(value.category) &&
        typeof value.durationMinutes === 'number' &&
        Number.isSafeInteger(value.durationMinutes) &&
        value.durationMinutes > 0 &&
        typeof value.basePrice === 'number' &&
        Number.isSafeInteger(value.basePrice) &&
        value.basePrice >= 0 &&
        typeof value.active === 'boolean'
    );
}

function isGroomingAddon(value: unknown): value is GroomingAddon {
    if (!isRecord(value)) return false;

    return (
        typeof value.id === 'string' &&
        typeof value.name === 'string' &&
        value.name.trim().length > 0 &&
        typeof value.price === 'number' &&
        Number.isSafeInteger(value.price) &&
        value.price >= 0 &&
        typeof value.description === 'string' &&
        typeof value.active === 'boolean'
    );
}

export function readGroomingPackages(): GroomingPackage[] {
    const saved = window.localStorage.getItem(GROOMING_PACKAGES_STORAGE_KEY);
    if (!saved) return DEFAULT_GROOMING_PACKAGES;

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isGroomingPackage)) {
        throw new Error('Data paket grooming lokal tidak valid.');
    }

    return parsed;
}

export function saveGroomingPackages(packages: GroomingPackage[]) {
    window.localStorage.setItem(
        GROOMING_PACKAGES_STORAGE_KEY,
        JSON.stringify(packages),
    );
}

export function readGroomingAddons(): GroomingAddon[] {
    const saved = window.localStorage.getItem(GROOMING_ADDONS_STORAGE_KEY);
    if (!saved) return DEFAULT_GROOMING_ADDONS;

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isGroomingAddon)) {
        throw new Error('Data add-on grooming lokal tidak valid.');
    }

    return parsed;
}

export function saveGroomingAddons(addons: GroomingAddon[]) {
    window.localStorage.setItem(
        GROOMING_ADDONS_STORAGE_KEY,
        JSON.stringify(addons),
    );
}
