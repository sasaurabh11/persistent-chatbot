export function Sidebar({ conversations, activeConversationId, onCreate, onSelect }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div>
          <p className="eyebrow">Ollive</p>
          <h1>Inference Chat</h1>
        </div>
        <button className="primary-button" onClick={onCreate}>
          New chat
        </button>
      </div>

      <div className="conversation-list">
        {conversations.length === 0 ? (
          <p className="empty-state">Start a conversation to see session history here.</p>
        ) : null}

        {conversations.map((conversation) => (
          <button
            key={conversation._id}
            className={`conversation-card ${
              activeConversationId === conversation._id ? "active" : ""
            }`}
            onClick={() => onSelect(conversation._id)}
          >
            <span className="conversation-title">{conversation.title}</span>
            <span className={`status-pill status-${conversation.status}`}>{conversation.status}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
