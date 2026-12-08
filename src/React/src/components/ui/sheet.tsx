import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { cn } from 'cn';
import * as React from 'react';

function Sheet({ ...props }: DialogPrimitive.Root.Props) {
    return <DialogPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetContent({
    className,
    children,
    ...props
}: DialogPrimitive.Popup.Props) {
    return (
        <DialogPrimitive.Portal>
            <DialogPrimitive.Backdrop
                className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm duration-300 supports-backdrop-filter:bg-slate-950/25 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
                data-slot="sheet-overlay"
            />
            <DialogPrimitive.Popup
                className={cn(
                    'fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-[#F8FAFC] text-slate-900 shadow-2xl duration-300 outline-none sm:max-w-lg data-open:animate-in data-open:slide-in-from-right data-closed:animate-out data-closed:slide-out-to-right',
                    className,
                )}
                data-slot="sheet-content"
                {...props}
            >
                {children}
            </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
    );
}

function SheetHeader({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            className={cn('flex flex-col gap-1.5', className)}
            data-slot="sheet-header"
            {...props}
        />
    );
}

function SheetTitle({ className, ...props }: DialogPrimitive.Title.Props) {
    return (
        <DialogPrimitive.Title
            className={cn(
                'text-lg font-extrabold tracking-tight text-slate-950',
                className,
            )}
            data-slot="sheet-title"
            {...props}
        />
    );
}

function SheetDescription({
    className,
    ...props
}: DialogPrimitive.Description.Props) {
    return (
        <DialogPrimitive.Description
            className={cn('text-sm leading-5 text-slate-600', className)}
            data-slot="sheet-description"
            {...props}
        />
    );
}

export { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle };
