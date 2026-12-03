export function ChatSlot() {
  return (
    <aside data-chat-slot="coming-soon" aria-label="Chat coming soon" className="chat-slot">
      <span className="chat-dot" aria-hidden="true" />
      <span className="chat-copy">
        <span className="chat-title">Chat coming soon</span>
        <span className="chat-note">This demo does not answer questions.</span>
      </span>
    </aside>
  );
}
