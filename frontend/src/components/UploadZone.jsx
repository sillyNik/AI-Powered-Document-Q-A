/**
 * UploadZone.jsx
 * --------------
 * The drag-and-drop PDF upload area shown before a document is loaded.
 *
 * HOW IT WORKS:
 * - Listens for dragenter/dragleave/drop events on the div
 * - Also accepts a click to open a hidden <input type="file">
 * - Validates that only PDFs are accepted
 * - Shows a spinner + status while uploading
 *
 * DRAG STATE:
 * isDragging controls visual feedback (border color changes) when
 * the user hovers a file over the zone, giving clear affordance.
 */

import { useState, useRef } from "react";

export function UploadZone({ onUpload, uploading, error }) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  // Prevent browser default (which would navigate to the file URL)
  function handleDragOver(e) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      onUpload(file);
    }
  }

  function handleFileInput(e) {
    const file = e.target.files[0];
    if (file) onUpload(file);
  }

  return (
    <div className="upload-zone-wrapper">
      <div
        className={`upload-zone ${isDragging ? "dragging" : ""} ${uploading ? "loading" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
      >
        {/* Hidden real file input — triggered by clicking the zone */}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileInput}
          style={{ display: "none" }}
        />

        {uploading ? (
          <div className="upload-status">
            <div className="spinner" />
            <p className="upload-label">Reading & indexing your PDF…</p>
            <p className="upload-sub">Chunking text and generating embeddings</p>
          </div>
        ) : (
          <div className="upload-idle">
            <div className="upload-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2z" />
              </svg>
            </div>
            <p className="upload-label">Drop a PDF here</p>
            <p className="upload-sub">or click to browse</p>
          </div>
        )}
      </div>

      {error && (
        <div className="error-banner">
          <span>⚠ {error}</span>
        </div>
      )}
    </div>
  );
}
