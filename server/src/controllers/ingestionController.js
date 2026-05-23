import { InferenceLog } from "../models/InferenceLog.js";
import { inferenceLogSchema } from "../lib/inferenceSchema.js";

export async function ingestInferenceLog(req, res) {
  const parsed = inferenceLogSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid inference log payload",
      issues: parsed.error.flatten(),
    });
  }

  const payload = parsed.data;

  const created = await InferenceLog.create({
    conversationId: payload.conversationId,
    sessionId: payload.sessionId,
    messageId: payload.messageId,
    provider: payload.provider,
    model: payload.model,
    status: payload.status,
    latencyMs: payload.latencyMs,
    startedAt: payload.startedAt,
    finishedAt: payload.finishedAt,
    previews: payload.previews,
    tokenUsage: payload.tokenUsage,
    error: payload.error || null,
    rawMetadata: payload.rawMetadata,
  });

  return res.status(202).json({
    id: created._id,
    status: "accepted",
  });
}

export async function getInferenceLogs(req, res) {
  const query = req.params.conversationId
    ? { conversationId: req.params.conversationId }
    : {};

  const logs = await InferenceLog.find(query).sort({ createdAt: -1 }).limit(100).lean();
  return res.json(logs);
}
