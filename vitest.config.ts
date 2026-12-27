import path from "node:path";
import { defineConfig } from "vitest/config";

const webNodeModules = path.resolve(__dirname, "packages/web/node_modules");

export default defineConfig({
  esbuild: {
    jsx: "automatic",
  },
  resolve: {
    alias: {
      react: path.join(webNodeModules, "react"),
      "react-dom": path.join(webNodeModules, "react-dom"),
      "@washi/tokens": path.resolve(__dirname, "packages/tokens/src/tokens.ts"),
      "@washi/core": path.resolve(__dirname, "packages/core/src/index.ts"),
      "@washi/web/core": path.resolve(__dirname, "packages/web/src/entries/core.ts"),
      "@washi/web/charts": path.resolve(__dirname, "packages/web/src/entries/charts.ts"),
      "@washi/web/ai": path.resolve(__dirname, "packages/web/src/entries/ai.ts"),
      "@washi/web": path.resolve(__dirname, "packages/web/src/index.ts"),
      "@washi/pc": path.resolve(__dirname, "packages/pc/src/index.ts"),
      "@washi/app": path.resolve(__dirname, "packages/app/src/index.ts"),
      "@washi/mini-app": path.resolve(__dirname, "packages/mini-app/src/index.ts"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
