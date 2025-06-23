import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config();

export default defineConfig({
  schema: "./src/database/schema",
  dialect: "postgresql",
  out: "drizzle",
  dbCredentials: {
    url: process.env.DB_URL!,
  },
});
