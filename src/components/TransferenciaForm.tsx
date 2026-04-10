'use client';

import { useState } from 'react';
import { registrarTransferencia } from '@/actions/movimentacao';

type Produto = { id: number; descricao: string; tipo: string; quantidadeAtual: number };
type Armazem = { id: number; descricao: string; tipo: string };

export function TransferenciaForm({ produtos, armazens }: { produtos: Produto[], armazens: Armazem[] }) {
  const [origemId, setOrigemId] = useState('');
  const [destinoId, setDestinoId] = useState('');
  const [itens, setItens] = useState<{ produtoId: number, quantidade: number }[]>([]);
  const [loading, setLoading] = useState(false);

  const addItem = () => {
    setItens([...itens, { produtoId: 0, quantidade: 1 }]);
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
    if (!origemId || !destinoId || itens.length === 0 || itens.some(i => i.produtoId === 0 || i.quantidade <= 0)) {
      alert("Preencha Origem, Destino e adicione itens válidos.");
      return;
    }

    if (origemId === destinoId) {
      alert("Armazém de origem não pode ser o mesmo de destino.");
      return;
    }

    setLoading(true);
    const result = await registrarTransferencia(Number(origemId), Number(destinoId), itens);
    setLoading(false);

    if (result.success) {
      setDestinoId('');
      setItens([]);
      alert("Distribuição/Transferência realizada com sucesso!");
    } else {
      alert(result.error);
    }
  };

  const cafs = armazens.filter(a => a.tipo === 'CAF');
  const unidadesSaude = armazens.filter(a => 
    a.tipo.includes('Farmacia') || 
    ['UBS', 'Hospital'].includes(a.tipo)
  );

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
        Transferir Estoque (CAF ➔ Unidades)
      </h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '2rem' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 500 }}>
              Armazém de Origem (Remetente)
            </label>
            <select 
              className="input-premium" 
              value={origemId} 
              onChange={e => setOrigemId(e.target.value)}
              required
            >
              <option value="">-- Selecione a Origem --</option>
              {cafs.map(caf => (
                <option key={caf.id} value={caf.id}>{caf.descricao} ({caf.tipo})</option>
              ))}
              {cafs.length === 0 && <option disabled>Cadastre um armazém tipo CAF primeiro.</option>}
            </select>
          </div>

          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 500 }}>
              Armazém de Destino (Recebedor)
            </label>
            <select 
              className="input-premium" 
              value={destinoId} 
              onChange={e => setDestinoId(e.target.value)}
              required
            >
              <option value="">-- Selecione o Destino (Hospital/UBS) --</option>
              {unidadesSaude.map(unit => (
                <option key={unit.id} value={unit.id}>{unit.descricao} ({unit.tipo})</option>
              ))}
               {unidadesSaude.length === 0 && <option disabled>Cadastre armazéns (UBS/Hospital) primeiro.</option>}
            </select>
          </div>
        </div>

        <div style={{ border: '1px solid var(--glass-border)', padding: '1rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Itens para Solicitação de Transferência</h3>
            <button type="button" onClick={addItem} className="btn-premium inline" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
              + Adicionar Item
            </button>
          </div>

          {itens.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Nenhum item adicionado à transferência.</p>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {itens.map((item, index) => {
               // Find global quantity just for simple visual reference
               const prodObj = produtos.find(p => p.id === item.produtoId);
               const estoqueGlobalStr = prodObj ? `(Estoque Global: ${prodObj.quantidadeAtual})` : '';

               return (
              <div key={index} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 2 }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Produto {estoqueGlobalStr}</label>
                  <select 
                    className="input-premium" 
                    value={item.produtoId} 
                    onChange={e => updateItem(index, 'produtoId', Number(e.target.value))}
                    required
                  >
                    <option value="0">-- Selecione --</option>
                    {produtos.map(p => (
                      <option key={p.id} value={p.id}>{p.descricao}</option>
                    ))}
                  </select>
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
            )})}
          </div>
        </div>

        <button type="submit" className="btn-premium" disabled={loading || itens.length === 0} style={{ marginTop: '1rem' }}>
          {loading ? 'Processando...' : 'Confirmar e Transferir Estoque'}
        </button>
      </form>
    </div>
  );
}
