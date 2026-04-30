import { useState } from "react";
import { uploadPdf, askQuestion } from "../utils/api";

export function useChat() {
  const [document, setDocument] = useState(null);
  const [messages, setMessages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState(null);

  async function handleUpload(file) {
    setUploading(true);
    setError(null);
    setMessages([]);
    setDocument(null);
    try {
      const result = await uploadPdf(file);
      setDocument({ id: result.document_id, filename: result.filename, chunks: result.chunks_indexed });
      setMessages([{ role: "assistant", text: `I've read **${result.filename}** and indexed ${result.chunks_indexed} sections. Ask me anything about it!` }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleQuestion(question) {
    if (!document) return;
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setThinking(true);
    setError(null);
    try {
      const result = await askQuestion(document.id, question);
      setMessages((prev) => [...prev, { role: "assistant", text: result.answer, sources: result.sources }]);
    } catch (err) {
      setError(err.message);
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setThinking(false);
    }
  }

  function reset() {
    setDocument(null);
    setMessages([]);
    setError(null);
  }

  return { document, messages, uploading, thinking, error, handleUpload, handleQuestion, reset };
}
