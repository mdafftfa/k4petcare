import Link from '@/lib/link';
import { Menu, PawPrint, X } from 'lucide-react';
import { useState } from 'react';

const navigation = [
    { label: 'Beranda', href: '#beranda' },
    { label: 'Layanan', href: '#layanan' },
    { label: 'Katalog', href: '#katalog' },
    { label: 'Tentang', href: '#tentang' },
];

const linkClass =
    'rounded-full px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600';

export function LandingNavbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white px-4 sm:px-6">
            <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between">
                <Link
                    href="#beranda"
                    className="flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                    aria-label="K4PETCARE, ke beranda"
                >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-[#10B981] text-white">
                        <PawPrint className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-lg font-extrabold tracking-tight text-slate-900">
                        K4<span className="text-emerald-600">PETCARE</span>
                    </span>
                </Link>

                <nav
                    aria-label="Navigasi utama"
                    className="hidden items-center gap-1 md:flex"
                >
                    {navigation.map((item) => (
                        <Link
                            className={linkClass}
                            href={item.href}
                            key={item.label}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="hidden items-center gap-2 md:flex">
                    <Link className={`${linkClass} px-4`} href="/login">
                        Masuk
                    </Link>
                    <Link
                        className="rounded-full bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                        href="/register"
                    >
                        Daftar
                    </Link>
                </div>

                <button
                    type="button"
                    className="flex size-10 items-center justify-center rounded-xl text-slate-800 transition-colors hover:bg-amber-50 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none md:hidden"
                    aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    {menuOpen ? (
                        <X className="size-5" />
                    ) : (
                        <Menu className="size-5" />
                    )}
                </button>

                {menuOpen && (
                    <nav
                        id="mobile-navigation"
                        aria-label="Navigasi seluler"
                        className="absolute top-[calc(100%+0.5rem)] right-0 left-0 flex flex-col gap-1 rounded-2xl border border-amber-100 bg-white p-3 shadow-lg md:hidden"
                    >
                        {navigation.map((item) => (
                            <Link
                                className={linkClass}
                                href={item.href}
                                key={item.label}
                                onClick={() => setMenuOpen(false)}
                            >
                                {item.label}
                            </Link>
                        ))}
                        <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                            <Link
                                className="rounded-full border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-800 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none"
                                href="/login"
                                onClick={() => setMenuOpen(false)}
                            >
                                Masuk
                            </Link>
                            <Link
                                className="rounded-full bg-[#10B981] px-4 py-2.5 text-center text-sm font-semibold text-white focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                                href="/register"
                                onClick={() => setMenuOpen(false)}
                            >
                                Daftar
                            </Link>
                        </div>
                    </nav>
                )}
            </div>
        </header>
    );
}
