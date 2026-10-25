import React, { useState } from 'react';
import './CosmeticPage.css';

interface Product {
  id: number;
  name: string;
  category: 'nappali' | 'smink' | 'esti';
  completed: boolean;
}

export const CosmeticPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<'nappali' | 'smink' | 'esti' | null>(null);
  const [newItemName, setNewItemName] = useState('');

  const handleSaveProduct = (category: 'nappali' | 'smink' | 'esti') => {
    if (newItemName.trim() !== '') {
      const newProduct: Product = {
        id: Date.now(),
        name: newItemName.trim(),
        category: category,
        completed: false
      };
      setProducts([...products, newProduct]);
      setNewItemName('');
      setActiveCategory(null);
    }
  };

  const handleToggle = (id: number) => {
    setProducts(
      products.map(p => p.id === id ? { ...p, completed: !p.completed } : p)
    );
  };

  const handleDeleteProduct = (id: number) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const getProductsForCategory = (category: 'nappali' | 'smink' | 'esti') => {
    return products.filter(p => p.category === category);
  };

  const routineColumns: { title: string; category: 'nappali' | 'smink' | 'esti' }[] = [
    { title: 'Nappali rutin', category: 'nappali' },
    { title: 'Mai smink', category: 'smink' },
    { title: 'Esti rutin', category: 'esti' },
  ];

  const renderAddSection = (category: 'nappali' | 'smink' | 'esti') => {
    if (activeCategory === category) {
      return (
        <div className="inline-add-box">
          <input
            type="text"
            placeholder="Termék neve..."
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            autoFocus
            className="custom-input"
          />
          <div className="form-buttons">
            <button className="save-btn" onClick={() => handleSaveProduct(category)}>
              Hozzáadás
            </button>
            <button
              className="cancel-btn"
              onClick={() => {
                setActiveCategory(null);
                setNewItemName('');
              }}
            >
              Mégse
            </button>
          </div>
        </div>
      );
    }

    return (
      <button className="add-btn" onClick={() => setActiveCategory(category)}>
        + Termék hozzáadása
      </button>
    );
  };

  return (
    <div className="cosmetics-page">
      <header className="mirror-section">
        <div className="gold-frame">
          <span>Tükör</span>
        </div>
      </header>

      <main className="routines-grid">
        {routineColumns.map(col => (
          <div className="routine-column" key={col.category}>
            <h3>{col.title}</h3>

            <ul className="item-list">
              {getProductsForCategory(col.category).map(product => (
                <li key={product.id} className="item-row">
                  <label className="item-label">
                    <input
                      type="checkbox"
                      checked={product.completed}
                      onChange={() => handleToggle(product.id)}
                    />
                    <span className={product.completed ? 'completed-text' : ''}>
                      {product.name}
                    </span>
                  </label>
                  <button className="delete-btn" onClick={() => handleDeleteProduct(product.id)}>
                    ✕
                  </button>
                </li>
              ))}
            </ul>

            {renderAddSection(col.category)}
          </div>
        ))}
      </main>
    </div>
  );
};
