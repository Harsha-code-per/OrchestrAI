// Build: the React client goes to dist/client with hashed assets; the server is a separate SSR bundle (see package.json "build").
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const DEV_API_PORT = 8080;

export default defineConfig({
  root: 'src/client',
  publicDir: 'public',
  plugins: [react()],
  build: {
    outDir: '../../dist/client',
    emptyOutDir: true,
    target: 'es2022',
    // Never inline assets as data: URIs: the CSP allows fonts and images from 'self' only.
    assetsInlineLimit: 0,
  },
  server: {
    proxy: { '/api': `http://localhost:${String(DEV_API_PORT)}` },
  },
});
