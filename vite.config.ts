import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react')) {
            return 'vendor-react';
          }
          if (
            id.includes('/src/data/bankExpansionsFoodEveryday') ||
            id.includes('/src/data/bankExpansionsGamesSportsHist') ||
            id.includes('/src/data/bankExpansionsMediaMusic') ||
            id.includes('/src/data/bankExpansionsNatureSciGeo') ||
            id.includes('/src/data/universalBranchExpansions') ||
            id.includes('/src/data/bankExpansions')
          ) {
            return 'data-expansions';
          }
          if (id.includes('/src/data/curatedBank')) {
            return 'data-curated';
          }
          if (
            id.includes('/src/data/knowledge') ||
            id.includes('/src/data/proceduralPrompts')
          ) {
            return 'data-knowledge';
          }
          return undefined;
        },
      },
    },
  },
});
