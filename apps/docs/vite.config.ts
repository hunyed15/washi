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
          if (id.includes("node_modules/shiki") || id.includes("node_modules/@shikijs")) {
            return "shiki";
          }
          if (id.includes("node_modules/mermaid") || id.includes("node_modules/cytoscape")) {
            return "mermaid";
          }
          if (id.includes("node_modules/katex")) {
            return "katex";
          }
          if (id.includes("node_modules/recharts") || id.includes("node_modules/d3-")) {
            return "charts";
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
