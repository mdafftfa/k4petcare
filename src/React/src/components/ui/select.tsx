import { cn } from 'cn';
import * as React from 'react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    onValueChange?: (value: string) => void;
}

function Select({ className, children, onValueChange, ...props }: SelectProps) {
    return (
        <select
            className={cn(
                'flex h-10 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground shadow-none ring-offset-background transition-colors',
                'focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:outline-none',
                'disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60',
                className,
            )}
            onChange={(event) => {
                props.onChange?.(event);
                onValueChange?.(event.target.value);
            }}
            {...props}
        >
            {children}
        </select>
    );
}

function SelectTrigger({
    children,
    className,
}: {
    children?: React.ReactNode;
    className?: string;
}) {
    return <span className={className}>{children}</span>;
}

function SelectValue({ placeholder }: { placeholder?: string }) {
    return placeholder ? (
        <option value="" disabled>
            {placeholder}
        </option>
    ) : null;
}

function SelectContent({ children }: { children?: React.ReactNode }) {
    return <>{children}</>;
}

function SelectItem({
    value,
    children,
}: {
    value: string;
    children: React.ReactNode;
}) {
    return <option value={value}>{children}</option>;
}

Select.displayName = 'Select';

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };
