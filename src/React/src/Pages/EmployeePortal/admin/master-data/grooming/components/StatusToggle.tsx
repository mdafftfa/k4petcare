import { cn } from '@/lib/utils';

export function StatusToggle({
    active,
    label,
    onToggle,
}: {
    active: boolean;
    label: string;
    onToggle: () => void;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label={`${active ? 'Nonaktifkan' : 'Aktifkan'} ${label}`}
            onClick={onToggle}
            className="group inline-flex items-center gap-2 rounded-lg p-1 transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:outline-none"
        >
            <span
                aria-hidden="true"
                className={cn(
                    'relative flex h-5 w-9 shrink-0 items-center rounded-full transition-colors',
                    active ? 'bg-[#10B981]' : 'bg-slate-300',
                )}
            >
                <span
                    className={cn(
                        'absolute size-4 rounded-full bg-white shadow-sm transition-transform',
                        active ? 'translate-x-[1.125rem]' : 'translate-x-0.5',
                    )}
                />
            </span>
            <span
                className={cn(
                    'text-xs font-semibold',
                    active ? 'text-emerald-700' : 'text-slate-500',
                )}
            >
                {active ? 'Aktif' : 'Nonaktif'}
            </span>
        </button>
    );
}
