import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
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
    // Nitro compiles the server build into a deployable target. On Vercel it
    // is auto-detected and emitted as a Vercel Function — no preset needed.
    nitro(),
    viteReact(),
  ],
});
