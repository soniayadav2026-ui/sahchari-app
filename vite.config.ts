import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Two builds from one codebase:
//  - `npm run build`           → normal web app for Vercel (real Google sign-in)
//  - `npm run build:artifact`  → one HTML file, demo mode, adapts to phone and laptop (web version)
//  - `npm run build:phone`     → one HTML file, demo mode, always the phone layout (phone version)
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'artifact' || mode === 'phone' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'artifact' ? 'dist-artifact' : mode === 'phone' ? 'dist-phone' : 'dist' },
}))
