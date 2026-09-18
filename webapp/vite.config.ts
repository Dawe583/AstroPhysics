import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function vendorChunk(id: string): string | undefined {
  if (id.includes('node_modules')) {
    if (id.includes('/react-dom/') || id.includes('/react-router')) return 'vendor-react';
    if (id.includes('/node_modules/react/') || id.includes('/node_modules/scheduler/')) return 'vendor-react';
    if (id.includes('recharts') || id.includes('d3-')) return 'vendor-recharts';
    if (id.includes('framer-motion')) return 'vendor-motion';
    if (id.includes('@phosphor-icons')) return 'vendor-phosphor';
    if (id.includes('react-day-picker')) return 'vendor-calendar';
    if (id.includes('@tanstack') || id.includes('date-fns') || id.includes('zustand') || id.includes('clsx')) return 'vendor-data';
  }
  return undefined;
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        manualChunks: vendorChunk,
      },
    },
  },
  server: {
    port: 5173,
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
})
