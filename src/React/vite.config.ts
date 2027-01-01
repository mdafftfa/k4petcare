import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import inertiacore from '@inertiacore/vite-plugin';
import inertia from '@inertiajs/vite';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
    root: import.meta.dirname,
    envDir: path.resolve(import.meta.dirname, '../..'),
    server: {
        host: 'localhost',
        port: 5173,
        cors: true,
        origin: 'http://localhost:5173',
    },
    plugins: [
        tailwindcss(),
        inertiacore({
            input: ['src/App.tsx'],
            publicDirectory: '../Web/wwwroot',
            refresh: true,
        }),
        inertia({
            ssr: false,
        }),
        react(),
    ],
    resolve: {
        alias: {
            '@': path.resolve(import.meta.dirname, 'src'),
        },
    },
    build: {
        outDir: path.resolve(import.meta.dirname, '../Web/wwwroot/build'),
        emptyOutDir: true,
    },
});
