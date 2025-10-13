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
  define: {
    'import.meta.env.VITE_API_BASE_URL': JSON.stringify('http://localhost:3001'),
    'import.meta.env.VITE_AUTH0_DOMAIN': JSON.stringify('dev-app0lbs2pjcoxxuv.us.auth0.com'),
    'import.meta.env.VITE_AUTH0_CLIENT_ID': JSON.stringify('x2ginS1tSrJizlvIdyQLzeEfWfGFFbd9'),
    'import.meta.env.VITE_AUTH0_AUDIENCE': JSON.stringify('https://dev-app0lbs2pjcoxxuv.us.auth0.com/api/v2/'),
  },
});
