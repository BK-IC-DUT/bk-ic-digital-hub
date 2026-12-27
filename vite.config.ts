import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

const ROOT_DIR = path.resolve(import.meta.dirname);
const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const IGNORED_WATCH_PATTERNS = [
  '.aistudio',
  '.git',
  '.originals_imageAVT',
  'dist',
  'data',
  'node_modules',
  'public/imageAVT',
].map((relDir) => {
  const fullPath = path.join(ROOT_DIR, relDir).replace(/\\/g, '/');
  return new RegExp(`^${escapeRegex(fullPath)}(?:/|$)`);
});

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
              ignored: IGNORED_WATCH_PATTERNS,
            },
    },
  };
});
