import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ command }) => ({
  // GitHub Pages project URL: https://<user>.github.io/trackr-sample/
  base: command === 'build' ? '/trackr-sample/' : '/',
  plugins: [react()],
  resolve: {
    alias: { '@': path.join(__dirname, 'src') },
  },
}));
