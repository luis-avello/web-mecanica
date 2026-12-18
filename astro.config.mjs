// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://mecanicaavello.cl',
  integrations: [
    sitemap({
      // /mantencion es una herramienta interna, no debe indexarse ni aparecer en el sitemap
      filter: (page) => !page.includes('/mantencion'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()]
  }
});