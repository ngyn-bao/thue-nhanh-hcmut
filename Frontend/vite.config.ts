import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const proxy = { '/robots.txt': 'http://127.0.0.1:4000', '/sitemap.xml': 'http://127.0.0.1:4000' };
export default defineConfig({
    plugins: [react()],
    server: { proxy },
    preview: { proxy }
});

