"use client";

import { useEffect, useId, useRef, useState } from "react";

export function ChatSlot() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const panelId = useId();
  const titleId = useId();

  useEffect(() => {
    if (open) {
      closeRef.current?.focus();
      function onKey(event: KeyboardEvent) {
        if (event.key !== "Escape") return;
        event.preventDefault();
        setOpen(false);
      }
      document.addEventListener("keydown", onKey);
      wasOpen.current = true;
      return () => document.removeEventListener("keydown", onKey);
    }
    if (wasOpen.current) toggleRef.current?.focus();
    wasOpen.current = false;
  }, [open]);

  return (
    <div className="chat-slot" data-chat-slot="coming-soon">
      <div id={panelId} className="chat-panel" role="dialog" aria-labelledby={titleId} hidden={!open}>
        <p id={titleId} className="chat-title">
          Chat coming soon
        </p>
        <p className="chat-note">This demo does not answer questions.</p>
        <button ref={closeRef} type="button" className="chat-close" onClick={() => setOpen(false)}>
          Close
        </button>
      </div>
      <button
        ref={toggleRef}
        type="button"
        className="chat-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <svg className="chat-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M5 6.5h14v8.2H9.2L5 18.2V6.5z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
        <span>Chat</span>
      </button>
    </div>
  );
}
