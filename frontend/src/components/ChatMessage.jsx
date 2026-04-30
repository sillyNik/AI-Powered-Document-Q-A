/**
 * ChatMessage.jsx
 * ---------------
 * Renders a single message bubble — either from the user or the assistant.
 *
 * FEATURES:
 * - Different visual styles for user vs assistant
 * - Assistant messages support a collapsible "Sources" section
 *   showing the raw document chunks that were retrieved from ChromaDB.
 *   This is important for a RAG app because it lets users VERIFY the answer
 *   is grounded in the actual document.
 * - Basic markdown bold support (text between ** is bolded)
 */

import { useState } from "react";

// Simple markdown bold: convert **text** → <strong>text</strong>
function renderText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}

export function ChatMessage({ message }) {
  const [showSources, setShowSources] = useState(false);
  const isUser = message.role === "user";

  return (
    <div className={`message-row ${isUser ? "user" : "assistant"}`}>
      <div className={`message-bubble ${isUser ? "user" : "assistant"}`}>
        {/* Avatar label */}
        <div className="message-label">
          {isUser ? "You" : "DocuMind"}
        </div>

        {/* Message text — supports newlines */}
        <p className="message-text">
          {message.text.split("\n").map((line, i) => (
            <span key={i}>
              {renderText(line)}
              {i < message.text.split("\n").length - 1 && <br />}
            </span>
          ))}
        </p>

        {/* Sources toggle — only for assistant messages that have sources */}
        {message.sources && message.sources.length > 0 && (
          <div className="sources-section">
            <button
              className="sources-toggle"
              onClick={() => setShowSources((s) => !s)}
            >
              {showSources ? "▾ Hide sources" : "▸ Show sources"}
              <span className="sources-count">{message.sources.length} chunks</span>
            </button>

            {showSources && (
              <div className="sources-list">
                {message.sources.map((chunk, i) => (
                  <div key={i} className="source-chunk">
                    <span className="chunk-label">Chunk {i + 1}</span>
                    <p className="chunk-text">{chunk.trim()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
