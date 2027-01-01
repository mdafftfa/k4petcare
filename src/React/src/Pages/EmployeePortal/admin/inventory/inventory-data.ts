export type InventoryCategory = string;

export type InventoryProduct = {
    catalogId: string;
    sku: string;
    batch: string;
    image: string;
    imageAlt: string;
    name: string;
    variant?: string;
    category: InventoryCategory;
    stock: number;
    price: number;
    expiryDate?: string;
    description?: string;
    notes?: string;
};

export const INVENTORY_STORAGE_KEY = 'k4petcare-employee-inventory';

export const INITIAL_PRODUCTS: InventoryProduct[] = [
    {
        catalogId: 'cat-food',
        sku: 'K4-PS-001',
        batch: 'BT-2609-A',
        name: 'Royal Canin Adult Cat 1.5kg',
        category: 'food',
        price: 185000,
        stock: 18,
        image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Kucing sedang menikmati makanannya',
    },
    {
        catalogId: 'pet-shampoo',
        sku: 'K4-PS-002',
        batch: 'BT-2608-C',
        name: 'Sampo Lembut Oatmeal',
        category: 'care',
        price: 65000,
        stock: 7,
        image: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing peliharaan setelah perawatan',
    },
    {
        catalogId: 'rope-toy',
        sku: 'K4-PS-003',
        batch: 'BT-2607-B',
        name: 'Mainan Tali Gigitan',
        category: 'accessories',
        price: 42000,
        stock: 24,
        image: 'https://images.unsplash.com/photo-1535294435445-d7249524ef2e?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing bermain dengan mainan',
    },
    {
        catalogId: 'vitamin',
        sku: 'K4-PS-004',
        batch: 'BT-2605-D',
        name: 'Vitamin Harian Anabul',
        category: 'health',
        price: 78000,
        stock: 0,
        image: 'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Produk perawatan untuk hewan peliharaan',
    },
    {
        catalogId: 'dry-food',
        sku: 'K4-PS-005',
        batch: 'BT-2609-B',
        name: 'Makanan Anjing Rasa Ayam',
        category: 'food',
        price: 112000,
        stock: 12,
        image: 'https://images.unsplash.com/photo-1582798358481-d199fb7347bb?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing menikmati makanannya',
    },
    {
        catalogId: 'brush',
        sku: 'K4-PS-006',
        batch: 'BT-2606-A',
        name: 'Sisir Grooming Anti Kusut',
        category: 'care',
        price: 54000,
        stock: 3,
        image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Anjing berbulu panjang setelah disisir',
    },
    {
        catalogId: 'food-bowl',
        sku: 'K4-PS-007',
        batch: 'BT-2608-A',
        name: 'Mangkuk Makan Keramik',
        category: 'accessories',
        price: 96000,
        stock: 9,
        image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Hewan peliharaan di rumah',
    },
    {
        catalogId: 'paw-balm',
        sku: 'K4-PS-008',
        batch: 'BT-2609-C',
        name: 'Paw Balm Pelembap Telapak',
        category: 'health',
        price: 50000,
        stock: 15,
        image: 'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=900&q=85',
        imageAlt: 'Perawatan lembut untuk hewan peliharaan',
    },
];

function isInventoryProduct(value: unknown): value is InventoryProduct {
    if (!value || typeof value !== 'object') return false;

    const product = value as Record<string, unknown>;
    return (
        typeof product.catalogId === 'string' &&
        typeof product.sku === 'string' &&
        typeof product.batch === 'string' &&
        typeof product.image === 'string' &&
        typeof product.imageAlt === 'string' &&
        typeof product.name === 'string' &&
        (product.variant === undefined ||
            typeof product.variant === 'string') &&
        typeof product.category === 'string' &&
        typeof product.stock === 'number' &&
        typeof product.price === 'number' &&
        (product.expiryDate === undefined ||
            typeof product.expiryDate === 'string') &&
        (product.description === undefined ||
            typeof product.description === 'string') &&
        (product.notes === undefined || typeof product.notes === 'string')
    );
}

export function readInventoryProducts(): InventoryProduct[] {
    const savedProducts = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (!savedProducts) return INITIAL_PRODUCTS;

    const parsed: unknown = JSON.parse(savedProducts);
    if (!Array.isArray(parsed) || !parsed.every(isInventoryProduct)) {
        throw new Error('Data inventaris lokal tidak valid.');
    }

    const savedSkus = new Set(parsed.map((product) => product.sku));
    return [
        ...parsed,
        ...INITIAL_PRODUCTS.filter((product) => !savedSkus.has(product.sku)),
    ];
}

export function saveInventoryProducts(products: InventoryProduct[]) {
    window.localStorage.setItem(
        INVENTORY_STORAGE_KEY,
        JSON.stringify(products),
    );
}
