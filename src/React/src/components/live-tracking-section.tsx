import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
    Check,
    ClipboardCheck,
    HeartPulse,
    QrCode,
    Sparkles,
} from 'lucide-react';

const trackingSteps = [
    {
        title: 'Kedatangan',
        detail: 'Scan QR reservasi saat tiba di klinik.',
        icon: QrCode,
        status: 'Selesai',
        active: false,
    },
    {
        title: 'Pemeriksaan/Pengerjaan',
        detail: 'Tim mulai memeriksa atau merawat anabul.',
        icon: ClipboardCheck,
        status: 'Sedang berjalan',
        active: true,
    },
    {
        title: 'Pemulihan',
        detail: 'Anabul beristirahat sambil dipantau tim.',
        icon: HeartPulse,
        status: 'Berikutnya',
        active: false,
    },
    {
        title: 'Siap Penjemputan',
        detail: 'Kami memberi kabar saat anabul siap pulang.',
        icon: Sparkles,
        status: 'Berikutnya',
        active: false,
    },
];

export function LiveTrackingSection() {
    return (
        <section
            id="tracking"
            className="scroll-mt-24 bg-[#FFF5C7] px-4 py-16 sm:px-6 sm:py-20"
        >
            <div className="mx-auto max-w-7xl">
                <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-end">
                    <div>
                        <p className="text-sm font-bold text-emerald-800">
                            Kabar yang menenangkan
                        </p>
                        <h2 className="mt-2 max-w-lg text-3xl leading-tight font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                            Pantau Anabul Real-Time dari HP Anda
                        </h2>
                        <p className="mt-4 max-w-lg text-sm leading-6 text-slate-700 sm:text-base">
                            Ikuti setiap tahap perawatan, dari check-in sampai
                            waktunya pulang. Anda tahu apa yang sedang dilakukan
                            tim untuk anabul.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-end text-sm font-semibold text-slate-700">
                        <span className="flex size-9 items-center justify-center rounded-full bg-[#10B981] text-white">
                            <Check className="size-4" aria-hidden="true" />
                        </span>
                        Pembaruan status dalam satu alur
                    </div>
                </div>

                <ol className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {trackingSteps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <li className="h-full" key={step.title}>
                                <Card
                                    className={`relative h-full rounded-xl border bg-white p-5 shadow-sm ${
                                        step.active
                                            ? 'border-[#F59E0B] ring-1 ring-[#F59E0B]/30'
                                            : 'border-slate-200'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <span
                                            className={`flex size-11 items-center justify-center rounded-xl ${
                                                step.active
                                                    ? 'bg-amber-100 text-amber-800'
                                                    : index === 0
                                                      ? 'bg-emerald-100 text-emerald-800'
                                                      : 'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            <Icon
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <Badge
                                            className={`rounded-full border-0 px-2.5 py-1 text-xs font-semibold ${
                                                step.active
                                                    ? 'bg-[#F59E0B] text-slate-950 hover:bg-[#F59E0B]'
                                                    : index === 0
                                                      ? 'bg-[#10B981] text-white hover:bg-[#10B981]'
                                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-100'
                                            }`}
                                        >
                                            {step.status}
                                        </Badge>
                                    </div>
                                    <p className="mt-5 text-xs font-semibold text-slate-500">
                                        Langkah {index + 1}
                                    </p>
                                    <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-950">
                                        {step.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-slate-600">
                                        {step.detail}
                                    </p>
                                    {index < trackingSteps.length - 1 && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute top-10 -right-4.5 z-10 hidden h-px w-5 bg-emerald-300 xl:block"
                                        />
                                    )}
                                </Card>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}
