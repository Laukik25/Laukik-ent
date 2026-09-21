import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // 1. Provide the plugins array required by Cloudflare/Vite hooks
  plugins: [],
  
  // 2. Switch Nitro preset to cloudflare-pages for your new host
  nitro: {
    preset: "cloudflare-pages"
  },
  
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    server: { entry: "server" },
  },
});
