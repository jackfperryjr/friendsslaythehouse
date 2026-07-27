import { defineConfig } from 'vite';

// Served from the root of a custom domain (house.friendsslay.com, set as the
// Pages custom domain in the repo settings), so the base path is just '/'.
//
// It is *not* '/friendsslaythehouse/': that is only right for a bare project
// site at jackfperryjr.github.io/friendsslaythehouse/, and once a custom
// domain is attached GitHub redirects that URL to the domain root and drops
// the repo prefix — leaving every prefixed asset URL 404ing. If the custom
// domain is ever removed, this has to go back to '/friendsslaythehouse/'.
export default defineConfig({
  root: '.',
  publicDir: 'public',
  base: '/',
  server: {
    port: 5173,
  },
});
