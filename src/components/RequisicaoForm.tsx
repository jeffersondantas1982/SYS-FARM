'use client';

import { useState } from 'react';
import { criarRequisicao } from '@/actions/requisicao';

type Produto = { id: number; descricao: string; tipo: string };
type Armazem = { id: number; descricao: string; tipo: string };

export function RequisicaoForm({ 
  produtos, 
  usuarioArmazem, 
  userRole, 
  armazens 
}: { 
  produtos: Produto[], 
  usuarioArmazem?: Armazem,
  userRole?: string,
  armazens?: Armazem[]
}) {
  const [selectedArmazemId, setSelectedArmazemId] = useState(usuarioArmazem?.id || '');
  const [itens, setItens] = useState<{ produtoId: number, quantidade: number }[]>([]);
  const [loading, setLoading] = useState(false);

  const addItem = () => setItens([...itens, { produtoId: 0, quantidade: 1 }]);
  const removeItem = (i: number) => setItens(itens.filter((_, index) => index !== i));
  const updateItem = (i: number, field: string, val: string | number) => {
    const arr = [...itens];
    arr[i] = { ...arr[i], [field]: val };
    setItens(arr);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArmazemId) {
       alert("Selecione uma Unidade Solicitante ou vincule seu perfil a uma unidade no RH.");
       return;
    }
    if (itens.length === 0 || itens.some(i => i.produtoId === 0 || i.quantidade <= 0)) {
      alert("Adicione ao menos um insumo válido no pedido.");
      return;
    }

    setLoading(true);
    const result = await criarRequisicao(Number(selectedArmazemId), itens);
    setLoading(false);

    if (result.success) {
      setItens([]);
      alert("Requisição de Insumos gerada! A CAF acaba de receber o alerta no painel de Triagem.");
    } else {
      alert(result.error);
    }
  };

  if (!usuarioArmazem && userRole !== 'ADMIN') {
    return (
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', background: '#fee2e2', color: '#b91c1c' }}>
         <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>⚠️ Operação Bloqueada</h2>
         <p>Seu usuário não possui um local de trabalho configurado no RH. Você precisa estar vinculado a uma UBS ou Hospital para conseguir solicitar insumos à Central.</p>
      </div>
    )
  }

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
        Montar Carrinho de Pedidos p/ a CAF
      </h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 500 }}>
            Unidade Solicitante
          </label>
          {userRole === 'ADMIN' ? (
            <select 
              className="input-premium" 
              value={selectedArmazemId} 
              onChange={e => setSelectedArmazemId(e.target.value)}
              required
            >
              <option value="">-- Selecione a Unidade --</option>
              {armazens?.map(a => <option key={a.id} value={a.id}>{a.descricao} ({a.tipo})</option>)}
            </select>
          ) : (
            <input type="text" className="input-premium" value={`${usuarioArmazem?.descricao} (${usuarioArmazem?.tipo})`} disabled style={{ background: '#f3f4f6', cursor: 'not-allowed', fontWeight: 600, color: 'var(--primary-color)' }} />
          )}
          <p style={{ fontSize: '0.75rem', color: 'gray', marginTop: '0.3rem' }}>O pedido sairá automaticamente em nome dessa Unidade para a Central.</p>
        </div>

        <div style={{ border: '1px solid var(--glass-border)', padding: '1rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Itens Necessários no Estoque</h3>
            <button type="button" onClick={addItem} className="btn-premium inline" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
              + Adicionar Item
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {itens.map((item, index) => (
              <div key={index} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 2 }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Material / Medicamento</label>
                  <select className="input-premium" value={item.produtoId} onChange={e => updateItem(index, 'produtoId', Number(e.target.value))} required>
                    <option value="0">-- Selecione na Lista --</option>
                    {produtos.map(p => (
                      <option key={p.id} value={p.id}>{p.descricao}</option>
                    ))}
                  </select>
                </div>
                <div style={{ width: '120px' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Qtd Demandada</label>
                  <input type="number" className="input-premium" min="1" value={item.quantidade} onChange={e => updateItem(index, 'quantidade', Number(e.target.value))} required />
                </div>
                <div>
                  <button type="button" onClick={() => removeItem(index)} style={{ padding: '0.75rem', background: 'var(--danger-color)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>✕</button>
                </div>
              </div>
            ))}
            {itens.length === 0 && <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Carrinho vazio. Adicione os insumos que a sua unidade precisa.</p>}
          </div>
        </div>

        <button type="submit" className="btn-premium" disabled={loading || itens.length === 0} style={{ marginTop: '1rem' }}>
          {loading ? 'Transmitindo...' : 'Enviar Solicitação Deste Carrinho p/ CAF'}
        </button>
      </form>
    </div>
  );
}
