import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ImportModal({ open, onClose, onImport }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    try {
      setUploading(true);
      await onImport(file);
      setFile(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="modal"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
          >
            <div className="modal-header">
              <h3>Import Products CSV</h3>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <p className="muted">
                  Expected columns:
                  <br />
                  <code>
                    name, unit, category, brand, stock, status, image
                  </code>
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".csv"
                  onChange={(e) => setFile(e.target.files[0] || null)}
                />
                {file && (
                  <p className="muted">
                    Selected file: <strong>{file.name}</strong>
                  </p>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => {
                    if (uploading) return;
                    setFile(null);
                    onClose();
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn primary"
                  disabled={!file || uploading}
                >
                  {uploading ? 'Uploading…' : 'Import'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
