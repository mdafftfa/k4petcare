import Link from '@/lib/link';
import { ArrowUpRight, Heart, ShieldCheck, Sparkles } from 'lucide-react';

const whatsappReservation =
    'https://wa.me/6281553935555?text=Halo%20K4PetCare%2C%20saya%20ingin%20reservasi%20layanan.';

export function LandingHero() {
    return (
        <section
            id="beranda"
            className="scroll-mt-28 overflow-hidden px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24"
        >
            <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_0.92fr] lg:gap-16">
                <div className="max-w-2xl">
                    <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-800/10 bg-white/70 px-3.5 py-2 text-sm font-semibold text-emerald-900">
                        <Heart
                            className="size-4 fill-emerald-500 text-emerald-600"
                            aria-hidden="true"
                        />
                        Klinik hewan & perawatan penuh kasih di Kediri
                    </p>
                    <h1 className="max-w-[13ch] text-4xl leading-[1.08] font-extrabold tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-[3.8rem]">
                        Perawatan Terbaik untuk Anabul Kesayangan Anda
                    </h1>
                    <p className="mt-6 max-w-xl text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">
                        Dari pemeriksaan dokter hingga mandi yang menyegarkan,
                        tim K4PETCARE menjaga teman berbulu Anda tetap sehat,
                        nyaman, dan dekat dengan keluarga.
                    </p>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <Link
                            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#10B981] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                            href={whatsappReservation}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Reservasi Sekarang
                            <ArrowUpRight
                                className="size-4"
                                aria-hidden="true"
                            />
                        </Link>
                        <Link
                            className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-800/25 bg-white/60 px-6 py-3 text-sm font-bold text-slate-900 transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                            href="#layanan"
                        >
                            Lihat Layanan
                        </Link>
                    </div>

                    <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-700">
                        <span className="inline-flex items-center gap-2">
                            <ShieldCheck
                                className="size-4 text-emerald-700"
                                aria-hidden="true"
                            />
                            Dokter hewan berpengalaman
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <Sparkles
                                className="size-4 text-amber-600"
                                aria-hidden="true"
                            />
                            Grooming yang lembut
                        </span>
                    </div>
                </div>

                <div className="relative mx-auto w-full max-w-xl">
                    <div
                        aria-hidden="true"
                        className="absolute top-3 right-3 -bottom-3 -left-3 rounded-[48%_48%_1.75rem_1.75rem] bg-[#10B981] sm:top-4 sm:right-4 sm:-bottom-4 sm:-left-4"
                    />
                    <div className="relative overflow-hidden rounded-[48%_48%_1.75rem_1.75rem] border-[7px] border-white bg-[#DDECE0] shadow-[0_24px_60px_-36px_rgba(15,23,42,0.45)] sm:border-[9px]">
                        <img
                            src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1200&q=85"
                            alt="Anjing golden retriever menikmati waktu di taman"
                            className="aspect-[0.94/1] w-full object-cover"
                        />
                    </div>
                    <div className="relative mt-5 flex items-center justify-between gap-4 pr-2 pl-1">
                        <p className="text-sm font-semibold text-slate-900">
                            Teman berbulu, dirawat sepenuh hati.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
