import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In Docker the API is reachable as http://server:5000; on the host it's localhost.
const proxyTarget = process.env.VITE_PROXY_TARGET || 'http://localhost:1050';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, // bind 0.0.0.0 so it works inside a container too
    proxy: {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
