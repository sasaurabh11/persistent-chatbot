export function buildGeminiContext(messages, maxMessages = 8) {
  return messages.slice(-maxMessages).map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));
}
