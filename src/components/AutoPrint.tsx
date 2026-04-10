'use client';

import { useEffect } from 'react';

export function AutoPrint() {
  useEffect(() => {
    // Dá um pequeno delay para garantir que as fontes/imagens renderizaram
    const timer = setTimeout(() => {
      window.print();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return null;
}
