import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/servicealerts/',
  server: {
    host: true,
    port: 5173,
    proxy: {
      "/generate-docx": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
      "/templates": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
      "/advisories": { target: "http://localhost:8000", changeOrigin: true },
      "/demo": { target: "http://localhost:8000", changeOrigin: true },
      "/outbox": { target: "http://localhost:8000", changeOrigin: true },
    },
  },
});
