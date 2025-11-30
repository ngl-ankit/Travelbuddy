import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    __APP_ID__: JSON.stringify("travel-buddy-app"),
    __APP_TITLE__: JSON.stringify("Travel Buddy"),
  },
  server: {
    host: "::",
    port: 3000,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src/frontend/src"),
    },
  },
});
// Orchids restart: 1764498122520
