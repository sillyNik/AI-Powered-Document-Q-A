import { useEffect, useRef } from "react";
import { useChat } from "./hooks/useChat";
import { UploadZone } from "./components/UploadZone";
import { ChatMessage } from "./components/ChatMessage";
import { ChatInput } from "./components/ChatInput";
import "./styles.css";

export default function App() {
  const { document, messages, uploading, thinking, error, handleUpload, handleQuestion, reset } = useChat();

  const bottomRef = useRef(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  return (
    <div className="app">
      <div className="bg-noise" />
      <header className="header">
        <div className="header-brand">
          <span className="brand-icon">◈</span>
          <span className="brand-name">DocuMind</span>
        </div>
        {document && (
          <div className="header-doc">
            <span className="doc-name">{document.filename}</span>
            <span className="doc-meta">{document.chunks} sections indexed</span>
            <button className="new-doc-btn" onClick={reset}>New document</button>
          </div>
        )}
      </header>

      <main className="main">
        {!document ? (
          <div className="upload-screen">
            <div className="upload-headline">
              <h1>Ask anything about<br />your PDF</h1>
              <p>Upload a document and chat with it using AI.<br />Powered by RAG — answers are grounded in your file.</p>
            </div>
            <UploadZone onUpload={handleUpload} uploading={uploading} error={error} />
            <div className="how-it-works">
              <div className="step"><span className="step-num">01</span><span className="step-text">PDF text is extracted and split into chunks</span></div>
              <div className="step-divider">→</div>
              <div className="step"><span className="step-num">02</span><span className="step-text">Each chunk gets a semantic vector embedding</span></div>
              <div className="step-divider">→</div>
              <div className="step"><span className="step-num">03</span><span className="step-text">Your question retrieves the most relevant chunks</span></div>
              <div className="step-divider">→</div>
              <div className="step"><span className="step-num">04</span><span className="step-text">Gemini answers using only your document</span></div>
            </div>
          </div>
        ) : (
          <div className="chat-screen">
            <div className="messages-list">
              {messages.map((msg, i) => <ChatMessage key={i} message={msg} />)}
              {thinking && (
                <div className="message-row assistant">
                  <div className="message-bubble assistant">
                    <div className="message-label">DocuMind</div>
                    <div className="typing-indicator"><span /><span /><span /></div>
                  </div>
                </div>
              )}
              {error && <div className="chat-error">⚠ {error}</div>}
              <div ref={bottomRef} />
            </div>
            <ChatInput onSend={handleQuestion} disabled={thinking} />
          </div>
        )}
      </main>
    </div>
  );
}
