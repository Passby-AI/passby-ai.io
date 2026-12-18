// @ts-check
import { defineConfig } from 'astro/config';
import publishingIntegration from './scripts/search-integration.mjs';
import { obsidianDev } from './scripts/obsidian/dev.ts';
import { site, base } from './scripts/deployment.mjs';

export default defineConfig({
  output: 'static',
  site,
  base,
  trailingSlash: 'always',
  integrations: [obsidianDev(), publishingIntegration()],
  // Keep Unicode-range font files external so the browser can load them lazily.
  vite: { build: { assetsInlineLimit: 0 } },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },
});
