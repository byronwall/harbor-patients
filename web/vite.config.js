import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  server: {
    watch: { usePolling: true },
    proxy: { "/api": process.env.PROXY_TARGET || "http://localhost:8000" },
  },
});
