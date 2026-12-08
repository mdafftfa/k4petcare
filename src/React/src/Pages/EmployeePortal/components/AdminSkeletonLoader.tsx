import { cn } from '@/lib/utils';

export type AdminSkeletonVariant =
    'table' | 'metrics' | 'pos-catalog' | 'kanban';

export type AdminSkeletonLoaderProps = {
    variant: AdminSkeletonVariant;
    rows?: number;
    columns?: number;
    cards?: number;
    className?: string;
    label?: string;
};

function SkeletonBlock({ className }: { className?: string }) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-md bg-slate-200/80',
                className,
            )}
        />
    );
}

function TableSkeleton({ rows, columns }: { rows: number; columns: number }) {
    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4">
            <div
                className="grid gap-4 border-b border-slate-100 pb-3"
                style={{
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                }}
            >
                {Array.from({ length: columns }, (_, index) => (
                    <SkeletonBlock
                        key={`heading-${index}`}
                        className={cn('h-3', index === 0 ? 'w-3/4' : 'w-1/2')}
                    />
                ))}
            </div>
            <div className="divide-y divide-slate-100">
                {Array.from({ length: rows }, (_, row) => (
                    <div
                        key={`row-${row}`}
                        className="grid items-center gap-4 py-4"
                        style={{
                            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                        }}
                    >
                        {Array.from({ length: columns }, (_, column) => (
                            <SkeletonBlock
                                key={`cell-${row}-${column}`}
                                className={cn(
                                    'h-3',
                                    column === 0
                                        ? 'w-4/5'
                                        : column === columns - 1
                                          ? 'ml-auto w-2/3'
                                          : 'w-3/5',
                                )}
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

function MetricsSkeleton({ cards }: { cards: number }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: cards }, (_, index) => (
                <div
                    key={`metric-${index}`}
                    className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
                >
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-3">
                            <SkeletonBlock className="h-3 w-2/3" />
                            <SkeletonBlock className="h-7 w-1/2" />
                        </div>
                        <SkeletonBlock className="size-10 shrink-0 rounded-xl" />
                    </div>
                    <SkeletonBlock className="mt-4 h-3 w-3/4" />
                </div>
            ))}
        </div>
    );
}

function PosCatalogSkeleton({ cards }: { cards: number }) {
    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: cards }, (_, index) => (
                <div
                    key={`catalog-${index}`}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3"
                >
                    <SkeletonBlock className="aspect-square w-full rounded-lg" />
                    <SkeletonBlock className="mt-3 h-3 w-4/5" />
                    <SkeletonBlock className="mt-2 h-3 w-1/2" />
                    <div className="mt-3 flex items-center justify-between gap-2">
                        <SkeletonBlock className="h-4 w-2/5" />
                        <SkeletonBlock className="size-8 rounded-lg" />
                    </div>
                </div>
            ))}
        </div>
    );
}

function KanbanSkeleton({
    columns,
    cards,
}: {
    columns: number;
    cards: number;
}) {
    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: columns }, (_, column) => (
                <section
                    key={`kanban-column-${column}`}
                    className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/80 p-3"
                >
                    <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-200/70 pb-3">
                        <SkeletonBlock className="h-4 w-2/5" />
                        <SkeletonBlock className="size-6 rounded-full" />
                    </div>
                    <div className="space-y-3">
                        {Array.from({ length: cards }, (_, card) => (
                            <article
                                key={`kanban-card-${column}-${card}`}
                                className="rounded-xl border border-slate-200 bg-white p-3.5"
                            >
                                <div className="flex items-start gap-3">
                                    <SkeletonBlock className="size-12 shrink-0 rounded-xl" />
                                    <div className="min-w-0 flex-1 space-y-2">
                                        <SkeletonBlock className="h-3.5 w-3/5" />
                                        <SkeletonBlock className="h-3 w-4/5" />
                                    </div>
                                </div>
                                <SkeletonBlock className="mt-3 h-8 w-full rounded-lg" />
                                <SkeletonBlock className="mt-3 h-3 w-2/3" />
                            </article>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}

function normalizeCount(value: number | undefined, fallback: number) {
    if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
    return Math.min(20, Math.max(1, Math.floor(value)));
}

export function AdminSkeletonLoader({
    variant,
    rows,
    columns,
    cards,
    className,
    label,
}: AdminSkeletonLoaderProps) {
    const rowCount = normalizeCount(rows, 5);
    const columnCount = normalizeCount(columns, variant === 'kanban' ? 3 : 5);
    const cardCount = normalizeCount(cards, variant === 'kanban' ? 2 : 8);

    const content = {
        table: <TableSkeleton rows={rowCount} columns={columnCount} />,
        metrics: <MetricsSkeleton cards={normalizeCount(cards, 4)} />,
        'pos-catalog': <PosCatalogSkeleton cards={cardCount} />,
        kanban: <KanbanSkeleton columns={columnCount} cards={cardCount} />,
    }[variant];

    return (
        <div
            role="status"
            aria-live="polite"
            aria-label={label ?? 'Memuat data'}
            className={cn('w-full', className)}
        >
            <span className="sr-only">{label ?? 'Memuat data...'}</span>
            <div aria-hidden="true">{content}</div>
        </div>
    );
}

export default AdminSkeletonLoader;
