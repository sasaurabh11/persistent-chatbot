import mongoose from "mongoose";

const tokenUsageSchema = new mongoose.Schema(
  {
    promptTokens: Number,
    completionTokens: Number,
    totalTokens: Number,
  },
  { _id: false }
);

const previewSchema = new mongoose.Schema(
  {
    inputPreview: String,
    outputPreview: String,
  },
  { _id: false }
);

const inferenceLogSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
    },
    provider: {
      type: String,
      required: true,
      index: true,
    },
    model: {
      type: String,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["success", "error"],
      required: true,
      index: true,
    },
    latencyMs: {
      type: Number,
      required: true,
    },
    startedAt: {
      type: Date,
      required: true,
    },
    finishedAt: {
      type: Date,
      required: true,
    },
    previews: {
      type: previewSchema,
      default: {},
    },
    tokenUsage: {
      type: tokenUsageSchema,
      default: {},
    },
    error: {
      type: Object,
      default: null,
    },
    rawMetadata: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

inferenceLogSchema.index({ conversationId: 1, createdAt: -1 });

export const InferenceLog = mongoose.model("InferenceLog", inferenceLogSchema);
