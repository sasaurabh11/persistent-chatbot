import { GoogleGenerativeAI } from "@google/generative-ai";
import { createPreview } from "../utils/preview.js";

export class GeminiInferenceClient {
  constructor({ apiKey, model, logger }) {
    this.modelName = model;
    this.logger = logger;
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async generate({ conversationId, sessionId, messageId, prompt, history }) {
    const model = this.client.getGenerativeModel({ model: this.modelName });
    const startedAt = new Date();
    const started = Date.now();

    try {
      const chat = model.startChat({
        history,
      });
      const result = await chat.sendMessage(prompt);
      const response = await result.response;
      const text = response.text();
      const usage = response.usageMetadata || {};
      const finishedAt = new Date();

      const event = {
        conversationId,
        sessionId,
        messageId,
        provider: "gemini",
        model: this.modelName,
        status: "success",
        latencyMs: Date.now() - started,
        startedAt: startedAt.toISOString(),
        finishedAt: finishedAt.toISOString(),
        previews: {
          inputPreview: createPreview(prompt),
          outputPreview: createPreview(text),
        },
        tokenUsage: {
          promptTokens: usage.promptTokenCount || 0,
          completionTokens: usage.candidatesTokenCount || 0,
          totalTokens: usage.totalTokenCount || 0,
        },
        rawMetadata: {
          finishReason: response.candidates?.[0]?.finishReason || "unknown",
        },
      };

      await this.logger.log(event);

      return {
        text,
        usage: event.tokenUsage,
      };
    } catch (error) {
      const finishedAt = new Date();

      await this.logger.log({
        conversationId,
        sessionId,
        messageId,
        provider: "gemini",
        model: this.modelName,
        status: "error",
        latencyMs: Date.now() - started,
        startedAt: startedAt.toISOString(),
        finishedAt: finishedAt.toISOString(),
        previews: {
          inputPreview: createPreview(prompt),
          outputPreview: "",
        },
        tokenUsage: {},
        error: {
          message: error.message,
          code: error.status?.toString?.(),
        },
        rawMetadata: {},
      });

      throw error;
    }
  }
}
