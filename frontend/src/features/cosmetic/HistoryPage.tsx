import React, { useState, useEffect } from 'react';
import './History.css';

interface CosmeticDto {
  id: number;
  name: string;
  category: 'nappali' | 'smink' | 'esti';
  active: boolean;
}

interface CosmeticAuditDto {
  id?: number;
  cosmeticId: number;
  completed: boolean;
  date: string;
}

export const HistoryPage: React.FC = () => {
  const [audits, setAudits] = useState<CosmeticAuditDto[]>([]);
  const [products, setProducts] = useState<CosmeticDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null); // Ha null, akkor a hónap kártyák látszanak egymás mellett. Ha van érték, akkor az adott hónap napjai!
  const [editingDate, setEditingDate] = useState<string | null>(null);

  const todayString = new Date().toISOString().split('T')[0];

  const fetchHistoryData = async () => {
    try {
      const prodRes = await fetch('http://localhost:8080/api/cosmetics');
      const prodData = await prodRes.json();
      setProducts(Array.isArray(prodData) ? prodData : []);

      const auditRes = await fetch('http://localhost:8080/api/cosmetics/audits');
      const auditData = await auditRes.json();
      const loadedAudits = Array.isArray(auditData) ? auditData : [];
      setAudits(loadedAudits);

      setLoading(false);
    } catch (err) {
      console.error('Hiba az előzmények betöltésekor:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryData();
  }, []);

  const handleToggleAudit = async (audit: CosmeticAuditDto) => {
    const updatedAudit = { ...audit, completed: !audit.completed };

    try {
      const response = await fetch(`http://localhost:8080/api/cosmetics/audits/${audit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedAudit),
      });

      if (response.ok) {
        setAudits(prevAudits =>
          prevAudits.map(a =>
            a.id === audit.id || (a.date === audit.date && a.cosmeticId === audit.cosmeticId)
              ? updatedAudit
              : a
          )
        );
      }
    } catch (err) {
      console.error('Hiba a státusz módosításakor:', err);
    }
  };

  if (loading) {
    return <div className="loading">Előzmények betöltése...</div>;
  }

  const pastAudits = audits.filter(audit => audit.date !== todayString);


  const availableMonths = Array.from(
    new Set(pastAudits.map(a => a.date.substring(0, 7)))
  ).sort().reverse() as string[];


  const filteredDates = selectedMonth
    ? Array.from(
        new Set(
          pastAudits
            .filter(a => a.date.startsWith(selectedMonth))
            .map(a => a.date)
        )
      ).sort().reverse()
    : [];

  return (
    <div className="cosmetics-page">
      <header className="mirror-section">
        <div className="history-header-circle">
          <span className="history-header-title">Előzmények</span>
        </div>
      </header>

      <div className="history-container">
        {availableMonths.length === 0 ? (
          <p className="no-history">Még nincsenek korábbi napokról mentett adatok.</p>
        ) : selectedMonth === null ? (
          <div className="month-cards-grid">
            {availableMonths.map(month => {
              const daysCount = new Set(
                pastAudits.filter(a => a.date.startsWith(month)).map(a => a.date)
              ).size;

              return (
                <div
                  key={month}
                  className="month-selection-card"
                  onClick={() => setSelectedMonth(month)}
                >
                  <div className="month-card-title">{month}</div>
                  <div className="month-card-subtitle">{daysCount} rögzített nap</div>
                  <div className="month-card-action">Részletek</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="detailed-month-view">
            <button
              className="back-to-months-btn"
              onClick={() => {
                setSelectedMonth(null);
                setEditingDate(null);
              }}
            >
              Vissza
            </button>

            <h2 className="selected-month-heading">{selectedMonth} havi előzmények</h2>

            {filteredDates.length === 0 ? (
              <p className="no-history">Nincs adat a kiválasztott hónapban.</p>
            ) : (
              filteredDates.map(date => {
                const isEditing = editingDate === date;
                return (
                  <div key={date} className="history-day-card">
                    <div className="history-card-header">
                      <h3 className="history-date-title">{date}</h3>
                      <button
                        onClick={() => setEditingDate(isEditing ? null : date)}
                        className={`edit-btn ${isEditing ? 'active' : ''}`}
                      >
                        {isEditing ? 'Kész' : 'Szerkesztés'}
                      </button>
                    </div>

                    <ul className="item-list">
                      {pastAudits
                        .filter(audit => audit.date === date)
                        .map(audit => {
                          const product = products.find(p => p.id === audit.cosmeticId);
                          if (!product) return null;
                          return (
                            <li key={audit.id || audit.cosmeticId} className="item-row">
                              <span className={audit.completed ? 'completed-text' : 'item-name'}>
                                {product.name}
                              </span>

                              {isEditing ? (
                                <button
                                  onClick={() => handleToggleAudit(audit)}
                                  className={`status-badge ${audit.completed ? 'status-done' : 'status-undone'}`}
                                  style={{ cursor: 'pointer', border: 'none' }}
                                >
                                  {audit.completed ? 'Teljesítve (Módosítás)' : 'Kihagyva (Módosítás)'}
                                </button>
                              ) : (
                                <span className={`status-badge ${audit.completed ? 'status-done' : 'status-undone'}`}>
                                  {audit.completed ? 'Teljesítve' : 'Kihagyva'}
                                </span>
                              )}
                            </li>
                          );
                        })}
                    </ul>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
