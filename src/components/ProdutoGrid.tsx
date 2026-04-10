'use client';

import { useState } from 'react';
import { createProduto } from '@/actions/produto';
import { updateProduto, deleteProduto } from '@/actions/produto';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ProdutoGrid({ produtos, categorias }: { produtos: any[], categorias: any[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ descricao: '', tipo: 'Medicamento', precoUnitario: '', grupoProdutoId: '0' });
  const [loading, setLoading] = useState(false);

  const handleEdit = (prod: any) => {
    setEditingId(prod.id);
    setFormData({ 
      descricao: prod.descricao, 
      tipo: prod.tipo, 
      precoUnitario: prod.precoUnitario?.toString() || '',
      grupoProdutoId: prod.grupoProdutoId?.toString() || '0'
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ descricao: '', tipo: 'Medicamento', precoUnitario: '', grupoProdutoId: '0' });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Deseja excluir este catálogo? Produtos que já deram entrada na CAF não podem ser excluídos.')) return;
    setLoading(true);
    const res = await deleteProduto(id);
    setLoading(false);
    if (res?.success) window.location.reload(); else alert(res?.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (editingId) {
       const res = await updateProduto(editingId, formData);
       if (res?.success) {
         setEditingId(null);
         window.location.reload();
       } else {
         alert(res?.error);
       }
    } else {
       const form = new FormData();
       form.append('descricao', formData.descricao);
       form.append('tipo', formData.tipo);
       if(formData.precoUnitario) form.append('precoUnitario', formData.precoUnitario);
       if(formData.grupoProdutoId !== '0') form.append('grupoProdutoId', formData.grupoProdutoId);
       await createProduto(form); 
       setFormData({ descricao: '', tipo: 'Medicamento', precoUnitario: '', grupoProdutoId: '0' });
       window.location.reload();
    }
    setLoading(false);
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: editingId ? 'var(--accent-color)' : 'var(--accent-color)' }}>
        {editingId ? 'Editando Material' : 'Catálogo de Produtos'}
      </h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Descrição Comercial / Genérico</label>
          <input type="text" className="input-premium" required value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} placeholder="Ex: Paracetamol 500mg" />
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Tipo Físico</label>
            <select className="input-premium" required value={formData.tipo} onChange={e => setFormData({...formData, tipo: e.target.value})}>
              <option value="Medicamento">Medicamento</option>
              <option value="Material">Material Médico</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Categoria (Grupo Base)</label>
            <select className="input-premium" value={formData.grupoProdutoId} onChange={e => setFormData({...formData, grupoProdutoId: e.target.value})}>
              <option value="0">-- Nenhuma (Opcional) --</option>
              {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Apresentação / Qtd. Itens</label>
            <input type="number" step="0.01" className="input-premium" value={formData.precoUnitario} onChange={e => setFormData({...formData, precoUnitario: e.target.value})} placeholder="Ex: Caixa com 50" />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
          <button type="submit" className="btn-premium inline" disabled={loading} style={{ flex: 1, backgroundColor: 'var(--accent-color)' }}>
            {editingId ? '💾 Salvar Edição' : '✚ Registrar Produto'}
          </button>
          {editingId && (
            <button type="button" onClick={handleCancel} className="btn-premium inline" style={{ flex: 0.5, background: 'var(--text-muted)' }}>Cancelar</button>
          )}
        </div>
      </form>

      <div style={{ overflowX: 'auto' }}>
        <table className="table-premium">
          <thead>
            <tr>
              <th>ID</th>
              <th>Material / Medicamento</th>
              <th>Tipo</th>
              <th>Categoria</th>
              <th>Estoque Global</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {produtos.map((prod: any) => (
              <tr key={prod.id}>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>#{prod.id}</td>
                <td style={{ fontWeight: 600 }}>{prod.descricao}</td>
                <td>
                  <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', background: 'hsl(var(--muted))', borderRadius: '4px' }}>
                    {prod.tipo}
                  </span>
                </td>
                <td>{prod.grupoProduto?.nome || <span style={{ opacity: 0.4 }}>Sem Categoria</span>}</td>
                <td style={{ fontWeight: 700, color: prod.quantidadeAtual < 10 ? 'var(--danger-color)' : 'inherit' }}>
                  {prod.quantidadeAtual}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => handleEdit(prod)} className="glass-panel" style={{ padding: '0.5rem', cursor: 'pointer', border: 'none', background: 'white' }}>✏️</button>
                    <button type="button" onClick={() => handleDelete(prod.id)} className="glass-panel" style={{ padding: '0.5rem', cursor: 'pointer', border: 'none', background: 'white' }}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {produtos.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>Catálogo vazio.</p>}
      </div>
    </div>
  );
}
