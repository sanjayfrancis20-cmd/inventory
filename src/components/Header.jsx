import React, { useRef } from 'react';

export default function Header({
  onSearch,
  query,
  categories,
  selectedCategory,
  onCategoryChange,
  onExport,
  onOpenImport,
  onToggleAddForm
}) {
  const searchRef = useRef(null);

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="logo">Inventory Manager</h1>
        <span className="badge">Skillwise Assignment</span>
      </div>

      <div className="header-center">
        <input
          ref={searchRef}
          className="search-input"
          placeholder="Search by product name..."
          value={query}
          onChange={(e) => onSearch(e.target.value)}
        />
        <select
          className="category-select"
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Categories' : c}
            </option>
          ))}
        </select>
      </div>

      <div className="header-right">
        <button className="btn ghost" onClick={onToggleAddForm}>
          + Add New Product
        </button>
        <button className="btn ghost" onClick={onOpenImport}>
          Import CSV
        </button>
        <button className="btn primary" onClick={onExport}>
          Export CSV
        </button>
      </div>
    </header>
  );
}
