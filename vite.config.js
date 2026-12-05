import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Frontend-only demo: no API proxy needed. All data lives in the browser (localStorage).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
