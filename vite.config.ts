import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The public testnet REST service sends no CORS headers, so browser calls go
// through the /lcd proxy (same approach as the official Hybrid Inspector).
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/lcd": {
        target: "https://api-testnet.qore.host",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/lcd/, ""),
      },
    },
  },
});
