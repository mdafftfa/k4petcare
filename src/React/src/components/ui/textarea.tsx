import { cn } from 'cn';
import * as React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

function Textarea({ className, ...props }: TextareaProps) {
    return (
        <textarea
            className={cn(
                'flex min-h-24 w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground shadow-none ring-offset-background transition-colors',
                'placeholder:text-muted-foreground',
                'focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:outline-none',
                'disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60',
                className,
            )}
            {...props}
        />
    );
}

Textarea.displayName = 'Textarea';

export { Textarea };
