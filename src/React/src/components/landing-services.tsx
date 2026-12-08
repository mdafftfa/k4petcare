import { Card } from '@/components/ui/card';
import Link from '@/lib/link';
import { ArrowUpRight, House, Scissors, Stethoscope } from 'lucide-react';

const services = [
    {
        title: 'Klinik Medis',
        description:
            'Pemeriksaan kesehatan, vaksinasi, dan konsultasi bersama dokter hewan yang peduli.',
        icon: Stethoscope,
        iconClass: 'bg-emerald-100 text-emerald-800',
        message: 'Klinik%20Medis',
    },
    {
        title: 'Salon Grooming',
        description:
            'Mandi, perawatan bulu, dan kebersihan kuku dengan sentuhan lembut dan higienis.',
        icon: Scissors,
        iconClass: 'bg-amber-100 text-amber-800',
        message: 'Salon%20Grooming',
    },
    {
        title: 'Pet Hotel',
        description:
            'Tempat menginap yang nyaman dengan perhatian rutin saat Anda bepergian.',
        icon: House,
        iconClass: 'bg-sky-100 text-sky-800',
        message: 'Pet%20Hotel',
    },
];

export function LandingServices() {
    return (
        <section
            id="layanan"
            className="scroll-mt-24 border-y border-amber-900/10 bg-[#FFF5C7] px-4 py-16 sm:px-6 sm:py-20"
        >
            <div className="mx-auto max-w-7xl">
                <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="max-w-xl">
                        <p className="text-sm font-bold text-emerald-800">
                            Untuk setiap kebutuhan anabul
                        </p>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Layanan Unggulan Kami
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-6 text-slate-700 sm:text-base">
                        Pilih perawatan yang tepat, lalu tim kami akan membantu
                        menyiapkan kunjungan yang nyaman.
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                    {services.map((service) => {
                        const Icon = service.icon;

                        return (
                            <Card
                                className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                                key={service.title}
                            >
                                <span
                                    className={`flex size-12 items-center justify-center rounded-2xl ${service.iconClass}`}
                                >
                                    <Icon
                                        className="size-6"
                                        aria-hidden="true"
                                    />
                                </span>
                                <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-950">
                                    {service.title}
                                </h3>
                                <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                                    {service.description}
                                </p>
                                <Link
                                    className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    href={`https://wa.me/6281553935555?text=Halo%20K4PetCare%2C%20saya%20ingin%20memesan%20layanan%20${service.message}.`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    Pesan Layanan Ini
                                    <ArrowUpRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
