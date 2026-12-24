import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages hosts this repository under /tes/.
  // Vercel and local hosting keep the normal root path.
  base: process.env.GITHUB_PAGES === 'true' ? '/tes/' : '/',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
