import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const rawBase = process.env.VITE_BASE?.trim() || "/";
const base = rawBase === "/" ? "/" : `${rawBase.replace(/\/+$/, "")}/`;

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  server: {
    fs: {
      allow: ["../.."],
    },
  },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "@heroui/react",
      "@gravity-ui/icons",
      "recharts",
      "katex",
    ],
  },
  build: {
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/scheduler/") ||
            id.includes("node_modules/clsx/") ||
            id.includes("node_modules/tailwind-merge/")
          ) {
            return "react-vendor";
          }
          if (id.includes("node_modules/@gravity-ui/icons")) {
            return "icons";
          }
          if (
            id.includes("node_modules/@heroui") ||
            id.includes("node_modules/react-aria") ||
            id.includes("node_modules/@react-aria")
          ) {
            return "heroui";
          }
        },
      },
    },
  },
});
