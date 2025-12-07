import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Disable source maps in development mode
  css: {
    devSourcemap: false,
  },
  build: {
    outDir: 'public',  // Changed to output build files to public directory
    sourcemap: false,  // Disable source maps in production to hide source code
    minify: 'esbuild', // Minify code for production
    // Ensure PNG and other image formats are included in build
    assetsInclude: ['**/*.png', '**/*.jpg', '**/*.jpeg', '**/*.gif', '**/*.svg', '**/*.webp'],
  },
  // Public directory assets are served as-is
  publicDir: 'public',
  optimizeDeps: {
    exclude: ['lucide-react'],
    include: [
      '@mui/material',
      '@mui/material/styles',
      '@emotion/react',
      '@emotion/styled',
      '@mui/icons-material',
      '@mui/x-date-pickers',
    ],
  },
});
