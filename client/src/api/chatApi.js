const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || "Request failed");
  }

  return response.json();
}

export const chatApi = {
  listConversations() {
    return request("/chat/conversations");
  },
  createConversation(payload = {}) {
    return request("/chat/conversations", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getConversation(conversationId) {
    return request(`/chat/conversations/${conversationId}`);
  },
  sendMessage(conversationId, payload) {
    return request(`/chat/conversations/${conversationId}/messages`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  cancelConversation(conversationId) {
    return request(`/chat/conversations/${conversationId}/cancel`, {
      method: "PATCH",
    });
  },
};
