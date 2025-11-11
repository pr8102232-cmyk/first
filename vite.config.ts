import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(() => {
  // Only use hardcoded values when USE_HARDCODED_VARS is set (for npm run dev)
  // Otherwise, use .env file (for npm start)
  const useHardcoded = process.env.USE_HARDCODED_VARS === 'true';
  
  const config: any = {
    plugins: [react()],
    // Disable source maps in development mode
    css: {
      devSourcemap: false,
    },
    build: {
      outDir: 'public',  // Changed to output build files to public directory
      sourcemap: false,  // Disable source maps in production to hide source code
      minify: 'esbuild', // Minify code for production
    },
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
  };

  // Only add define block when using hardcoded values (npm run dev)
  if (useHardcoded) {
    config.define = {
      'import.meta.env.VITE_API_BASE_URL': JSON.stringify('https://firststep-backend-czn5.onrender.com'),
      'import.meta.env.VITE_AUTH0_DOMAIN': JSON.stringify('dev-88if81s7lx6zami7.us.auth0.com'),
      'import.meta.env.VITE_AUTH0_CLIENT_ID': JSON.stringify('ha56Xn897buHZ614OaYyejk5gEGkWZWo'),
      'import.meta.env.VITE_AUTH0_AUDIENCE': JSON.stringify('https://dev-88if81s7lx6zami7.us.auth0.com/api/v2/'),
    };
  }

  return config;
});
