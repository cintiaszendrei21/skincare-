import React, { useState, useEffect } from 'react';
import './CosmeticPage.css';

interface CosmeticDto {
  id: number;
  name: string;
  category: 'nappali' | 'smink' | 'esti';
  completed: boolean;
  date?: string;
}

export const CosmeticPage: React.FC = () => {
  const [products, setProducts] = useState<CosmeticDto[]>([]);
  const [activeCategory, setActiveCategory] = useState<'nappali' | 'smink' | 'esti' | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [loading, setLoading] = useState(true);

  const todayString = new Date().toISOString().split('T')[0];

  // GET: Adatok lekérése a backendről (biztonságos betöltéssel)
  useEffect(() => {
    fetch('/api/cosmetics')
      .then(res => {
        if (!res.ok) throw new Error('Hiba a lekéréskor');
        return res.json();
      })
      .then((data: CosmeticDto[]) => {
        const productList = Array.isArray(data) ? data : [];
        setProducts(productList);
        setLoading(false);
      })
      .catch(err => {
        console.error('Backend hiba:', err);
        setLoading(false);
      });
  }, []);

  // POST
  const handleSaveProduct = async (category: 'nappali' | 'smink' | 'esti') => {
    if (newItemName.trim() !== '') {
      try {
        const newProductData = {
          name: newItemName.trim(),
          category: category,
          completed: false,
          date: todayString
        };

        const response = await fetch('/api/cosmetics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newProductData),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`A mentés sikertelen: ${errorText}`);
        }

        const savedProduct = await response.json();

        const productToAdd = {
          ...newProductData,
          ...savedProduct
        };

        setProducts(prev => [...prev, productToAdd]);
        setNewItemName('');
        setActiveCategory(null);
      } catch (error) {
        console.error('Mentési hiba:', error);
      }
    }
  };

  // PUT
  const handleToggle = async (id: number) => {
    const target = products.find(p => p.id === id);
    if (!target) return;

    const updated = { ...target, completed: !target.completed };
    try {
      const response = await fetch(`/api/cosmetics/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });

      if (!response.ok) throw new Error('Frissítési hiba');

      setProducts(products.map(p => p.id === id ? updated : p));
    } catch (err) {
      console.error('Hiba frissítéskor:', err);
    }
  };

  // DELETE
  const handleDeleteProduct = async (id: number) => {
    try {
      const response = await fetch(`/api/cosmetics/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Törlési hiba');

      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      console.error('Hiba törléskor:', err);
    }
  };


  const getProductsForCategory = (category: 'nappali' | 'smink' | 'esti') => {
    return products.filter(p => {
      const cat = p.category ? String(p.category).toLowerCase() : 'nappali';
      return cat === category;
    });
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

  if (loading) {
    return <div className="loading">Adatok betöltése...</div>;
  }

  return (
    <div className="cosmetics-page">
      <div className="top-date-bar">
        Mai dátum: <strong>{todayString}</strong>
      </div>

      <header className="mirror-section">
        <div className="gold-frame" style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '1.1rem', letterSpacing: '1px' }}>Tükör</span>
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
                      checked={product.completed || false}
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
