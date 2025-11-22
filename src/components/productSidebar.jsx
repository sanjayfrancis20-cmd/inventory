import React, { useEffect, useState } from 'react';
import { getHistory } from '../api';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProductSidebar({ product, onClose }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!product) return;
    const loadHistory = async () => {
      try {
        setLoading(true);
        const data = await getHistory(product.id);
        setHistory(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, [product]);

  return (
    <AnimatePresence>
      {product && (
        <motion.aside
          className="sidebar"
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        >
          <div className="sidebar-header">
            <h3>{product.name}</h3>
            <button className="btn small ghost" onClick={onClose}>
              Close
            </button>
          </div>

          <div className="sidebar-body">
            <p>
              <strong>Category:</strong> {product.category || '—'}
            </p>
            <p>
              <strong>Brand:</strong> {product.brand || '—'}
            </p>
            <p>
              <strong>Stock:</strong> {product.stock}
            </p>

            <h4>Inventory History</h4>
            {loading && <div className="loading small">Loading history…</div>}
            {!loading && history.length === 0 && (
              <p className="muted">No changes logged yet.</p>
            )}

            {!loading && history.length > 0 && (
              <div className="history-table-wrap">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Old</th>
                      <th>New</th>
                      <th>Changed By</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((h) => (
                      <tr key={h.id}>
                        <td>{h.timestamp}</td>
                        <td>{h.oldStock}</td>
                        <td>{h.newStock}</td>
                        <td>{h.changedBy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
