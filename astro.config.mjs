import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

const base = process.env.DEPLOY_BASE || '/';
export default defineConfig({
  output: 'static',
  base,
  site: 'https://arthurcarvalhofernandes.github.io',
  integrations: [react()],
  trailingSlash: 'always',
});
