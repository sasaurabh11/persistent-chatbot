import { useState } from "react";

export function ChatWindow({
  conversation,
  messages,
  loading,
  sending,
  error,
  onSend,
  onCancelConversation,
}) {
  const [draft, setDraft] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!draft.trim() || sending || conversation?.status === "cancelled") {
      return;
    }

    const nextDraft = draft;
    setDraft("");
    onSend(nextDraft);
  }

  return (
    <section className="chat-panel">
      <div className="chat-header">
        <div>
          <p className="eyebrow">Conversation</p>
          <h2>{conversation?.title || "Choose or create a chat"}</h2>
        </div>

        <div className="header-actions">
          <span className={`status-pill status-${conversation?.status || "active"}`}>
            {conversation?.status || "idle"}
          </span>
          <button
            className="secondary-button"
            onClick={onCancelConversation}
            disabled={!conversation || conversation.status === "cancelled"}
          >
            Cancel conversation
          </button>
        </div>
      </div>

      <div className="message-list">
        {loading ? <p className="empty-state">Loading conversation...</p> : null}
        {!loading && messages.length === 0 ? (
          <p className="empty-state">Ask Ollive something to create your first tracked inference.</p>
        ) : null}

        {messages.map((message) => (
          <article key={message._id} className={`message-bubble ${message.role}`}>
            <span className="message-role">{message.role}</span>
            <p>{message.content}</p>
          </article>
        ))}
      </div>

      <form className="composer" onSubmit={handleSubmit}>
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={4}
          placeholder="Type a prompt. The backend will store the conversation and log the inference."
          disabled={!conversation || conversation.status === "cancelled" || sending}
        />
        <div className="composer-footer">
          <span className="error-text">{error}</span>
          <button className="primary-button" type="submit" disabled={sending || !conversation}>
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </form>
    </section>
  );
}
