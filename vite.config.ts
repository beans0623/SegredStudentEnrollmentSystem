import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative paths let the site work under any GitHub Pages repository name.
  base: './',
  plugins: [react(), tailwindcss()],
})
