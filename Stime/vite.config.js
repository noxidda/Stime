import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    hmr: {
      overlay: false,
    },
  },
  build: {
    rollupOptions: {
      output: {
        // This prevents crossorigin attributes
      }
    },
    // Disable module preload polyfill which adds crossorigin
    modulePreload: false,
  },
})