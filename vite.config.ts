import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {getTelegramGroupStats} from './telegramGroupApi.js';

function telegramGroupApiPlugin(): Plugin {
  return {
    name: 'telegram-group-api',
    configureServer(server) {
      server.middlewares.use('/api/telegram-group', async (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        const payload = await getTelegramGroupStats();
        res.end(JSON.stringify(payload));
      });
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      telegramGroupApiPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          id: './',
          name: 'RSR',
          short_name: 'RSR',
          description: 'The Main Community Hub',
          theme_color: '#00f2fe',
          background_color: '#000000',
          display: 'standalone',
          start_url: './',
          scope: './',
          icons: [
            {
              src: './pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: './pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: './pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,mp3,woff,woff2}'],
          globIgnores: ['pwa-*.png'],
          dontCacheBustURLsMatching: /(?:^|\/)assets\/.*-[a-zA-Z0-9_-]{8}\./,
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          navigateFallbackDenylist: [/^\/api\//],
          runtimeCaching: [
            {
              urlPattern: /\/api\/telegram-group$/,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/telegram-group\.json(?:\?.*)?$/,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'telegram-snapshot-cache',
                expiration: {
                  maxEntries: 2,
                  maxAgeSeconds: 60 * 60 * 24,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/discord\.com\/api\/v9\/invites\/.*/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'discord-invite-cache',
                expiration: {
                  maxEntries: 5,
                  maxAgeSeconds: 60 * 60 * 24,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/cdn\.discordapp\.com\/icons\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'discord-icons-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        // Disable dev SW registration because Vite 8 + DISABLE_HMR=true throws SendBeforeConnectError
        // in @vite-plugin-pwa/pwa-entry-point-loaded; production builds generate full SW & manifest.
        devOptions: {
          enabled: false,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      open: false,
    },
    preview: {
      port: 3000,
      host: '0.0.0.0',
      allowedHosts: true as const,
      open: false,
    },
  };
});
