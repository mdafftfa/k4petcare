import { createInertiaApp } from '@inertiajs/react';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import './App.css';

const el = document.getElementById('app');
const initialPage = el?.dataset.page ? JSON.parse(el.dataset.page) : undefined;

createInertiaApp({
    page: initialPage,
    resolve: (name) => {
        const pages = import.meta.glob<{ default: ComponentType }>(
            './Pages/**/*.tsx',
            { eager: true },
        );
        const page = pages[`./Pages/${name}.tsx`];
        if (!page) {
            throw new Error(`Unknown Inertia page: ${name}`);
        }
        return page;
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});
