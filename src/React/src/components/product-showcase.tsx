import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Check, ShoppingBasket, Star } from 'lucide-react';
import { useMemo, useState } from 'react';

const categories = ['Semua', 'Makanan', 'Obat', 'Aksesori'] as const;
type ProductCategory = (typeof categories)[number];

const products: {
    name: string;
    category: Exclude<ProductCategory, 'Semua'>;
    price: string;
    rating: string;
    image: string;
    alt: string;
    imageTone: string;
}[] = [
    {
        name: 'Pakan Kucing Premium',
        category: 'Makanan',
        price: 'Rp 185.000',
        rating: '4,9',
        image: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=720&q=80',
        alt: 'Makanan kering untuk hewan peliharaan',
        imageTone: 'bg-[#EEE6D6]',
    },
    {
        name: 'Vitamin Anabul',
        category: 'Obat',
        price: 'Rp 89.000',
        rating: '4,8',
        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=720&q=80',
        alt: 'Suplemen kesehatan dalam kemasan',
        imageTone: 'bg-[#E9EBD9]',
    },
    {
        name: 'Kalung dengan Lonceng',
        category: 'Aksesori',
        price: 'Rp 35.000',
        rating: '4,9',
        image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=720&q=80',
        alt: 'Kucing memakai kalung',
        imageTone: 'bg-[#DCEDE9]',
    },
    {
        name: 'Camilan Anjing Salmon',
        category: 'Makanan',
        price: 'Rp 78.000',
        rating: '4,7',
        image: 'https://images.unsplash.com/photo-1582798358481-d199fb7347bb?auto=format&fit=crop&w=720&q=80',
        alt: 'Camilan kering untuk anjing',
        imageTone: 'bg-[#F4E4D6]',
    },
];

const badgeColors: Record<Exclude<ProductCategory, 'Semua'>, string> = {
    Makanan: 'bg-emerald-100 text-emerald-900',
    Obat: 'bg-amber-100 text-amber-900',
    Aksesori: 'bg-sky-100 text-sky-900',
};

export function ProductShowcase() {
    const [activeCategory, setActiveCategory] =
        useState<ProductCategory>('Semua');
    const [cartItems, setCartItems] = useState<string[]>([]);
    const visibleProducts = useMemo(
        () =>
            activeCategory === 'Semua'
                ? products
                : products.filter(
                      (product) => product.category === activeCategory,
                  ),
        [activeCategory],
    );

    function addToCart(productName: string) {
        setCartItems((items) =>
            items.includes(productName) ? items : [...items, productName],
        );
    }

    return (
        <section
            id="katalog"
            className="scroll-mt-24 border-t border-amber-900/10 bg-[#FFF5C7] px-4 py-16 sm:px-6 sm:py-20"
        >
            <div className="mx-auto max-w-7xl">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-bold text-emerald-800">
                            Pilihan untuk keseharian
                        </p>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Kebutuhan Anabul, Ada di Sini
                        </h2>
                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-700 sm:text-base">
                            Temukan makanan, kebutuhan kesehatan, dan aksesori
                            pilihan tim kami.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 self-start rounded-full border border-amber-900/10 bg-white/75 px-3 py-2 text-xs font-semibold text-slate-700 sm:self-auto">
                        <ShoppingBasket
                            className="size-4 text-emerald-700"
                            aria-hidden="true"
                        />
                        {cartItems.length} produk di keranjang
                    </div>
                </div>

                <div
                    className="mt-7 flex flex-wrap gap-2"
                    aria-label="Filter kategori produk"
                >
                    {categories.map((category) => (
                        <Button
                            aria-pressed={activeCategory === category}
                            className={`h-10 rounded-full px-4 text-sm font-semibold transition-colors ${
                                activeCategory === category
                                    ? 'bg-[#10B981] text-white hover:bg-emerald-700'
                                    : 'border border-slate-300 bg-white/75 text-slate-700 hover:bg-white'
                            }`}
                            key={category}
                            onClick={() => setActiveCategory(category)}
                            type="button"
                            variant={
                                activeCategory === category
                                    ? 'default'
                                    : 'outline'
                            }
                        >
                            {category}
                        </Button>
                    ))}
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {visibleProducts.map((product) => {
                        const added = cartItems.includes(product.name);

                        return (
                            <Card
                                className="overflow-hidden rounded-xl border border-slate-200 bg-white p-0 shadow-sm"
                                key={product.name}
                            >
                                <div
                                    className={`relative overflow-hidden ${product.imageTone}`}
                                >
                                    <img
                                        src={product.image}
                                        alt={product.alt}
                                        className="aspect-[1.18/1] w-full object-cover"
                                        loading="lazy"
                                    />
                                    <Badge
                                        className={`absolute top-3 left-3 rounded-full border-0 px-3 py-1 text-xs font-semibold ${badgeColors[product.category]}`}
                                    >
                                        {product.category}
                                    </Badge>
                                </div>
                                <div className="flex min-h-[190px] flex-col p-4">
                                    <h3 className="text-base leading-snug font-bold text-slate-950">
                                        {product.name}
                                    </h3>
                                    <div className="mt-2 inline-flex items-center gap-1.5 text-sm text-slate-600">
                                        <Star
                                            className="size-4 fill-amber-400 text-amber-500"
                                            aria-hidden="true"
                                        />
                                        <span className="font-semibold text-slate-800">
                                            {product.rating}
                                        </span>
                                        <span>·</span>
                                        <span>Ulasan pelanggan</span>
                                    </div>
                                    <p className="mt-3 text-lg font-extrabold tracking-tight text-slate-950">
                                        {product.price}
                                    </p>
                                    <Button
                                        className="mt-auto min-h-10 w-full rounded-lg bg-[#10B981] font-bold text-white hover:bg-emerald-700"
                                        onClick={() => addToCart(product.name)}
                                        type="button"
                                    >
                                        {added ? (
                                            <>
                                                <Check data-icon="inline-start" />
                                                Ditambahkan
                                            </>
                                        ) : (
                                            '+ Keranjang'
                                        )}
                                    </Button>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
