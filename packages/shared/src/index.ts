import { z } from "zod";

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  timestamp: z.iso.datetime(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const userSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(100),
  email: z.email(),
});

export type User = z.infer<typeof userSchema>;
