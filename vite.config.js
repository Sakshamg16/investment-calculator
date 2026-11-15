import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Authorize only this exact analytics bootstrap, without enabling arbitrary inline scripts.
const analyticsBootstrap = readFileSync(new URL('./index.html', import.meta.url), 'utf8').match(
  /<script id="analytics-bootstrap">([\s\S]*?)<\/script>/
)?.[1];
if (!analyticsBootstrap) throw new Error('Analytics bootstrap is missing from index.html');
const analyticsHash = createHash('sha256').update(analyticsBootstrap).digest('base64');

// React/Chart.js need inline styles; the Google origins support Analytics without Ads.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${analyticsHash}' https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.googletagmanager.com https://*.google-analytics.com",
  "font-src 'self'",
  'connect-src https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com',
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');
const securityHeaders = {
  'Content-Security-Policy': `${contentSecurityPolicy}; frame-ancestors 'none'`,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
};

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'production-security',
      // Development needs Vite's inline refresh preamble and WebSocket connection.
      apply: 'build',
      transformIndexHtml() {
        return [
          {
            tag: 'meta',
            attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy },
            injectTo: 'head-prepend',
          },
        ];
      },
      generateBundle() {
        // Netlify and Cloudflare Pages read this; other hosts need equivalent headers.
        this.emitFile({
          type: 'asset',
          fileName: '_headers',
          source: `/*\n${Object.entries(securityHeaders)
            .map(([name, value]) => `  ${name}: ${value}`)
            .join('\n')}\n\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`,
        });
      },
    },
  ],
  preview: { headers: securityHeaders },
});
