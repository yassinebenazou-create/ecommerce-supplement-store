import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // needed for the Docker Container port mapping to work
    strictPort: false, // Allow fallback to next available port if 3000 is in use
    port: 3000,
    proxy: {
      '/api': {
        // API_HOST is used when running on docker
        target: process.env.API_HOST || 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        // API_HOST is used when running on docker
        target: process.env.API_HOST || 'http://localhost:5000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: process.env.API_HOST || 'http://localhost:5000',
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
