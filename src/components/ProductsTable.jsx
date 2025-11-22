import React from 'react';
import ProductRow from './ProductRow';

export default function ProductsTable({
  products,
  onRefresh,
  onSelect,
  setProducts
}) {
  return (
    <div className="table-wrap">
      <table className="products-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Unit</th>
            <th>Category</th>
            <th>Brand</th>
            <th>Stock</th>
            <th>Status</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 && (
            <tr>
              <td colSpan={8} className="empty-state">
                No products found. Try importing CSV or adding a new one.
              </td>
            </tr>
          )}
          {products.map((p) => (
            <ProductRow
              key={p.id}
              product={p}
              onRefresh={onRefresh}
              onSelect={onSelect}
              setProducts={setProducts}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
