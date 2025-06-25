import { config } from "dotenv";
import { z } from "zod";

config();

export type Environment = {
  PORT: number;
  NODE_ENV: string;
  JWT_SECRET: string;
  DB_URL: string;
  PREDICTION_SERVICE_URL: string;
};

const envSchema = z.object({
  PORT: z
    .string()
    .default("8000")
    .transform((val) => parseInt(val, 10))
    .refine((val) => !Number.isNaN(val), {
      message: "PORT must be a number",
    }),
  NODE_ENV: z
    .string()
    .default("development")
    .refine((val) => ["development", "production", "test"].includes(val), {
      message: "NODE_ENV must be one of 'development', 'production', or 'test'",
    }),
  JWT_SECRET: z
    .string()
    .default("your_default_jwt_secret")
    .refine((val) => val.length > 0, {
      message: "JWT_SECRET must not be empty",
    }),
  DB_URL: z
    .string()
    .default("postgres://postgres:postgres@localhost:5432/postgres")
    .refine(
      (val) => val.startsWith("postgres://") || val.startsWith("postgresql://"),
      {
        message: "DB_URL must start with 'postgres://' or 'postgresql://'",
      }
    ),
  PREDICTION_SERVICE_URL: z
    .string()
    .default("http://localhost:8001")
    .refine((val) => val.startsWith("http://") || val.startsWith("https://"), {
      message: "PREDICTION_SERVICE_URL must start with 'http://' or 'https://'",
    }),
});

export const env = envSchema.parse(process.env) as Environment;
