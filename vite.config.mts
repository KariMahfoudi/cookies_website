import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { createApi } from './server/api.mjs';

export default defineConfig({
  plugins: [
    tailwindcss(),
    {
      name: 'crave-catalog-api',
      configureServer(server) { server.middlewares.use(createApi()); },
      configurePreviewServer(server) { server.middlewares.use(createApi()); },
    },
  ],
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**'] } },
});
