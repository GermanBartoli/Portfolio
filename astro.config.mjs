import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({ site: 'https://germanbartoli.pages.dev', output: 'static', integrations: [react()], vite: { build: { assetsInlineLimit: 0 } } });
