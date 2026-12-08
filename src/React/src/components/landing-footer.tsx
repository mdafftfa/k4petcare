import Link from '@/lib/link';
import { Clock3, MapPin, PawPrint, Phone } from 'lucide-react';

const googleBusinessLink = 'https://share.google/D0EGSlDU7A4ssDmds';
const currentYear = new Date().getFullYear();

function InstagramMark() {
    return (
        <svg
            aria-hidden="true"
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect width="20" height="20" x="2" y="2" rx="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <path d="M17.5 6.5h.01" />
        </svg>
    );
}

export function LandingFooter() {
    return (
        <footer
            id="tentang"
            className="scroll-mt-24 bg-[#153B35] px-4 pt-12 pb-6 text-slate-200 sm:px-6 sm:pt-16"
        >
            <div className="mx-auto max-w-7xl">
                <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-[1.3fr_0.8fr_1fr]">
                    <div className="max-w-md">
                        <Link
                            href="#beranda"
                            className="inline-flex items-center gap-3 rounded-lg focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
                        >
                            <span className="flex size-11 items-center justify-center rounded-2xl bg-[#10B981] text-white">
                                <PawPrint
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <span className="text-xl font-extrabold tracking-tight text-white">
                                K4PETCARE
                            </span>
                        </Link>
                        <p className="mt-5 text-sm leading-6 text-emerald-50/75">
                            Kaki Empat Pet Care & Veterinary Clinic. Perawatan
                            medis, grooming, dan penitipan yang membuat anabul
                            merasa aman.
                        </p>
                        <a
                            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
                            href="https://instagram.com/k4petcare"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <InstagramMark />
                            @k4petcare
                        </a>
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-white">
                            Jelajahi
                        </h2>
                        <nav
                            aria-label="Navigasi footer"
                            className="mt-4 flex flex-col items-start gap-3 text-sm"
                        >
                            <Link
                                className="transition-colors hover:text-emerald-300"
                                href="#layanan"
                            >
                                Layanan
                            </Link>
                            <Link
                                className="transition-colors hover:text-emerald-300"
                                href="#tracking"
                            >
                                Live Tracking
                            </Link>
                            <Link
                                className="transition-colors hover:text-emerald-300"
                                href="#katalog"
                            >
                                Katalog produk
                            </Link>
                            <Link
                                className="transition-colors hover:text-emerald-300"
                                href="/register"
                            >
                                Buat akun
                            </Link>
                        </nav>
                    </div>

                    <div>
                        <h2 className="text-sm font-bold text-white">
                            Kunjungi kami
                        </h2>
                        <div className="mt-4 flex flex-col gap-4 text-sm leading-6 text-emerald-50/75">
                            <a
                                className="flex items-start gap-3 transition-colors hover:text-white"
                                href={googleBusinessLink}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <MapPin
                                    className="mt-1 size-4 shrink-0 text-emerald-400"
                                    aria-hidden="true"
                                />
                                <span>
                                    Perumahan Puri Asri 1 Blok B 3–6, Kaliombo,
                                    Kota Kediri, Jawa Timur 64126
                                </span>
                            </a>
                            <p className="flex items-center gap-3">
                                <Clock3
                                    className="size-4 shrink-0 text-emerald-400"
                                    aria-hidden="true"
                                />
                                Setiap hari, 08.00–20.00 WIB
                            </p>
                            <a
                                className="flex items-center gap-3 transition-colors hover:text-white"
                                href="https://wa.me/6281553935555"
                                target="_blank"
                                rel="noreferrer"
                            >
                                <Phone
                                    className="size-4 shrink-0 text-emerald-400"
                                    aria-hidden="true"
                                />
                                0815-5393-5555
                            </a>
                        </div>
                        <a
                            className="mt-5 inline-flex rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-emerald-300 hover:text-emerald-300 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
                            href={googleBusinessLink}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Lihat profil Google
                        </a>
                    </div>
                </div>

                <div className="flex flex-col gap-2 pt-5 text-xs text-emerald-100/60 sm:flex-row sm:items-center sm:justify-between">
                    <p>© {currentYear} K4PETCARE. Semua hak dilindungi.</p>
                    <p>Merawat dengan ilmu, melayani dengan hati.</p>
                </div>
            </div>
        </footer>
    );
}
