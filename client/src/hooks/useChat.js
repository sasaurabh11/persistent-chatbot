import { useEffect, useState } from "react";
import { chatApi } from "../api/chatApi";
import { getSessionId } from "../lib/session";

export function useChat() {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function refreshConversations() {
    const data = await chatApi.listConversations();
    setConversations(data);
    return data;
  }

  async function loadConversation(conversationId) {
    setLoading(true);
    setError("");

    try {
      const data = await chatApi.getConversation(conversationId);
      setActiveConversation(data.conversation);
      setMessages(data.messages);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  async function createConversation() {
    const conversation = await chatApi.createConversation();
    await refreshConversations();
    await loadConversation(conversation._id);
  }

  async function sendMessage(content) {
    if (!activeConversation?._id || !content.trim()) {
      return;
    }

    setSending(true);
    setError("");

    try {
      const response = await chatApi.sendMessage(activeConversation._id, {
        content,
        sessionId: getSessionId(),
      });

      setMessages((current) => [...current, response.userMessage, response.assistantMessage]);
      setActiveConversation(response.conversation);
      await refreshConversations();
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setSending(false);
    }
  }

  async function cancelConversation() {
    if (!activeConversation?._id) {
      return;
    }

    try {
      const updated = await chatApi.cancelConversation(activeConversation._id);
      setActiveConversation(updated);
      await refreshConversations();
    } catch (cancelError) {
      setError(cancelError.message);
    }
  }

  useEffect(() => {
    async function bootstrap() {
      setLoading(true);

      try {
        const items = await refreshConversations();

        if (items.length > 0) {
          await loadConversation(items[0]._id);
        } else {
          setLoading(false);
        }
      } catch (bootstrapError) {
        setError(bootstrapError.message);
        setLoading(false);
      }
    }

    bootstrap();
  }, []);

  return {
    conversations,
    activeConversation,
    messages,
    loading,
    sending,
    error,
    createConversation,
    loadConversation,
    sendMessage,
    cancelConversation,
  };
}
