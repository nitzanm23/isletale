/**
 * IsleTale: build check.
 *
 * Runs after "vite build" (npm run build) and fails the build if the app shell, brand assets, the
 * island picture, fonts, manifest, or service worker are missing from dist/, if the 3D code is no
 * longer loaded separately from the page, if the service worker would answer sitemap.xml, or if
 * the Content-Security-Policy would block an inline script.
 */

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";

/** @typedef {{ purpose?: string }} ManifestIcon */

// --- Static files ---
const required = [
  "index.html",
  "manifest.webmanifest",
  "sw.js",
  "favicon.svg",
  "favicon.ico",
  "apple-touch-icon.png",
  "web-app-manifest-192x192.png",
  "web-app-manifest-512x512.png",
  "web-app-manifest-maskable-512x512.png",
  "og-image.jpg",
  "island.webp",
  "island-mobile.webp",
  "sitemap.xml",
  "brand/logo.svg",
  "brand/mark.svg",
  "brand/logo-dark.svg",
];

for (const file of required)
  assert.ok(existsSync(`dist/${file}`), `Missing build asset: ${file}`);

// --- Install manifest and page head ---
const manifest = JSON.parse(readFileSync("dist/manifest.webmanifest", "utf8"));
assert.equal(
  manifest.display,
  "standalone",
  "The app must install as standalone",
);
assert.ok(
  manifest.icons.some(
    (/** @type {ManifestIcon} */ icon) => icon.purpose === "maskable",
  ),
  "The manifest needs a maskable icon",
);

const html = readFileSync("dist/index.html", "utf8");
assert.ok(html.includes("og:image"), "index.html lost its social preview");
assert.ok(
  html.includes("manifest.webmanifest"),
  "index.html lost its manifest link",
);

// --- Content-Security-Policy ---
// Every inline script must be allowed by its hash, and no inline script may run without one.
const policy = html.match(
  /http-equiv="Content-Security-Policy" content="([^"]+)"/,
)?.[1];
assert.ok(policy, "index.html lost its Content-Security-Policy");
assert.doesNotMatch(policy, /'unsafe-eval'|script-src[^;]*'unsafe-inline'/);
for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  const hash = createHash("sha256")
    .update(code ?? "")
    .digest("base64");
  assert.ok(
    policy.includes(`'sha256-${hash}'`),
    "The Content-Security-Policy does not allow an inline script",
  );
}

// --- Service worker ---
// The app shell answers page addresses only. Files like sitemap.xml must come from the server.
assert.ok(
  readFileSync("dist/sw.js", "utf8").includes("denylist"),
  "The service worker would answer sitemap.xml with the app shell",
);

// --- Scripts ---
// The 3D world loads lazily: the script index.html starts with must not contain Three.js.
const assets = readdirSync("dist/assets");
const entry = html.match(/src="[^"]*\/assets\/(index-[^"]+\.js)"/)?.[1];
assert.ok(entry, "index.html lost its entry script");
assert.ok(
  !readFileSync(`dist/assets/${entry}`, "utf8").includes("WebGLRenderer"),
  "Three.js is bundled into the entry script. The world should load lazily",
);

// --- Fonts ---
// DM Sans and DM Serif Display are bundled from Fontsource. Without them the app falls back to
// system fonts.
for (const font of ["dm-sans-latin-", "dm-serif-display-latin-"])
  assert.ok(
    assets.some((file) => file.startsWith(font) && file.endsWith(".woff2")),
    `A font is missing from the build: ${font}`,
  );

console.log(
  "Build verified: application shell, Content-Security-Policy, brand assets, island picture, fonts, lazy 3D world, manifest, and service worker.",
);
