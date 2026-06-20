import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// During local development the Django API runs on :8000.
// In production the SPA and API are served from the same Vercel origin,
// so requests to /api just hit the serverless function.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://127.0.0.1:8000",
    },
  },
});
