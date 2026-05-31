import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: ["src/index.ts"],
    format: ["cjs"],
    platform: "node",
    target: "node20",
    outDir: "dist",
    clean: true,
  },
  {
    entry: ["src/client/home-client.tsx"],
    format: ["esm"],
    platform: "browser",
    target: "es2022",
    outDir: "dist/public",
    clean: false,
    outExtension() {
      return { js: ".js" };
    },
  },
]);
