import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Port 3000 keeps BETTER_AUTH_URL and the Google redirect URI stable.
  server: { port: 3000 },
  // Resolves the "@/*" alias from tsconfig.json.
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    // tanstackStart() must come before viteReact()
    tanstackStart(),
    viteReact(),
  ],
  // better-sqlite3 is a native module — keep it out of the SSR bundle.
  ssr: {
    external: ["better-sqlite3"],
  },
});
