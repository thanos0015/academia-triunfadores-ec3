import { defineConfig } from 'vite';

export default defineConfig({
  base: '/gestion/',
  publicDir: false,
  server: { proxy: { '/api': 'http://localhost:3001' } },
  build: { outDir: 'dist', emptyOutDir: true }
});
