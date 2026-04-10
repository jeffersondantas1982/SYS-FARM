'use client';

import { Printer } from 'lucide-react';

export function PrintButton() {
  return (
    <button 
      onClick={() => window.print()}
      className="btn-premium"
      style={{ gap: '0.4rem', background: '#4b5563', color: 'white' }}
    >
      <Printer size={18} /> Imprimir Relatório
    </button>
  );
}
