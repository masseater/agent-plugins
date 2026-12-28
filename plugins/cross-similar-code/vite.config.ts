import { defineConfig } from "vite-plus";

export default defineConfig({
  msch: {
    fallow: {
      ignoreDependencies: ["fallow-similar-code"],
    },
  },
});
