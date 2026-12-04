import { defineConfig } from "@lovable.dev/vite-tanstack-config";

/**
 * Vercel / root hosting uses base "/".
 * For subpath demos (e.g. Nginx), set VITE_BASE=/your-path/
 */
const PRODUCTION_BASE = process.env.VITE_BASE || "/";

export default defineConfig({
  // Enable Nitro so Vercel can deploy TanStack Start (Fluid / Vercel Functions).
  nitro: {
    preset: "vercel",
  },
  vite: {
    base: PRODUCTION_BASE,
    server: {
      allowedHosts: ["demo.sourapps.com", "localhost", "127.0.0.1"],
    },
    preview: {
      allowedHosts: ["demo.sourapps.com", "localhost", "127.0.0.1"],
    },
  },
});
