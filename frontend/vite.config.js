import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  /* This prevents Vite from trying to bundle WebAssembly (WASM) binaries
   * and internal Web Workers during development, which otherwise breaks file paths and
   * causes runtime loading errors in the browser.
   * */
  optimizeDeps: {
    exclude: ["@huggingface/transformers"],
  },
});
