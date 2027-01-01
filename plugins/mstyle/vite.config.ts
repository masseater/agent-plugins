import { defineConfig } from "vite-plus";

export default defineConfig({
  msch: {
    fallow: {
      ignoreDependencies: ["textlint-rule-ux-writing-dead-cliche"],
    },
  },
});
