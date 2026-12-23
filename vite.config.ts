import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'copy-prompt-page',
      closeBundle() {
        const src = path.resolve(process.cwd(), 'prompt-page', 'index.html')
        const destDir = path.resolve(process.cwd(), 'dist', 'prompt-page')
        if (fs.existsSync(src)) {
          fs.mkdirSync(destDir, { recursive: true })
          fs.copyFileSync(src, path.join(destDir, 'index.html'))
        }
      },
    },
  ],
})
