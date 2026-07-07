import { z } from "zod";


export const qrSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "URL is required")
    .url("Please enter a valid URL"),
});

export type QRFormValues = z.infer<typeof qrSchema>;