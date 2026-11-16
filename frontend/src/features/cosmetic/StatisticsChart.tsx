import React from 'react';

interface CosmeticDto {
  id: number;
  name: string;
  category: 'nappali' | 'smink' | 'esti';
  price: number;
  active: boolean;
}

interface Props {
  products: CosmeticDto[];
}

export const StatisticsChart: React.FC<Props> = ({ products }) => {
  const safeProducts = Array.isArray(products) ? products : [];

  const nappaliSum = safeProducts
    .filter(p => p && p.category === 'nappali' && p.active !== false)
    .reduce((sum, p) => sum + (Number(p.price) || 0), 0);

  const sminkSum = safeProducts
    .filter(p => p && p.category === 'smink' && p.active !== false)
    .reduce((sum, p) => sum + (Number(p.price) || 0), 0);

  const estiSum = safeProducts
    .filter(p => p && p.category === 'esti' && p.active !== false)
    .reduce((sum, p) => sum + (Number(p.price) || 0), 0);

  const totalSum = nappaliSum + sminkSum + estiSum;

  const getWidth = (value: number) => {
    if (totalSum === 0) return 0;
    return Math.round((value / totalSum) * 100);
  };

  return (
    <div style={{
      padding: '30px',
      background: '#fff',
      borderRadius: '12px',
      maxWidth: '750px',
      margin: '30px auto',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
      fontFamily: 'sans-serif'
    }}>
      <h2 style={{ color: '#4a453f', textAlign: 'center', marginBottom: '8px' }}>Kategóriánkénti összegzés árak alapján</h2>


      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontWeight: '500', color: '#4a453f' }}>
            <span>Nappali rutin</span>
            <span>{nappaliSum} Ft ({getWidth(nappaliSum)}%)</span>
          </div>
          <div style={{ width: '100%', background: '#f0eae1', height: '28px', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ width: `${getWidth(nappaliSum)}%`, background: '#2caffe', height: '100%', transition: 'width 0.5s' }} />
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontWeight: '500', color: '#4a453f' }}>
            <span>Mai smink</span>
            <span>{sminkSum} Ft ({getWidth(sminkSum)}%)</span>
          </div>
          <div style={{ width: '100%', background: '#f0eae1', height: '28px', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ width: `${getWidth(sminkSum)}%`, background: '#544fc5', height: '100%', transition: 'width 0.5s' }} />
          </div>
        </div>

        {/* Esti rutin */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontWeight: '500', color: '#4a453f' }}>
            <span>Esti rutin</span>
            <span>{estiSum} Ft ({getWidth(estiSum)}%)</span>
          </div>
          <div style={{ width: '100%', background: '#f0eae1', height: '28px', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ width: `${getWidth(estiSum)}%`, background: '#00e272', height: '100%', transition: 'width 0.5s' }} />
          </div>
        </div>
      </div>

      <hr style={{ border: '0', borderTop: '1px solid #e3dbd0', margin: '30px 0' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f0eae1', padding: '15px 20px', borderRadius: '8px', fontSize: '1.2rem', color: '#4a453f' }}>
        <span><strong>Összesen:</strong></span>
        <strong>{totalSum} Ft</strong>
      </div>
    </div>
  );
};
