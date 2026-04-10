'use client';

import { useState } from 'react';
import { performAjuste } from '@/actions/inventario';
import { Search, MapPin, Package, AlertCircle, Save, Undo2 } from 'lucide-react';

export function InventarioForm({ 
  armazens, 
  estoqueDisponivel 
}: { 
  armazens: any[], 
  estoqueDisponivel: any[] 
}) {
  const [selectedArmazemId, setSelectedArmazemId] = useState(armazens[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [loteSearch, setLoteSearch] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Extrair categorias únicas dos produtos disponíveis
  const categorias = Array.from(new Set(estoqueDisponivel.map(item => item.produto.grupoProduto?.nome).filter(Boolean)));

  // Filtrar estoque pelo armazém, busca de produto, lote e categoria
  const itensFiltrados = estoqueDisponivel.filter(item => {
    const matchesArmazem = item.armazemId === parseInt(selectedArmazemId);
    const matchesSearch = item.produto.descricao.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLote = !loteSearch || (item.lote?.numeroLote || '').toLowerCase().includes(loteSearch.toLowerCase());
    const matchesCat = !selectedCategoria || item.produto.grupoProduto?.nome === selectedCategoria;
    
    return matchesArmazem && matchesSearch && matchesLote && matchesCat;
  });

  const handleAjuste = async (item: any, novaQtd: string) => {
    const qtd = parseFloat(novaQtd);
    if (isNaN(qtd) || qtd < 0) {
      alert("Por favor, insira uma quantidade válida.");
      return;
    }

    setLoading(true);
    const res = await performAjuste(
      item.armazemId,
      item.produtoId,
      item.loteId,
      qtd,
      "Ajuste de inventário conforme recontagem física."
    );
    setLoading(false);

    if (res.success) {
      setMessage({ type: 'success', text: `Estoque de ${item.produto.descricao} ajustado com sucesso!` });
      setTimeout(() => window.location.reload(), 1500);
    } else {
      setMessage({ type: 'error', text: res.error || 'Erro ao realizar ajuste.' });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header & Controls */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1fr', gap: '1.25rem', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              <MapPin size={12} /> Local / CAF
            </label>
            <select 
              className="input-premium" 
              style={{ width: '100%' }}
              value={selectedArmazemId}
              onChange={e => setSelectedArmazemId(e.target.value)}
            >
              {armazens.map(a => <option key={a.id} value={a.id}>{a.descricao}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              <Search size={12} /> Produto (Descrição)
            </label>
            <input 
              type="text" 
              className="input-premium" 
              style={{ width: '100%' }}
              placeholder="Ex: Amoxicilina..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Lote
            </label>
            <input 
              type="text" 
              className="input-premium" 
              style={{ width: '100%' }}
              placeholder="Filtro de Lote"
              value={loteSearch}
              onChange={e => setLoteSearch(e.target.value)}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Categoria
            </label>
            <select 
              className="input-premium" 
              style={{ width: '100%' }}
              value={selectedCategoria}
              onChange={e => setSelectedCategoria(e.target.value)}
            >
              <option value="">Todas</option>
              {categorias.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {message && (
        <div style={{ 
          padding: '1rem', 
          borderRadius: 'var(--radius)', 
          background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          color: message.type === 'success' ? '#059669' : '#dc2626',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontWeight: 600
        }}>
          {message.type === 'success' ? <Save size={20} /> : <AlertCircle size={20} />}
          {message.text}
        </div>
      )}

      {/* Itens List */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Saldos Encontrados</h2>
        
        {itensFiltrados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.5 }}>
            Use os filtros acima para listar os produtos deste local.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {itensFiltrados.map(item => (
              <ItemAjusteRow key={item.id} item={item} onConfirm={handleAjuste} loading={loading} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ItemAjusteRow({ item, onConfirm, loading }: { item: any, onConfirm: Function, loading: boolean }) {
  const [val, setVal] = useState(item.quantidade.toString());

  return (
    <div className="glass-panel" style={{ 
      padding: '1rem 1.5rem', 
      display: 'grid', 
      gridTemplateColumns: '2fr 1fr 1fr 1fr auto', 
      alignItems: 'center', 
      gap: '1rem',
      background: 'white'
    }}>
      <div>
        <div style={{ fontWeight: 700 }}>{item.produto.descricao}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.produto.grupoProduto?.nome || 'Geral'}</div>
      </div>
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Lote / Venc.</div>
        <div style={{ fontWeight: 600 }}>{item.lote?.numeroLote || 'S/L'}</div>
      </div>
      <div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Saldo Atual</div>
        <div style={{ fontWeight: 700, color: 'hsl(var(--primary))' }}>{item.quantidade} {item.produto.unidadeMedida?.sigla}</div>
      </div>
      <div>
        <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Qtd Real Contada</label>
        <input 
          type="number" 
          className="input-premium" 
          value={val} 
          onChange={e => setVal(e.target.value)}
          style={{ padding: '0.5rem', width: '100px' }}
        />
      </div>
      <div>
        <button 
          className="btn-premium"
          disabled={loading || parseFloat(val) === item.quantidade}
          onClick={() => onConfirm(item, val)}
          style={{ padding: '0.6rem 1rem', fontSize: '0.8rem' }}
        >
          {loading ? '...' : 'Atualizar'}
        </button>
      </div>
    </div>
  );
}
