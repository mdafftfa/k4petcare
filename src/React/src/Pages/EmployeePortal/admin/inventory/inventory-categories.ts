export type InventoryCategoryRecord = {
    id: string;
    name: string;
    description: string;
};

export const INVENTORY_CATEGORIES_STORAGE_KEY =
    'k4petcare-employee-inventory-categories';

export const DEFAULT_INVENTORY_CATEGORIES: InventoryCategoryRecord[] = [
    { id: 'food', name: 'Makanan', description: '' },
    { id: 'health', name: 'Obat', description: '' },
    { id: 'accessories', name: 'Aksesori', description: '' },
    { id: 'care', name: 'Perawatan', description: '' },
];

function isInventoryCategory(value: unknown): value is InventoryCategoryRecord {
    if (!value || typeof value !== 'object') return false;
    const category = value as Record<string, unknown>;
    return (
        typeof category.id === 'string' &&
        typeof category.name === 'string' &&
        typeof category.description === 'string'
    );
}

export function readInventoryCategories(): InventoryCategoryRecord[] {
    const savedCategories = window.localStorage.getItem(
        INVENTORY_CATEGORIES_STORAGE_KEY,
    );
    if (!savedCategories) return DEFAULT_INVENTORY_CATEGORIES;

    const parsed: unknown = JSON.parse(savedCategories);
    if (!Array.isArray(parsed) || !parsed.every(isInventoryCategory)) {
        throw new Error('Data kategori lokal tidak valid.');
    }

    return parsed;
}

export function saveInventoryCategories(categories: InventoryCategoryRecord[]) {
    window.localStorage.setItem(
        INVENTORY_CATEGORIES_STORAGE_KEY,
        JSON.stringify(categories),
    );
}
