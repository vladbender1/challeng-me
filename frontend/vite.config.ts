import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Все запросы на /api уходят на бэкенд. Браузер думает, что это тот же origin,
    // поэтому CORS пока не нужен (разберём его на этапе 6).
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
