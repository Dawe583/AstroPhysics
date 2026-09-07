import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfigWithPlugins()

function defineConfigWithPlugins() {
  return {
    plugins: [react(), tailwindcss()],
    base: '/',
    resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
    build: { outDir: 'dist', sourcemap: false },
    server: { port: 5173 },
  }
}
