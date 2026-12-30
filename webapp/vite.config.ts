import { mkdirSync,copyFileSync } from "node:fs"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Serve worker, engine and language data from this origin in dev and production.
const ocr=path.join(__dirname,"public/ocr")
mkdirSync(ocr,{recursive:true})
for(const file of ["tesseract.js/dist/worker.min.js","tesseract.js-core/tesseract-core-lstm.wasm.js","tesseract.js-core/tesseract-core-simd-lstm.wasm.js",...["ces","eng"].map(lang=>`@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`)]){
 copyFileSync(path.join(__dirname,"node_modules",file),path.join(ocr,path.basename(file)))
}

function vendorChunk(id: string): string | undefined {
  if (!id.includes('node_modules')) return undefined;
  if (id.includes('/react-dom/') || id.includes('/node_modules/react/') || id.includes('/scheduler/') || id.includes('/react-router')) return 'vendor-react';
  if (id.includes('recharts') || id.includes('d3-')) return 'vendor-recharts';
  if (id.includes('framer-motion')) return 'vendor-motion';
  if (id.includes('zustand') || id.includes('clsx')) return 'vendor-data';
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
