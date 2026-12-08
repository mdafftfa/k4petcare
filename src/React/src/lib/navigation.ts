import { router, usePage } from '@inertiajs/react';

function splitUrl(url: string) {
    const hashIndex = url.indexOf('#');
    const withoutHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
    const queryIndex = withoutHash.indexOf('?');

    return {
        pathname:
            queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex),
        search: queryIndex === -1 ? '' : withoutHash.slice(queryIndex + 1),
    };
}

export function useRouter() {
    return {
        push: (url: string) => router.visit(url),
        replace: (url: string) => router.visit(url, { replace: true }),
        back: () => window.history.back(),
        forward: () => window.history.forward(),
        refresh: () => router.reload(),
        prefetch: (_url: string) => {},
    };
}

export function usePathname() {
    return splitUrl(usePage().url).pathname;
}

export function useSearchParams() {
    return new URLSearchParams(splitUrl(usePage().url).search);
}
