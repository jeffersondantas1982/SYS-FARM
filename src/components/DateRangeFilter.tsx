'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calendar as CalendarIcon, Filter } from 'lucide-react';

export function DateRangeFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [start, setStart] = useState(searchParams.get('start') || '');
  const [end, setEnd] = useState(searchParams.get('end') || '');

  const handleFilter = () => {
    if (!start && !end) {
      router.push('/dashboard/movimentacoes');
      return;
    }
    
    const params = new URLSearchParams(searchParams.toString());
    params.delete('p'); // Limpa o filtro rápido se estiver usando data customizada
    if (start) params.set('start', start); else params.delete('start');
    if (end) params.set('end', end); else params.delete('end');
    
    router.push(`/dashboard/movimentacoes?${params.toString()}`);
  };

  const inputStyle = {
    padding: '0.4rem 0.6rem',
    borderRadius: '8px',
    border: '1.5px solid hsl(var(--border))',
    fontSize: '0.9rem',
    fontFamily: 'inherit',
    outline: 'none',
    width: '140px'
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: '1.5rem', borderLeft: '1.5px solid hsl(var(--border))', paddingLeft: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>De:</span>
        <input 
          type="date" 
          value={start} 
          onChange={(e) => setStart(e.target.value)} 
          style={inputStyle} 
        />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Até:</span>
        <input 
          type="date" 
          value={end} 
          onChange={(e) => setEnd(e.target.value)} 
          style={inputStyle} 
        />
      </div>
      <button 
        onClick={handleFilter}
        style={{
          padding: '0.4rem 1rem',
          borderRadius: '8px',
          background: 'hsl(var(--primary))',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          fontWeight: 700,
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem'
        }}
      >
        <Filter size={14} /> Filtrar
      </button>
    </div>
  );
}
