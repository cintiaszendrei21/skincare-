import React, { useState, useEffect } from 'react';
import './CosmeticPage.css';

interface CosmeticDto {
  id: number;
  name: string;
  category: 'nappali' | 'smink' | 'esti';
  price: number;
  active: boolean;
}

interface CosmeticAuditDto {
  id?: number;
  cosmeticId: number;
  completed: boolean;
  date: string;
}

export const CosmeticPage: React.FC = () => {
  const [activeProducts, setActiveProducts] = useState<CosmeticDto[]>([]);
  const [audits, setAudits] = useState<CosmeticAuditDto[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<{ [key in 'nappali' | 'smink' | 'esti']?: string }>({});
  const [loading, setLoading] = useState(true);

  const todayString = new Date().toISOString().split('T')[0];

  // GET: Adatok lekérése a backendről
  const fetchData = async () => {
    try {
      const prodRes = await fetch('http://localhost:8080/api/cosmetics');
      if (!prodRes.ok) throw new Error('Hiba a termékek lekérésekor');
      const prodData = await prodRes.json();

      setActiveProducts(Array.isArray(prodData) ? prodData.filter((p: any) => p.active !== false) : []);

      const auditRes = await fetch('http://localhost:8080/api/cosmetics/audits');
      if (!auditRes.ok) throw new Error('Hiba történt a lekéréskor');
      const auditData = await auditRes.json();
      setAudits(Array.isArray(auditData) ? auditData : []);

      setLoading(false);
    } catch (err) {
      console.error('Backend hiba:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // POST: Hozzáadás a rutinhoz
  const handleAddToRoutine = async (category: 'nappali' | 'smink' | 'esti') => {
    const cosmeticIdStr = selectedProductIds[category];
    if (!cosmeticIdStr) return;

    const cosmeticId = Number(cosmeticIdStr);

    try {
      const response = await fetch(`http://localhost:8080/api/cosmetics/audits?cosmeticId=${cosmeticId}&completed=false&date=${todayString}`, {
        method: 'POST',
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`A mentés sikertelen: ${errorText}`);
      }

      const auditRes = await fetch('http://localhost:8080/api/cosmetics/audits');
      const auditData = await auditRes.json();
      setAudits(Array.isArray(auditData) ? auditData : []);

      setSelectedProductIds(prev => ({ ...prev, [category]: '' }));
    } catch (error) {
      console.error('Mentési hiba:', error);
    }
  };

  // PUT: Státusz váltás
  const handleToggleAudit = async (audit: CosmeticAuditDto) => {
    if (!audit.id) return;

    try {
      const response = await fetch(`http://localhost:8080/api/cosmetics/audits/${audit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...audit, completed: !audit.completed }),
      });

      if (!response.ok) throw new Error('Frissítési hiba');

      const updatedAudits = audits.map(a => a.id === audit.id ? { ...a, completed: !a.completed } : a);
      setAudits(updatedAudits);
    } catch (err) {
      console.error('Hiba frissítéskor:', err);
    }
  };




  const routineColumns: { title: string; category: 'nappali' | 'smink' | 'esti' }[] = [
    { title: 'Nappali rutin', category: 'nappali' },
    { title: 'Mai smink', category: 'smink' },
    { title: 'Esti rutin', category: 'esti' },
  ];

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
        {routineColumns.map(col => {
          const categoryProducts = activeProducts.filter(p => p.category === col.category);

          return (
            <div className="routine-column" key={col.category}>
              <h3>{col.title}</h3>

              <ul className="item-list">
                {audits
                  .filter(audit => {
                    const prod = activeProducts.find(p => p.id === audit.cosmeticId);
                    return prod && prod.category === col.category && audit.date === todayString;
                  })
                  .map(audit => {
                    const product = activeProducts.find(p => p.id === audit.cosmeticId);
                    return (
                      <li key={audit.id} className="item-row">
                        <label className="item-label">
                          <input
                            type="checkbox"
                            checked={audit.completed || false}
                            onChange={() => handleToggleAudit(audit)}
                          />
                          <span className={audit.completed ? 'completed-text' : ''}>
                             {product ? `${product.name} - ${product.price != null ? product.price + ' Ft' : '0 Ft'}` : 'Ismeretlen termék'}
                          </span>
                        </label>
                      </li>
                    );
                  })}
              </ul>

              <div className="inline-add-box" style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <select
                  value={selectedProductIds[col.category] || ''}
                  onChange={(e) => setSelectedProductIds(prev => ({ ...prev, [col.category]: e.target.value }))}
                  className="custom-select"
                  style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                >
                  <option value="">Válassz terméket...</option>
                  {categoryProducts.map(prod => (
                    <option key={prod.id} value={prod.id}>
                      {prod.name}
                    </option>
                  ))}
                </select>
                <button className="save-btn" onClick={() => handleAddToRoutine(col.category)}>
                  + Hozzáadás a rutinhoz
                </button>
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
};
