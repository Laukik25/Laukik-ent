import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // 1. Force the backend to build even when outside of Lovable
  // 2. Override the Cloudflare default and format it perfectly for Vercel
  nitro: {
    preset: "vercel"
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
