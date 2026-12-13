import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // Only standalone Vite needs a proxy. Vercel routes /api before reaching Vite.
  const { LOCAL_API_ORIGIN } = loadEnv(mode, ".", "LOCAL_");
  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: { "/api": LOCAL_API_ORIGIN || "http://localhost:4000" }
    }
  };
});
