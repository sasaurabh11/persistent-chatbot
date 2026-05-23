import { z } from "zod";

export const inferenceLogSchema = z.object({
  conversationId: z.string().min(1),
  sessionId: z.string().min(1),
  messageId: z.string().min(1).optional(),
  provider: z.string().min(1),
  model: z.string().min(1),
  status: z.enum(["success", "error"]),
  latencyMs: z.number().nonnegative(),
  startedAt: z.string().datetime(),
  finishedAt: z.string().datetime(),
  previews: z
    .object({
      inputPreview: z.string().optional().default(""),
      outputPreview: z.string().optional().default(""),
    })
    .default({}),
  tokenUsage: z
    .object({
      promptTokens: z.number().nonnegative().optional(),
      completionTokens: z.number().nonnegative().optional(),
      totalTokens: z.number().nonnegative().optional(),
    })
    .default({}),
  error: z
    .object({
      message: z.string(),
      code: z.string().optional(),
    })
    .nullable()
    .optional(),
  rawMetadata: z.record(z.any()).optional().default({}),
});
