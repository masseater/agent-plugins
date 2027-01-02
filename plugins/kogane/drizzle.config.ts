import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./hooks/ask-suggestions/serve-suggestions/vector-table.ts",
  out: "./drizzle",
});
