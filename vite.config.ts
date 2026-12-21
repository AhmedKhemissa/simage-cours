import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': decodeURIComponent(new URL('./src', import.meta.url).pathname),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/katex')) return 'katex';
          if (id.includes('node_modules/lucide-react')) return 'icons';
          if (id.includes('node_modules/react')) return 'react';
          if (id.includes('/src/data/chapters/')) return 'data-chapters';
          if (id.includes('/src/data/quizzes/')) return 'data-quizzes';
          if (id.includes('/src/data/exercises/')) return 'data-exercises';
          if (id.includes('/src/data/formulas/')) return 'data-formulas';
          return undefined;
        },
      },
    },
  },
});
