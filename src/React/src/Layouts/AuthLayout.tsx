import Link from '@/lib/link';
import { Heart, PawPrint, ShieldCheck, Sparkles } from 'lucide-react';

function PetIllustration() {
    return (
        <div
            className="relative mx-auto aspect-[1.18/1] w-full max-w-108"
            aria-hidden="true"
        >
            <div className="absolute bottom-0 left-[8%] h-[82%] w-[84%] rounded-t-[48%] rounded-b-[2rem] bg-[#F5C35D]" />
            <div className="absolute bottom-[6%] left-[17%] h-[62%] w-[68%] rounded-[46%_46%_38%_38%] bg-[#FFF8E8] shadow-[inset_-14px_-10px_0_rgba(21,59,53,0.07)]" />
            <div className="absolute bottom-[52%] left-[16%] h-[29%] w-[25%] rotate-[-18deg] rounded-[15%_70%_12%_65%] bg-[#FFF8E8]" />
            <div className="absolute right-[16%] bottom-[52%] h-[29%] w-[25%] rotate-18 rounded-[70%_15%_65%_12%] bg-[#FFF8E8]" />
            <div className="absolute bottom-[59%] left-[22%] h-[14%] w-[14%] rotate-[-17deg] rounded-[18%_70%_12%_65%] bg-[#E99562]" />
            <div className="absolute right-[22%] bottom-[59%] h-[14%] w-[14%] rotate-17 rounded-[70%_18%_65%_12%] bg-[#E99562]" />
            <div className="absolute bottom-[38%] left-[32%] size-[5%] rounded-full bg-[#153B35]" />
            <div className="absolute right-[32%] bottom-[38%] size-[5%] rounded-full bg-[#153B35]" />
            <div className="absolute bottom-[29%] left-1/2 h-[5%] w-[8%] -translate-x-1/2 rounded-full bg-[#E99562]" />
            <div className="absolute bottom-[19%] left-1/2 h-[10%] w-[20%] -translate-x-1/2 rounded-b-full border-b-[3px] border-[#153B35]/60" />
            <div className="absolute bottom-[12%] left-[17%] h-[9%] w-[66%] rounded-full bg-[#153B35]/10 blur-md" />
            <span className="absolute top-[8%] right-[8%] flex size-12 items-center justify-center rounded-2xl bg-white/15 text-[#F5C35D] ring-1 ring-white/20">
                <Heart className="size-6 fill-current" />
            </span>
            <span className="absolute top-[30%] left-[3%] flex size-10 items-center justify-center rounded-full bg-[#10B981] text-white">
                <PawPrint className="size-5" />
            </span>
            <Sparkles className="absolute right-[5%] bottom-[30%] size-6 text-white/80" />
        </div>
    );
}

export function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-svh bg-[#FFF5C7] p-3 sm:p-5 lg:p-8">
            <div className="mx-auto grid min-h-[calc(100svh-1.5rem)] max-w-7xl overflow-hidden rounded-[1.75rem] bg-white shadow-[0_24px_80px_-40px_rgba(21,59,53,0.4)] sm:min-h-[calc(100svh-2.5rem)] lg:grid-cols-[0.92fr_1.08fr] lg:rounded-[2rem]">
                <aside className="relative isolate flex min-h-76 flex-col overflow-hidden bg-[#153B35] px-6 py-6 text-white sm:min-h-84 sm:px-9 sm:py-8 lg:min-h-[calc(100svh-4rem)] lg:px-12 lg:py-10">
                    <div
                        aria-hidden="true"
                        className="absolute -top-24 -right-20 -z-10 size-72 rounded-full border border-white/10"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute -top-14 -right-10 -z-10 size-52 rounded-full border border-white/10"
                    />

                    <Link
                        href="/"
                        className="inline-flex w-fit items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:outline-none"
                        title="Beranda K4PETCARE"
                    >
                        <span className="flex size-10 items-center justify-center rounded-xl bg-[#10B981] text-white">
                            <PawPrint className="size-5" aria-hidden="true" />
                        </span>
                        <span className="text-lg font-extrabold tracking-tight text-white">
                            K4PETCARE
                        </span>
                    </Link>

                    <div className="relative z-10 mt-8 max-w-md sm:mt-10 lg:mt-14">
                        <p className="text-sm font-semibold text-emerald-200">
                            Untuk sahabat berbulu Anda
                        </p>
                        <h1 className="mt-2 max-w-sm text-3xl leading-[1.12] font-extrabold tracking-tight text-white sm:text-4xl">
                            Perhatian kecil, hidup yang lebih sehat.
                        </h1>
                        <p className="mt-3 max-w-sm text-sm leading-6 text-emerald-50/75 sm:text-base">
                            Kelola kunjungan, perawatan, dan kebutuhan anabul
                            dalam satu tempat!
                        </p>
                    </div>

                    <div className="pointer-events-none absolute right-5 bottom-2 hidden w-[min(82%,27rem)] opacity-90 lg:block">
                        <PetIllustration />
                    </div>

                    <div className="relative z-10 mt-auto hidden items-center gap-2 pt-8 text-xs font-medium text-emerald-50/70 sm:flex lg:pt-12">
                        <ShieldCheck
                            className="size-4 text-emerald-300"
                            aria-hidden="true"
                        />
                        Layanan klinik dan perawatan yang mengutamakan
                        kenyamanan anabul
                    </div>
                </aside>

                <main className="flex w-full items-center justify-center bg-[#FFFEF9] px-4 py-8 sm:px-6 sm:py-10 lg:items-stretch lg:p-6">
                    <div className="w-full max-w-[34rem] lg:h-full lg:max-w-none">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
