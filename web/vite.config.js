import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
const api = process.env.PROXY_TARGET || "http://localhost:8000";
export default defineConfig({
  plugins: [react()],
  server: {
    watch: { usePolling: true },
    proxy: {
      "/api": api,
      "/openapi.json": api,
      "/health": api,
      "/docs": api,
      "/redoc": api,
      "/patients": {
        target: api,
        bypass(req) {
          if (req.method === "GET" && req.headers.accept?.includes("text/html"))
            return "/index.html";
        },
      },
    },
  },
});
