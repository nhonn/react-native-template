import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  // Emits a migrations.js that bundles the SQL files into the app.
  driver: "expo",
  schema: "./src/data/schema.ts",
  out: "./src/data/migrations",
});
