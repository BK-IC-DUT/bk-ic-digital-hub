import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules')) {
              if (id.includes('react-router') || id.includes('/react/') || id.includes('/react-dom/')) {
                return 'vendor-react';
              }
              if (id.includes('motion') || id.includes('framer-motion')) {
                return 'vendor-motion';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('jsqr') || id.includes('qrcode') || id.includes('canvas-confetti')) {
                return 'vendor-qr-tools';
              }
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {
              ignored: [
                `${path.resolve(import.meta.dirname, '.aistudio')}/**`,
                `${path.resolve(import.meta.dirname, '.git')}/**`,
                `${path.resolve(import.meta.dirname, '.originals_imageAVT')}/**`,
                `${path.resolve(import.meta.dirname, 'dist')}/**`,
                `${path.resolve(import.meta.dirname, 'data')}/**`,
                `${path.resolve(import.meta.dirname, 'node_modules')}/**`,
                `${path.resolve(import.meta.dirname, 'public/imageAVT')}/**`,
              ],
            },
    },
  };
});
