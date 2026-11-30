import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative paths, so the built app works in GitHub Pages' sub-folder (/Marcela-s-Closet-/).
  base: './',
  plugins: [react(), tailwindcss()],
  // Two pages from the same code: Marce's (the main page) and Silmara's (silmara/), each with
  // its own icon, colors and closet (src/profiles/).
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        silmara: 'silmara/index.html',
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
})
