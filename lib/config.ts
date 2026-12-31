import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  SESSION_MAX_AGE_SECONDS: z.coerce.number().int().positive().default(8 * 60 * 60),
  BCRYPT_COST: z.coerce.number().int().min(10).max(15).default(12),
  ADMIN_ROLE: z.string().min(1).default("admin"),
});

export const config = envSchema.parse(process.env);
export type AppConfig = z.infer<typeof envSchema>;
