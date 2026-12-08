import Link from '@/lib/link';
import { ArrowRight, PawPrint, type LucideIcon } from 'lucide-react';

import { Button } from '@/admin-ui/button';
import { cn } from '@/lib/utils';

type EmptyStateAction =
    | {
          label: string;
          href: string;
          onClick?: never;
      }
    | {
          label: string;
          onClick: () => void;
          href?: never;
      };

export type EmployeeEmptyStateProps = {
    title: string;
    description: string;
    action?: EmptyStateAction;
    icon?: LucideIcon;
    className?: string;
};

export function EmployeeEmptyState({
    title,
    description,
    action,
    icon: Icon = PawPrint,
    className,
}: EmployeeEmptyStateProps) {
    return (
        <section
            aria-labelledby="employee-empty-state-title"
            className={cn(
                'flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center sm:px-8',
                className,
            )}
        >
            <div
                aria-hidden="true"
                className="relative mb-5 flex size-20 items-center justify-center"
            >
                <span className="absolute inset-0 rounded-full bg-emerald-50" />
                <span className="absolute top-1 -right-0.5 size-4 rounded-full bg-amber-200/80" />
                <span className="absolute bottom-1 left-0 size-2.5 rounded-full bg-sky-200/80" />
                <span className="relative flex size-12 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm ring-1 ring-emerald-100">
                    <Icon className="size-6" aria-hidden="true" />
                </span>
            </div>

            <h2
                id="employee-empty-state-title"
                className="max-w-lg text-base font-extrabold text-slate-900 sm:text-lg"
            >
                {title}
            </h2>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">
                {description}
            </p>

            {action ? (
                action.href ? (
                    <Button
                        render={<Link href={action.href} />}
                        className="mt-5 gap-2 bg-[#10B981] text-white hover:bg-emerald-600"
                    >
                        {action.label}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                ) : (
                    <Button
                        type="button"
                        onClick={action.onClick}
                        className="mt-5 gap-2 bg-[#10B981] text-white hover:bg-emerald-600"
                    >
                        {action.label}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                )
            ) : null}
        </section>
    );
}

export default EmployeeEmptyState;
