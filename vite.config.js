import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/auth': { target: 'http://localhost:5001', changeOrigin: true },
      '/slots': { target: 'http://localhost:5001', changeOrigin: true },
      '/cars':  { target: 'http://localhost:5001', changeOrigin: true },
      '/records': { target: 'http://localhost:5001', changeOrigin: true },
      '/payments': { target: 'http://localhost:5001', changeOrigin: true },
      '/reports': { target: 'http://localhost:5001', changeOrigin: true },
    }
  }
})
