import React, { useEffect, useMemo, useState } from 'react';
import {
  fetchProducts,
  searchProducts,
  exportCsv,
  importCsv,
  createProduct
} from './api';
import Header from './components/Header';
import ProductsTable from './components/ProductsTable';
import ProductSidebar from './components/ProductSidebar';
import ImportModal from './components/ImportModal';
import { ToastContainer, toast } from 'react-toastify';

export default function App() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    unit: '',
    category: '',
    brand: '',
    stock: 0,
    image: ''
  });

  const load = async () => {
    try {
      setLoading(true);
      const data = await fetchProducts();
      setProducts(data);
    } catch (err) {
      toast.error(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = async (value) => {
    setQuery(value);
    if (!value) {
      load();
      return;
    }
    try {
      setLoading(true);
      const data = await searchProducts(value);
      setProducts(data);
    } catch (err) {
      toast.error(err.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async (file) => {
    try {
      const result = await importCsv(file);
      toast.success(
        `Imported: ${result.added}, Skipped: ${result.skipped}, Duplicates: ${result.duplicates.length}`
      );
      setShowImportModal(false);
      load();
    } catch (err) {
      toast.error(err.message || 'Import failed');
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name.trim()) {
      toast.warn('Name is required');
      return;
    }
    try {
      const payload = {
        ...newProduct,
        stock: Number(newProduct.stock || 0)
      };
      const created = await createProduct(payload);
      setProducts((prev) => [created, ...prev]);
      toast.success('Product added');
      setNewProduct({
        name: '',
        unit: '',
        category: '',
        brand: '',
        stock: 0,
        image: ''
      });
      setShowAddForm(false);
    } catch (err) {
      toast.error(err.message || 'Failed to add product');
    }
  };

  const categories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (category === 'All') return products;
    return products.filter((p) => p.category === category);
  }, [products, category]);

  return (
    <div className="app-container">
      <Header
        onSearch={handleSearch}
        query={query}
        categories={categories}
        selectedCategory={category}
        onCategoryChange={setCategory}
        onExport={exportCsv}
        onOpenImport={() => setShowImportModal(true)}
        onToggleAddForm={() => setShowAddForm((prev) => !prev)}
      />

      {showAddForm && (
        <form className="add-form" onSubmit={handleCreateProduct}>
          <div className="add-form-row">
            <input
              placeholder="Name"
              value={newProduct.name}
              onChange={(e) =>
                setNewProduct({ ...newProduct, name: e.target.value })
              }
            />
            <input
              placeholder="Unit"
              value={newProduct.unit}
              onChange={(e) =>
                setNewProduct({ ...newProduct, unit: e.target.value })
              }
            />
            <input
              placeholder="Category"
              value={newProduct.category}
              onChange={(e) =>
                setNewProduct({ ...newProduct, category: e.target.value })
              }
            />
            <input
              placeholder="Brand"
              value={newProduct.brand}
              onChange={(e) =>
                setNewProduct({ ...newProduct, brand: e.target.value })
              }
            />
            <input
              type="number"
              min="0"
              placeholder="Stock"
              value={newProduct.stock}
              onChange={(e) =>
                setNewProduct({
                  ...newProduct,
                  stock: e.target.value
                })
              }
            />
            <input
              placeholder="Image URL"
              value={newProduct.image}
              onChange={(e) =>
                setNewProduct({ ...newProduct, image: e.target.value })
              }
            />
            <button type="submit">Save</button>
          </div>
        </form>
      )}

      {loading && <div className="loading">Loading…</div>}

      <ProductsTable
        products={filteredProducts}
        onRefresh={load}
        onSelect={setSelectedProduct}
        setProducts={setProducts}
      />

      <ProductSidebar
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <ImportModal
        open={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={handleImport}
      />

      <ToastContainer position="top-right" autoClose={2500} />
    </div>
  );
}
