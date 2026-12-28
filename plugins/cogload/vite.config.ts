import { defineConfig } from "vite-plus";

export default defineConfig({
  msch: {
    fallow: {
      entry: ["related-skills/*.ts", "related-skills/*/main.ts"],
      ignorePatterns: ["skills/*/assets/**", "hooks/generated/**"],
      ignoreDependencies: ["claude-code"],
    },
  },
});
