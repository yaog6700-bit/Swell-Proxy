import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// preserveSymlinks + usePolling ensure smooth dev/build on mapped drives (e.g. Z:\ Shared Folders)
// Relative base './' works seamlessly on localhost and GitHub Pages subpaths (/Swell-Proxy/).
export default defineConfig({
  base: './',
  resolve: {
    preserveSymlinks: true,
  },
  plugins: [react(), tailwindcss()],
  server: {
    port: 4321,
    strictPort: false,
    watch: {
      usePolling: true,
      interval: 300,
    },
  },
  preview: {
    port: 4321,
    strictPort: false,
  },
});
