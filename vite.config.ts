import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { spawn } from 'child_process';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'start-express-backend',
        configureServer() {
          console.log('✦ Spawning backend Express API server on port 3001...');
          const proc = spawn('npx', ['tsx', 'server.ts'], {
            stdio: 'inherit',
            shell: true,
            env: { ...process.env, PORT: '3001' }
          });
          process.on('exit', () => proc.kill());
        }
      }
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
        },
      },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {
        ignored: ['**/vyom-db.json', '**/uploads/**']
      },
    },
  };
});
