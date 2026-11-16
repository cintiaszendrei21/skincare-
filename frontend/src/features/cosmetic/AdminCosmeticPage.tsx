import React, { useEffect, useState } from 'react';
import './AdminCosmeticPage.css';


interface Cosmetic {
  id: number;
  name: string;
  category: string;
  price: number;
  active: boolean;
}

export default function AdminCosmeticPage() {
  // Állapotok
  const [cosmetics, setCosmetics] = useState<Cosmetic[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState<number | ''>('');

  // Új állapot a szerkesztéshez
  const [editingId, setEditingId] = useState<number | null>(null);

  // Adatok betöltése (GET)
  const fetchCosmetics = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/cosmetics');
      const data = await response.json();
      setCosmetics(data);
    } catch (error) {
      console.error('Hiba történt a betöltés során:', error);
    }
  };

  useEffect(() => {
    fetchCosmetics();
  }, []);

  // Új termék létrehozása (POST) vagy meglévő szerkesztése (PUT)
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId !== null) {
        // Szerkesztés (PUT)
        const cosmeticToUpdate = cosmetics.find((c) => c.id === editingId);
        await fetch(`http://localhost:8080/api/cosmetics/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            category,
            price: Number(price),
            active: cosmeticToUpdate ? cosmeticToUpdate.active : true,
          }),
        });
        setEditingId(null);
      } else {
        // Új termék (POST)
        await fetch('http://localhost:8080/api/cosmetics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            category,
            price: Number(price),
            active: true,
          }),
        });
      }
      setName('');
      setCategory('');
      setPrice('');
      fetchCosmetics();
    } catch (error) {
      console.error('Hiba a mentés során:', error);
    }
  };

  // Státusz váltás (PUT) - Aktív / Inaktív
  const handleToggleActive = async (cosmetic: Cosmetic) => {
    try {
      await fetch(`http://localhost:8080/api/cosmetics/${cosmetic.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cosmetic.name,
          category: cosmetic.category,
          price: cosmetic.price,
          active: !cosmetic.active,
        }),
      });
      fetchCosmetics();
    } catch (error) {
      console.error('Hiba a frissítés során:', error);
    }
  };

  // Szerkesztés gomb
  const handleStartEdit = (cosmetic: Cosmetic) => {
    setEditingId(cosmetic.id);
    setName(cosmetic.name);
    setCategory(cosmetic.category);
    setPrice(cosmetic.price);
  };

  // Szerkesztés megszakítása
  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setCategory('');
    setPrice('');
  };

  return (
    <div className="admin-container">
      <h2>Kozmetikumok</h2>


      <form onSubmit={handleFormSubmit} className="admin-form">
        <input
          type="text"
          placeholder="Termék neve"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Termék ára (Ft)"
          value={price}
          onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
          required
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          <option value="">Válassz kategóriát...</option>
          <option value="nappali">Nappali rutin</option>
          <option value="smink">Mai smink</option>
          <option value="esti">Esti rutin</option>
        </select>

        <button type="submit">
          {editingId !== null ? 'Módosítás mentése' : '+ Új termék hozzáadása'}
        </button>

        {editingId !== null && (
          <button type="button" onClick={handleCancelEdit} className="btn-cancel">
            Mégse
          </button>
        )}
      </form>
      <div className="cosmetics-list">
        {cosmetics.map((item) => (
          <div key={item.id} className="cosmetic-item">
            <span>
              <strong>{item.name}</strong> ({item.category}) - <strong>{item.price != null ? `${item.price} Ft` : '0 Ft'}</strong>
            </span>
            <div className="admin-actions">
              <button
                onClick={() => handleStartEdit(item)}
                className="btn-edit"
              >
                Szerkesztés
              </button>
              <button
                onClick={() => handleToggleActive(item)}
                className={item.active ? 'btn-active' : 'btn-inactive'}
              >
                {item.active ? 'Aktív' : 'Inaktív'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
