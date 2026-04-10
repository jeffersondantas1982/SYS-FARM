'use client';

import { useState } from 'react';
import { registrarEntrada } from '@/actions/movimentacao';

type Produto = { id: number; descricao: string; tipo: string };
type Armazem = { id: number; descricao: string; tipo: string };

export function EntradaForm({ produtos, armazens }: { produtos: Produto[], armazens: Armazem[] }) {
  const [armazemId, setArmazemId] = useState('');
  const [itens, setItens] = useState<{ produtoId: number, quantidade: number, lote: string, dataValidade: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const addItem = () => {
    setItens([...itens, { produtoId: 0, quantidade: 1, lote: '', dataValidade: '' }]);
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const newItens = [...itens];
    newItens[index] = { ...newItens[index], [field]: value };
    setItens(newItens);
  };

  const removeItem = (index: number) => {
    setItens(itens.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!armazemId || itens.length === 0 || itens.some(i => i.produtoId === 0 || i.quantidade <= 0 || !i.lote || !i.dataValidade)) {
      alert("Preencha o Armazém, escolha produtos válidos, e forneça o Número do Lote e Data de Validade para todos os itens.");
      return;
    }

    setLoading(true);
    const result = await registrarEntrada(Number(armazemId), itens);
    setLoading(false);

    if (result.success) {
      setArmazemId('');
      setItens([]);
      alert("Entrada registrada com sucesso!");
    } else {
      alert(result.error);
    }
  };

  const cafs = armazens.filter(a => a.tipo === 'CAF');

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
        Registrar Entrada de Materiais (Recepção CAF)
      </h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 500 }}>
            Local de Recebimento (Destino)
          </label>
          <select 
            className="input-premium" 
            value={armazemId} 
            onChange={e => setArmazemId(e.target.value)}
            required
          >
            <option value="">-- Selecione o CAF --</option>
            {cafs.map(caf => (
              <option key={caf.id} value={caf.id}>{caf.descricao} (CAF Central)</option>
            ))}
            {cafs.length === 0 && armazens.length > 0 && armazens.map(arm => (
              <option key={arm.id} value={arm.id}>{arm.descricao}</option>
            ))}
          </select>
          {cafs.length === 0 && <p style={{ fontSize: '0.75rem', color: 'var(--danger-color)', marginTop: '0.25rem' }}>Aviso: Nenhum local do tipo 'CAF' encontrado. Mostrando todos os locais.</p>}
        </div>

        <div style={{ border: '1px solid var(--glass-border)', padding: '1rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Itens da Nota / Entrada</h3>
            <button type="button" onClick={addItem} className="btn-premium inline" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
              + Adicionar Item
            </button>
          </div>

          {itens.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Nenhum item adicionado à lista de entrada.</p>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {itens.map((item, index) => (
              <div key={index} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 2 }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Produto</label>
                  <select 
                    className="input-premium" 
                    value={item.produtoId} 
                    onChange={e => updateItem(index, 'produtoId', Number(e.target.value))}
                    required
                  >
                    <option value="0">-- Selecione --</option>
                    {produtos.map(p => (
                      <option key={p.id} value={p.id}>{p.descricao} ({p.tipo})</option>
                    ))}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Lote (Req)</label>
                  <input 
                    type="text" 
                    className="input-premium" 
                    placeholder="Lote Num"
                    value={item.lote}
                    onChange={e => updateItem(index, 'lote', e.target.value)}
                    required
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Validade (Req)</label>
                  <input 
                    type="date" 
                    className="input-premium" 
                    title="Vencimento do lote"
                    value={item.dataValidade}
                    onChange={e => updateItem(index, 'dataValidade', e.target.value)}
                    required
                  />
                </div>
                <div style={{ width: '100px' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Qtd.</label>
                  <input 
                    type="number" 
                    className="input-premium" 
                    min="1"
                    value={item.quantidade}
                    onChange={e => updateItem(index, 'quantidade', Number(e.target.value))}
                    required
                  />
                </div>
                <div>
                  <button type="button" onClick={() => removeItem(index)} style={{ padding: '0.75rem', background: 'var(--danger-color)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-premium" disabled={loading || itens.length === 0} style={{ marginTop: '1rem' }}>
          {loading ? 'Processando Entrada...' : 'Confirmar e Atualizar Estoque'}
        </button>
      </form>
    </div>
  );
}
