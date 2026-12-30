import { useEffect, useMemo, useState } from 'react';
import './StatisticsChart.css';

type Category = 'nappali' | 'smink' | 'esti';
type Period = '1' | '6' | '12' | 'all';
interface Entry {
  date: string;
  category: Category;
  productName: string;
  price: number;
  completed: boolean;
}

const categories: { id: Category; label: string }[] = [
  { id: 'nappali', label: 'Nappali rutin' },
  { id: 'smink', label: 'Mai smink' },
  { id: 'esti', label: 'Esti rutin' },
];
const periods: { id: Period; label: string }[] = [
  { id: '1', label: '1 hónap' }, { id: '6', label: '6 hónap' },
  { id: '12', label: '1 év' }, { id: 'all', label: 'Összes' },
];
const money = (value: number) => `${new Intl.NumberFormat('hu-HU').format(value)} Ft`;
const dateString = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function rangeFor(period: Period) {
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (period === 'all') return { to: dateString(yesterday) };
  const monthStart = new Date(today.getFullYear(), today.getMonth() - Number(period), 1);
  const lastDay = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();
  monthStart.setDate(Math.min(today.getDate(), lastDay));
  return { from: dateString(monthStart), to: dateString(yesterday) };
}

export const StatisticsChart = () => {
  const [period, setPeriod] = useState<Period>('1');
  const [visible, setVisible] = useState<Record<Category, boolean>>({ nappali: true, smink: true, esti: true });
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const range = rangeFor(period);
    const params = new URLSearchParams({ daily: 'true', to: range.to });
    if (range.from) params.set('from', range.from);
    setLoading(true);
    setError(false);
    fetch(`/api/audits/statistics?${params}`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Statistics request failed');
        return response.json() as Promise<Entry[]>;
      })
      .then(data => setEntries(data))
      .catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [period]);

  const rows = useMemo(() => {
    const byDate = new Map<string, Entry[]>();
    entries.forEach(entry => byDate.set(entry.date, [...(byDate.get(entry.date) ?? []), entry]));
    return [...byDate.entries()].sort(([a], [b]) => b.localeCompare(a));
  }, [entries]);
  const max = Math.max(0, ...rows.map(([, items]) => items.reduce((sum, item) =>
    sum + (visible[item.category] ? item.price : 0), 0)));

  return (
    <section className="statistics" aria-labelledby="statistics-title">
      <h2 id="statistics-title">Napi költségek</h2>
      <p>Korábbi napok termékeinek összege, a jelenlegi árak alapján.</p>
      <div className="statistics-controls" role="group" aria-label="Időszak">
        {periods.map(item => <button key={item.id} type="button" aria-pressed={period === item.id} onClick={() => setPeriod(item.id)}>{item.label}</button>)}
      </div>
      <fieldset className="statistics-legend">
        <legend>Kategóriák</legend>
        {categories.map(category => <label key={category.id}>
          <input type="checkbox" checked={visible[category.id]} onChange={() => setVisible(previous => ({ ...previous, [category.id]: !previous[category.id] }))} />
          <span className={`statistics-swatch ${category.id}`} />{category.label}
        </label>)}
      </fieldset>
      {loading ? <p role="status">Statisztika betöltése...</p> : error ? <p role="alert">Nem sikerült betölteni a statisztikát.</p> : rows.length === 0 ? <p>Nincs adat a kiválasztott időszakban.</p> : (
        <div className="statistics-scroll">
          <div className="statistics-axis"><span>Dátum</span><span>Ár (Ft): 0 — {money(max)}</span></div>
          {rows.map(([date, items]) => <div className="statistics-row" key={date}>
            <span className="statistics-date">{date}</span>
            <div className="statistics-bar">
              {categories.filter(category => visible[category.id]).map(category => {
                const categoryItems = items.filter(item => item.category === category.id);
                if (!categoryItems.length) return null;
                const sum = categoryItems.reduce((total, item) => total + item.price, 0);
                const description = `${category.label}: ${money(sum)}\n${categoryItems.map(item => `${item.productName}: ${money(item.price)} — ${item.completed ? 'Teljesítve' : 'Kihagyva'}`).join('\n')}`;
                return <div key={category.id} className={`statistics-segment ${category.id}`} style={{ width: max ? `${sum / max * 100}%` : '0%' }} tabIndex={0} title={description} aria-label={`${date}, ${description}`} />;
              })}
            </div>
            <span className="statistics-total">{money(items.reduce((sum, item) => sum + (visible[item.category] ? item.price : 0), 0))}</span>
          </div>)}
        </div>
      )}
    </section>
  );
};
