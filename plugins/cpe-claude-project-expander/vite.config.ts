import { defineConfig } from "vite-plus";

export default defineConfig({
  msch: {
    fallow: {
      ignorePatterns: ["skills/*/assets/**", "hooks/generated/**"],
    },
  },
});
