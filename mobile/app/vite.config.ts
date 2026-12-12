import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

/**
 * Builds the I Gotta Guy iPhone app's screens into mobile/www, where
 * Capacitor bundles them inside the app (no live website in a frame).
 *
 * It reuses the website's own customer pages and components from ../../src.
 * The few Next.js and server-only pieces they touch are swapped for small
 * app versions (src/shims): links and navigation go through the app's
 * router, Supabase reads run on the phone under the same row rules, and each
 * server action becomes a call to /api/mobile/action on the live site.
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const webSrc = path.resolve(here, "../../src");
const shim = (f: string) => path.resolve(here, "src/shims", f);
const APP_URL = process.env.IGG_APP_URL || "https://igottaguy.softwarely.ai";

/** "@/lib/actions/jobs" -> a module whose functions call the server. */
function serverActions(): Plugin {
  const PREFIX = "\0igg-action:";
  const match = (id: string): string | null => {
    const clean = id.replace(/\\/g, "/").replace(/\.ts$/, "");
    let m = clean.match(/(?:^@|\/src)\/lib\/actions\/([a-z-]+)$/);
    if (m && m[1] !== "errors") return m[1];
    m = clean.match(/(?:^@|\/src)\/app\/app\/profile\/actions$/);
    if (m) return "profile";
    return null;
  };
  return {
    name: "igg-server-actions",
    enforce: "pre",
    resolveId(id) {
      const mod = match(id);
      return mod ? PREFIX + mod : null;
    },
    load(id) {
      if (!id.startsWith(PREFIX)) return null;
      const mod = id.slice(PREFIX.length);
      const file =
        mod === "profile"
          ? path.join(webSrc, "app/app/profile/actions.ts")
          : path.join(webSrc, "lib/actions", `${mod}.ts`);
      const source = readFileSync(file, "utf8");
      const names = [...source.matchAll(/export\s+async\s+function\s+(\w+)/g)].map((m) => m[1]);
      return [
        `import { callAction } from ${JSON.stringify(path.resolve(here, "src/runtime/actions.ts"))};`,
        `export { ActionError } from ${JSON.stringify(path.join(webSrc, "lib/actions/errors.ts"))};`,
        ...names.map((n) => `export const ${n} = (...args) => callAction(${JSON.stringify(mod)}, ${JSON.stringify(n)}, args);`),
      ].join("\n");
    },
  };
}

export default defineConfig({
  root: here,
  base: "./",
  // The website's logo and icons, so the same image paths work in the app.
  publicDir: path.resolve(here, "../../public"),
  plugins: [serverActions(), react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^next\/link$/, replacement: shim("next-link.tsx") },
      { find: /^next\/navigation$/, replacement: shim("next-navigation.ts") },
      { find: /^next\/cache$/, replacement: shim("next-cache.ts") },
      { find: /^next\/image$/, replacement: shim("next-image.tsx") },
      { find: /^@\/lib\/supabase\/server$/, replacement: shim("supabase.ts") },
      { find: /^@\/lib\/supabase\/client$/, replacement: shim("supabase.ts") },
      { find: /^@\/lib\/supabase\/admin$/, replacement: shim("server-only.ts") },
      { find: /^@\/lib\/payments(\/.*)?$/, replacement: shim("server-only.ts") },
      { find: /^@\//, replacement: webSrc + "/" },
    ],
    dedupe: ["react", "react-dom"],
  },
  define: {
    "process.env.NEXT_PUBLIC_SITE_URL": JSON.stringify(APP_URL),
    "process.env.NEXT_PUBLIC_SUPABASE_URL": JSON.stringify("loaded-at-start"),
    "process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY": JSON.stringify("loaded-at-start"),
    "process.env.NODE_ENV": JSON.stringify("production"),
    "import.meta.env.VITE_APP_URL": JSON.stringify(APP_URL),
  },
  server: { fs: { allow: [path.resolve(here, "../..")] } },
  build: {
    outDir: path.resolve(here, "../www"),
    emptyOutDir: true,
    target: "safari16",
    chunkSizeWarningLimit: 2000,
  },
});
