import { ChatWindow } from "./components/ChatWindow";
import { Sidebar } from "./components/Sidebar";
import { useChat } from "./hooks/useChat";

export default function App() {
  const {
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
  } = useChat();

  return (
    <main className="app-shell">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversation?._id}
        onCreate={createConversation}
        onSelect={loadConversation}
      />

      <ChatWindow
        conversation={activeConversation}
        messages={messages}
        loading={loading}
        sending={sending}
        error={error}
        onSend={sendMessage}
        onCancelConversation={cancelConversation}
      />
    </main>
  );
}
