import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages hosts this repository under /tes/. Vercel/local use /.
  // The lab content and every SVG animation are bundled into the React app.
  base: process.env.GITHUB_PAGES === 'true' ? '/tes/' : '/',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
