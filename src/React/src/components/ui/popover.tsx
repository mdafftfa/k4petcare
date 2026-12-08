import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import { cn } from 'cn';

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
    return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
    return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverClose({ ...props }: PopoverPrimitive.Close.Props) {
    return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

function PopoverContent({
    className,
    children,
    backdropClassName,
    side = 'bottom',
    align = 'end',
    sideOffset = 10,
    ...props
}: PopoverPrimitive.Popup.Props & {
    backdropClassName?: string;
    side?: PopoverPrimitive.Positioner.Props['side'];
    align?: PopoverPrimitive.Positioner.Props['align'];
    sideOffset?: number;
}) {
    return (
        <PopoverPrimitive.Portal>
            <PopoverPrimitive.Backdrop
                className={cn(
                    'fixed inset-0 z-40 bg-[#F3F4F6]/60 backdrop-blur-sm data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0',
                    backdropClassName,
                )}
                data-slot="popover-backdrop"
            />
            <PopoverPrimitive.Positioner
                align={align}
                className="z-50 outline-none"
                data-slot="popover-positioner"
                side={side}
                sideOffset={sideOffset}
            >
                <PopoverPrimitive.Popup
                    className={cn(
                        'origin-(--transform-origin) rounded-xl bg-white text-slate-900 shadow-xl ring-1 ring-slate-900/10 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
                        className,
                    )}
                    data-slot="popover-content"
                    {...props}
                >
                    {children}
                </PopoverPrimitive.Popup>
            </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
    );
}

export { Popover, PopoverClose, PopoverContent, PopoverTrigger };
