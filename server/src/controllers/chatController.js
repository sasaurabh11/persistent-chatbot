import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";
import { buildGeminiContext } from "../utils/context.js";

function makeConversationTitle(content) {
  const words = content.trim().split(/\s+/).slice(0, 6);
  return words.join(" ") || "New conversation";
}

export async function listConversations(_req, res) {
  const conversations = await Conversation.find().sort({ lastActivityAt: -1 }).lean();
  res.json(conversations);
}

export async function createConversation(req, res) {
  const { title, model, provider } = req.body || {};

  const conversation = await Conversation.create({
    title: title?.trim() || "New conversation",
    model: model || req.app.locals.geminiModel,
    provider: provider || "gemini",
  });

  res.status(201).json(conversation);
}

export async function getConversationMessages(req, res) {
  const conversation = await Conversation.findById(req.params.conversationId).lean();

  if (!conversation) {
    return res.status(404).json({ message: "Conversation not found" });
  }

  const messages = await Message.find({ conversationId: conversation._id })
    .sort({ createdAt: 1 })
    .lean();

  return res.json({
    conversation,
    messages,
  });
}

export async function cancelConversation(req, res) {
  const conversation = await Conversation.findByIdAndUpdate(
    req.params.conversationId,
    {
      status: "cancelled",
      lastActivityAt: new Date(),
    },
    { new: true }
  ).lean();

  if (!conversation) {
    return res.status(404).json({ message: "Conversation not found" });
  }

  return res.json(conversation);
}

export async function sendMessage(req, res, next) {
  try {
    const { conversationId } = req.params;
    const { content, sessionId } = req.body;

    if (!content?.trim()) {
      return res.status(400).json({ message: "Message content is required" });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    if (conversation.status === "cancelled") {
      return res.status(409).json({ message: "Conversation has been cancelled" });
    }

    const userMessage = await Message.create({
      conversationId,
      role: "user",
      content: content.trim(),
    });

    if (conversation.title === "New conversation") {
      conversation.title = makeConversationTitle(content);
    }
    conversation.lastActivityAt = new Date();
    await conversation.save();

    const historyMessages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .lean();

    const history = buildGeminiContext(historyMessages.slice(0, -1));

    const inference = await req.app.locals.geminiClient.generate({
      conversationId,
      sessionId,
      messageId: userMessage._id.toString(),
      prompt: content.trim(),
      history,
    });

    const assistantMessage = await Message.create({
      conversationId,
      role: "assistant",
      content: inference.text,
      metadata: {
        tokenUsage: inference.usage,
      },
    });

    conversation.status = "active";
    conversation.lastActivityAt = new Date();
    await conversation.save();

    return res.status(201).json({
      userMessage,
      assistantMessage,
      conversation,
    });
  } catch (error) {
    if (req.params.conversationId) {
      await Conversation.findByIdAndUpdate(req.params.conversationId, {
        status: "error",
        lastActivityAt: new Date(),
      });
    }

    return next(error);
  }
}
