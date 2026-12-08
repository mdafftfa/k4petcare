import { Link as InertiaLink } from '@inertiajs/react';
import type { AnchorHTMLAttributes, ComponentProps, ReactNode } from 'react';

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    href: string;
    children?: ReactNode;
};

function isPlainAnchor(href: string) {
    return (
        /^[a-z][a-z0-9+.-]*:/i.test(href) ||
        href.startsWith('//') ||
        href.includes('#')
    );
}

export default function Link({ href, children, ...rest }: LinkProps) {
    if (isPlainAnchor(href)) {
        return (
            <a href={href} {...rest}>
                {children}
            </a>
        );
    }

    return (
        <InertiaLink
            href={href}
            {...(rest as ComponentProps<typeof InertiaLink>)}
        >
            {children}
        </InertiaLink>
    );
}
