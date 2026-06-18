import { defineConfig } from 'vite';

// GitHub Pages serves project sites from /<repo-name>/, so the build run by
// the deploy workflow needs that as its base path. Local dev/build stays at
// the root unless GITHUB_PAGES is set (see .github/workflows/deploy.yml).
export default defineConfig({
  root: '.',
  publicDir: 'public',
  base: process.env.GITHUB_PAGES ? '/friendsslaythehouse/' : '/',
  server: {
    port: 5173,
  },
});
