import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/valuuttavahti/',
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/frankfurter': {
        target: 'https://api.frankfurter.dev/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/frankfurter/, ''),
      },
    },
  },
})