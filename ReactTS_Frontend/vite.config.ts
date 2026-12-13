import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import type { Plugin } from "vite";

const localDev = process.env.VITE_SQLITE_LOCAL_DEV === "true";

// Registered only in the explicit localhost Vite development server.
// Never included in the production frontend or served by Nginx.
function localhostReset(): Plugin {
  return {
    name: "techcockpit-localhost-reset",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== "/__techcockpit_reset") return next();
        const site = req.headers["sec-fetch-site"];
        if (req.method !== "GET" || req.headers.host !== "localhost:5173" ||
            site === "cross-site" || site === "same-site") {
          res.statusCode = 403;
          res.end("Local browser reset only");
          return;
        }
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        // Do not clear cookies: localhost cookies can be shared across ports.
        // Storage and cache are scoped to the localhost development origin.
        res.setHeader("Clear-Site-Data", '"cache", "storage"');
        res.setHeader("X-TechCockpit-Local-Reset", "1");
        res.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'");
        res.end(`<!doctype html><html lang="en"><meta charset="utf-8">
<title>Tech Cockpit local reset</title>
<h1>Refreshing Tech Cockpit</h1><p id="status">Clearing local preview cache…</p>
<a href="/">Open Tech Cockpit</a>
<script>
(async () => {
  // Fallback for browsers that do not implement Clear-Site-Data on localhost.
  try { localStorage.clear(); } catch {}
  try { sessionStorage.clear(); } catch {}
  try {
    if (navigator.serviceWorker) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.allSettled(registrations.map(r => r.unregister()));
    }
  } catch {}
  try {
    if (window.caches) {
      const names = await caches.keys();
      await Promise.allSettled(names.map(n => caches.delete(n)));
    }
  } catch {}
  location.replace('/?fresh=' + Date.now());
})();
</script></html>`);
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), ...(localDev ? [localhostReset()] : [])],
  server: {
    // Same-origin API calls in development; the backend listens on 3000.
    proxy: { "/api": localDev ? {
      target: "http://127.0.0.1:3000",
      // The local backend requires the browser-facing Host, not the TCP target.
      // Do not rewrite Origin or Fetch Metadata: the backend validates both.
      changeOrigin: false,
      configure(proxy) {
        proxy.on("proxyReq", (outgoing, incoming) => {
          if (incoming.headers.host) outgoing.setHeader("Host", incoming.headers.host);
        });
      },
    } : "http://localhost:3000" },
    ...(localDev ? { host: "localhost", port: 5173, strictPort: true, headers: { "Cache-Control": "no-store" } } : {}),
    // Transforms the app and its imports as the server starts, so the first page (and Playwright's first journeys) is not a cold one.
    // Not under Vitest: there it compiles the whole app alongside the first, longest test files.
    warmup: process.env.VITEST
      ? undefined
      : { clientFiles: ["./src/main.tsx"] },
  },
  build: {
    rolldownOptions: {
      output: {
        // Libraries in their own chunks: they change rarely, so browsers keep them cached
        // across releases, and no single chunk grows past Vite's size warning.
        // Feature pages are split further by lazy routes (src/routes.tsx).
        codeSplitting: {
          groups: [
            {
              name: "react",
              test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/,
              priority: 3,
            },
            {
              name: "base-ui",
              test: /node_modules[\\/](@base-ui|@floating-ui)[\\/]/,
              priority: 2,
            },
            // The rich-text editor (SAD answers): only the SAD editor page loads it.
            {
              name: "editor",
              test: /node_modules[\\/](@tiptap|prosemirror-[a-z-]+|linkifyjs|orderedmap|rope-sequence|w3c-keyname)[\\/]/,
              priority: 2,
            },
            // The diagram canvas (SAD diagrams) with its d3 helpers and its own zustand copy: only SAD pages load it.
            {
              name: "diagrams",
              test: /node_modules[\\/](@xyflow|d3-[a-z]+|classcat)[\\/]/,
              priority: 2,
            },
            { name: "vendor", test: /node_modules[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
    // Long user journeys (rule editor, diagram editor) take 1–2 s alone but several times that when every
    // file runs in parallel under coverage, and more on the slower Windows laptop.
    testTimeout: 15_000,
    css: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/test/**",
        // Process entry point: mounts <App /> into index.html (covered by Playwright e2e)
        "src/main.tsx",
        "src/**/*.d.ts",
      ],
      thresholds: { lines: 99, branches: 99, functions: 99, statements: 99 },
      reporter: ["text-summary", "html", "lcov"],
    },
  },
});
