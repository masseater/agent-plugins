import { defineConfig } from "vite-plus";

export default defineConfig({
  msch: {
    fallow: {
      ignoreDependencies: ["claude-code", "shell-quote"],
    },
  },
});
