import React, { useState, useEffect } from 'react';
import { CosmeticPage } from './features/cosmetic/CosmeticPage';
import AdminCosmeticPage from './features/cosmetic/AdminCosmeticPage';
import { HistoryPage } from './features/cosmetic/HistoryPage';
import { StatisticsChart } from './features/cosmetic/StatisticsChart';

export default function App() {
  const [currentView, setCurrentView] = useState<'main' | 'admin' | 'history' | 'statistics'>('main');
  const [products, setProducts] = useState<any[]>([]);

  // Lekérjük a termékeket, hogy a statisztika komponens is lássa őket
  useEffect(() => {
    fetch('http://localhost:8080/api/cosmetics')
      .then(res => res.json())
      .then(data => setProducts(Array.isArray(data) ? data : []))
      .catch(err => console.error('Hiba a termékek lekérésekor:', err));
  }, []);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9f6f0' }}>

      {/* Navigációs menüsor */}
      <div style={{
        padding: '15px',
        textAlign: 'center',
        background: '#f0eae1',
        borderBottom: '1px solid #e3dbd0',
        marginBottom: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
      }}>
        <button
          onClick={() => setCurrentView('main')}
          style={{
            marginRight: '10px',
            padding: '8px 18px',
            cursor: 'pointer',
            backgroundColor: currentView === 'main' ? '#d0c4b4' : '#ffffff',
            border: '1px solid #d0c4b4',
            borderRadius: '6px',
            fontWeight: currentView === 'main' ? 'bold' : 'normal',
            color: '#4a453f'
          }}
        >
          Főoldal
        </button>
        <button
          onClick={() => setCurrentView('admin')}
          style={{
            marginRight: '10px',
            padding: '8px 18px',
            cursor: 'pointer',
            backgroundColor: currentView === 'admin' ? '#d0c4b4' : '#ffffff',
            border: '1px solid #d0c4b4',
            borderRadius: '6px',
            fontWeight: currentView === 'admin' ? 'bold' : 'normal',
            color: '#4a453f'
          }}
        >
          Termékek
        </button>
        <button
          onClick={() => setCurrentView('history')}
          style={{
            marginRight: '10px',
            padding: '8px 18px',
            cursor: 'pointer',
            backgroundColor: currentView === 'history' ? '#d0c4b4' : '#ffffff',
            border: '1px solid #d0c4b4',
            borderRadius: '6px',
            fontWeight: currentView === 'history' ? 'bold' : 'normal',
            color: '#4a453f'
          }}
        >
          Előzmények
        </button>
        <button
          onClick={() => setCurrentView('statistics')}
          style={{
            padding: '8px 18px',
            cursor: 'pointer',
            backgroundColor: currentView === 'statistics' ? '#d0c4b4' : '#ffffff',
            border: '1px solid #d0c4b4',
            borderRadius: '6px',
            fontWeight: currentView === 'statistics' ? 'bold' : 'normal',
            color: '#4a453f'
          }}
        >
          Statisztika
        </button>
      </div>

      {/* Oldalak megjelenítése */}
      {currentView === 'main' && <CosmeticPage />}
      {currentView === 'admin' && <AdminCosmeticPage />}
      {currentView === 'history' && <HistoryPage />}
      {currentView === 'statistics' && <StatisticsChart products={products} />}
    </div>
  );
}
