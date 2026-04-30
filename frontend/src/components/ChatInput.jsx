/**
 * ChatInput.jsx
 * -------------
 * The text input + send button at the bottom of the chat.
 *
 * HOW IT WORKS:
 * - Controlled input (value tracked in local state)
 * - Submit on Enter key OR clicking the send button
 * - Disabled while the assistant is "thinking" (prevents double-submit)
 * - Auto-focuses when the document is ready so user can type immediately
 */

import { useState, useEffect, useRef } from "react";

export function ChatInput({ onSend, disabled }) {
  const [value, setValue] = useState("");
  const inputRef = useRef(null);

  // Auto-focus the input when it becomes enabled (document just loaded)
  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled]);

  function handleSubmit() {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue(""); // clear input after sending
  }

  function handleKeyDown(e) {
    // Submit on Enter, but allow Shift+Enter for newlines (future multiline support)
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="chat-input-wrapper">
      <input
        ref={inputRef}
        className="chat-input"
        type="text"
        placeholder={disabled ? "Thinking…" : "Ask anything about your document…"}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
      />
      <button
        className="send-button"
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        aria-label="Send"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      </button>
    </div>
  );
}
