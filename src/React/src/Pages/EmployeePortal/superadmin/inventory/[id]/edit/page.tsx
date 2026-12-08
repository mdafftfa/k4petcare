import { Suspense } from 'react';

import { InventoryProductForm } from '../../InventoryProductForm';

export default function EditProductPage({ id }: { id: string }) {
    return (
        <Suspense
            fallback={
                <div className="p-6 text-sm text-slate-500">
                    Memuat halaman produk...
                </div>
            }
        >
            <InventoryProductForm mode="edit" productId={id} />
        </Suspense>
    );
}
