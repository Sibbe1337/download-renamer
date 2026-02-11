import { resolve } from "path";
import { defineConfig } from "vite";
import { copyFileSync, mkdirSync, readdirSync } from "fs";

function copyStaticFiles() {
  return {
    name: "copy-static",
    closeBundle() {
      const dist = resolve(__dirname, "dist");
      mkdirSync(dist, { recursive: true });
        copyFileSync(resolve(__dirname, "manifest.json"), resolve(dist, "manifest.json"));
        copyFileSync(resolve(__dirname, "src/options.html"), resolve(dist, "options.html"));
        // Copy icons
        const iconsDir = resolve(__dirname, "icons");
        const distIcons = resolve(dist, "icons");
        mkdirSync(distIcons, { recursive: true });
        for (const f of readdirSync(iconsDir)) {
          copyFileSync(resolve(iconsDir, f), resolve(distIcons, f));
        }
    },
  };
}

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        background: resolve(__dirname, "src/background.ts"),
        options: resolve(__dirname, "src/options.ts"),
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "[name].js",
        format: "es",
      },
    },
    target: "esnext",
    minify: false,
  },
  plugins: [copyStaticFiles()],
});
