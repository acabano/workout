import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      define: {
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      base: '/workout/',
      build: {
        // Aumenta il limite di warning per i chunk
        chunkSizeWarningLimit: 1000,
        rollupOptions: {
          output: {
            // Divide il codice in chunk più piccoli
            manualChunks: {
              vendor: ['react', 'react-dom'],
              router: ['react-router-dom'],
              charts: ['recharts']
            }
          }
        }
      }
    };
});
