/**
 * IsleTale: Vite config.
 *
 * Build settings and the PWA: manifest, icons, and the precached app. DEPLOY_BASE sets the base
 * path, such as /isletale/ on GitHub Pages.
 */

import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import type { Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

// --- Content-Security-Policy ---
/**
 * What the app may load: only its own files. Images may also be data: and blob: URLs, for the
 * pictures and story files it makes in the browser, and Vite inlines the smallest fonts as data:
 * URLs. The plugin below adds any inline script's hash to script-src.
 */
const POLICY: Record<string, string[]> = {
  "default-src": ["'self'"],
  "script-src": ["'self'"],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "blob:"],
  "font-src": ["'self'", "data:"],
  "connect-src": ["'self'"],
  "worker-src": ["'self'"],
  "manifest-src": ["'self'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
};

/**
 * Adds the policy as a meta tag to the built page. script-src allows the site's own files and, by its
 * SHA-256 hash, any inline script the page keeps, so changing one cannot break the page.
 * Only in the build: the dev server injects scripts of its own for live reload.
 */
function contentSecurityPolicy(): Plugin {
  return {
    name: "content-security-policy",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
          ([, code]) =>
            `'sha256-${createHash("sha256").update(code!).digest("base64")}'`,
        );
        const policy = Object.entries({
          ...POLICY,
          "script-src": [...POLICY["script-src"]!, ...hashes],
        })
          .map(([name, sources]) => [name, ...sources].join(" "))
          .join("; ");
        return html.replace(
          '<meta charset="UTF-8" />',
          `$&\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`,
        );
      },
    },
  };
}

export default defineConfig({
  base: process.env.DEPLOY_BASE || "/",
  plugins: [
    react(),
    contentSecurityPolicy(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      includeAssets: [
        "favicon.svg",
        "favicon.ico",
        "apple-touch-icon.png",
        "brand/*.svg",
      ],
      manifest: {
        id: "./",
        name: "IsleTale - Build a world. Tell your story.",
        short_name: "IsleTale",
        description:
          "Build a little 3D island, write branching conversations, puzzles, and endings, then play your story.",
        theme_color: "#d3e3df",
        background_color: "#edf3e6",
        display: "standalone",
        start_url: "./",
        scope: "./",
        icons: [
          {
            src: "web-app-manifest-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "web-app-manifest-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "web-app-manifest-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2,ico}"],
        // Only the Latin font files are needed offline. Other scripts fall back to system fonts.
        globIgnores: [
          "**/*-{cyrillic,cyrillic-ext,greek,latin-ext,vietnamese}-*.woff2",
        ],
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
        navigateFallback: "index.html",
        // Files opened directly, such as sitemap.xml, come from the server, not the app shell.
        navigateFallbackDenylist: [/\/[^/?]+\.[^/?]+$/],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    target: "es2022",
    sourcemap: false,
    // Three.js alone is about 600 kB. It loads lazily with the 3D world, after the page appears.
    chunkSizeWarningLimit: 700,
  },
  // Vitest reads this file too. Component tests opt into a simulated browser per file.
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    environment: "node",
    restoreMocks: true,
    setupFiles: ["tests/setup.ts"],
  },
});
