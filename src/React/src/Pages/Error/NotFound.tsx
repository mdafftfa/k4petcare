import { Link } from '@inertiajs/react';

export default function NotFound() {
    return (
        <div className="flex min-h-svh items-center justify-center bg-background px-4 py-16 text-foreground">
            <div className="text-center">
                <h1 className="mb-4 text-6xl font-bold text-slate-900">404</h1>
                <h2 className="mb-4 text-2xl font-semibold text-slate-700">
                    Page Not Found
                </h2>
                <p className="mb-8 text-slate-600">
                    The page you&apos;re looking for doesn&apos;t exist.
                </p>
                <p className="mb-8 break-all text-slate-600">
                    {window.location.href}
                </p>
                <Link
                    className="inline-block rounded-lg bg-slate-900 px-4 py-2 font-medium text-white transition-colors hover:bg-slate-700"
                    href="/"
                >
                    Go Home
                </Link>
            </div>
        </div>
    );
}
