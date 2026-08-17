import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';

/**
 * SHELL (host) Vite config
 *
 * Port map:
 *   3001 → userhub-api    (Express + SQLite)
 *   5001 → remote-app     (Analytics MFE)
 *   5004 → modules/       (Role Management + Audit Log + User Profile)
 *
 * One proxy rule (/modules → 5004) handles both the initial remoteEntry.js
 * fetch AND all subsequent chunk fetches, because the modules project is
 * built with base:/modules/ so every chunk URL starts with /modules/assets/…
 */
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'shell',
      remotes: {
        analyticsApp: '/remote/assets/remoteEntry.js',
        modulesApp:   '/modules/assets/remoteEntry.js',
      },
      shared: {
        react:       { singleton: true, requiredVersion: '^18' },
        'react-dom': { singleton: true, requiredVersion: '^18' },
      },
    }),
  ],

  server: {
    host: '0.0.0.0',
    port: 5000,
    allowedHosts: true,
    proxy: {
      '/api':     { target: process.env.VITE_API_URL || 'http://localhost:3001', changeOrigin: true },
      '/remote':  { target: 'http://localhost:5001', changeOrigin: true, rewrite: p => p.replace(/^\/remote/, '') },
      '/modules': { target: 'http://localhost:5004', changeOrigin: true },
    },
  },

  build: {
    target: 'esnext',
    modulePreload: false,
  },
});
