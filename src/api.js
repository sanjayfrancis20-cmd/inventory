const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';
const PRODUCTS_BASE = `${API_BASE}/products`;

export async function fetchProducts() {
  const res = await fetch(PRODUCTS_BASE);
  if (!res.ok) throw new Error('Failed to load products');
  return res.json();
}

export async function searchProducts(query) {
  const res = await fetch(
    `${PRODUCTS_BASE}/search?name=${encodeURIComponent(query || '')}`
  );
  if (!res.ok) throw new Error('Failed to search products');
  return res.json();
}

export async function createProduct(data) {
  const res = await fetch(PRODUCTS_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create product');
  return res.json();
}

export async function updateProduct(id, data) {
  const res = await fetch(`${PRODUCTS_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update product');
  return res.json();
}

export async function deleteProduct(id) {
  const res = await fetch(`${PRODUCTS_BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete product');
  return res.json();
}

export async function getHistory(id) {
  const res = await fetch(`${PRODUCTS_BASE}/${id}/history`);
  if (!res.ok) throw new Error('Failed to fetch history');
  return res.json();
}

export async function importCsv(file) {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch(`${PRODUCTS_BASE}/import`, {
    method: 'POST',
    body: fd
  });
  if (!res.ok) throw new Error('Import failed');
  return res.json();
}

export function exportCsv() {
  window.open(`${PRODUCTS_BASE}/export`, '_blank');
}
