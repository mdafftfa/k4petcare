import {
    CustomerShoppingCartDrawer,
    type ShoppingCartLine,
} from '@/components/customer-shopping-cart-drawer';
import { useState } from 'react';

const starterItems: ShoppingCartLine[] = [
    {
        id: 'cat-food',
        name: 'Royal Canin Adult Cat 1.5kg',
        price: 185000,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=400&q=80',
        imageAlt: 'Makanan kucing',
        maxQuantity: 18,
    },
    {
        id: 'paw-balm',
        name: 'Paw Balm Pelembap Telapak',
        price: 50000,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=400&q=80',
        imageAlt: 'Paw balm untuk perawatan telapak hewan',
        maxQuantity: 15,
    },
];

export function CustomerShoppingCartEntry() {
    const [items, setItems] = useState(starterItems);
    const [open, setOpen] = useState(false);

    function changeQuantity(id: string, change: number) {
        setItems((current) =>
            current
                .map((item) =>
                    item.id === id
                        ? {
                              ...item,
                              quantity: Math.min(
                                  item.maxQuantity,
                                  item.quantity + change,
                              ),
                          }
                        : item,
                )
                .filter((item) => item.quantity > 0),
        );
    }

    return (
        <CustomerShoppingCartDrawer
            items={items}
            onOpenChange={setOpen}
            onQuantityChange={changeQuantity}
            open={open}
        />
    );
}
