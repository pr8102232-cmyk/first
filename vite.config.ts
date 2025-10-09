import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'public'  // Changed to output build files to public directory
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
