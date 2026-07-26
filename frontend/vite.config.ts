import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
// WHY VITE?
// Vite is a next-generation frontend build tool that provides extremely fast
// Hot Module Replacement (HMR) during development and optimized builds for production.
// It uses native ES modules in the browser during development — no bundling needed.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Allows importing from '@/components/...' instead of '../../components/...'
      // This makes imports cleaner and refactoring easier
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    // Proxy API calls to the backend during development
    // This avoids CORS issues in dev AND makes it easy to switch backend URLs
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
