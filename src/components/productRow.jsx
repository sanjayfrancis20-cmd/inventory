import React, { useState } from 'react';
import { updateProduct, deleteProduct } from '../api';

export default function ProductRow({
  product,
  onRefresh,
  onSelect,
  setProducts
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...product });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (e) => {
    e.stopPropagation();
    try {
      setSaving(true);
      // optimistic update
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, ...form } : p))
      );
      await updateProduct(product.id, {
        ...form,
        stock: Number(form.stock),
        changedBy: 'admin@example.com'
      });
      setEditing(false);
      onRefresh();
    } catch (err) {
      alert(err.message || 'Failed to save');
      onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = (e) => {
    e.stopPropagation();
    setEditing(false);
    setForm({ ...product });
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this product?')) return;
    try {
      setDeleting(true);
      await deleteProduct(product.id);
      onRefresh();
    } catch (err) {
      alert(err.message || 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const onRowClick = () => {
    if (editing) return;
    onSelect(product);
  };

  const currentStock = editing ? Number(form.stock) : product.stock;
  const statusLabel = currentStock > 0 ? 'In Stock' : 'Out of Stock';
  const statusClass = currentStock > 0 ? 'status in' : 'status out';

  return (
    <tr className={editing ? 'row editing' : 'row'} onClick={onRowClick}>
      <td>
        {product.image ? (
          <img src={product.image} alt="" className="thumb" />
        ) : (
          <div className="thumb placeholder">No Image</div>
        )}
      </td>

      <td>
        {editing ? (
          <input
            value={form.name}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        ) : (
          product.name
        )}
      </td>

      <td>
        {editing ? (
          <input
            value={form.unit || ''}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
          />
        ) : (
          product.unit
        )}
      </td>

      <td>
        {editing ? (
          <input
            value={form.category || ''}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) =>
              setForm({ ...form, category: e.target.value })
            }
          />
        ) : (
          product.category
        )}
      </td>

      <td>
        {editing ? (
          <input
            value={form.brand || ''}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
          />
        ) : (
          product.brand
        )}
      </td>

      <td>
        {editing ? (
          <input
            type="number"
            min="0"
            value={form.stock}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) =>
              setForm({ ...form, stock: Number(e.target.value) })
            }
          />
        ) : (
          product.stock
        )}
      </td>

      <td>
        <span className={statusClass}>{statusLabel}</span>
      </td>

      <td className="actions-col">
        {editing ? (
          <>
            <button
              className="btn small primary"
              disabled={saving}
              onClick={handleSave}
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              className="btn small ghost"
              onClick={handleCancel}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              className="btn small ghost"
              onClick={(e) => {
                e.stopPropagation();
                setEditing(true);
              }}
            >
              Edit
            </button>
            <button
              className="btn small danger"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </>
        )}
      </td>
    </tr>
  );
}
