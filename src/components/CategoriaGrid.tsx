'use client';

import { useState } from 'react';
import { createCategoria, updateCategoria, deleteCategoria } from '@/actions/categoria';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function CategoriaGrid({ categorias }: { categorias: any[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ nome: '' });
  const [loading, setLoading] = useState(false);

  const handleEdit = (cat: any) => {
    setEditingId(cat.id);
    setFormData({ nome: cat.nome });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ nome: '' });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Deseja excluir esta Categoria do catálogo? Produtos amarrados não deixarão ser deletada.')) return;
    setLoading(true);
    const res = await deleteCategoria(id);
    setLoading(false);
    if (res?.success) window.location.reload(); else alert(res?.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (editingId) {
       const res = await updateCategoria(editingId, formData);
       if (res?.success) {
         setEditingId(null);
         window.location.reload();
       } else {
         alert(res?.error);
       }
    } else {
       const res = await createCategoria(formData); 
       if (res?.success) {
         setFormData({ nome: '' });
         window.location.reload();
       } else {
         alert(res?.error);
       }
    }
    setLoading(false);
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: editingId ? 'var(--accent-color)' : 'var(--success-color)' }}>
        {editingId ? 'Editando Categoria' : 'Categorias e Grupos'}
      </h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Nome da Categoria</label>
          <input type="text" className="input-premium" required value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} placeholder="Ex: Analgésicos Familiares" />
        </div>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button type="submit" className="btn-premium inline" disabled={loading} style={{ flex: 1, backgroundColor: 'var(--success-color)' }}>
            {editingId ? '💾 Salvar Edição' : '✚ Adicionar Categoria'}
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
              <th>Nome da Categoria / Grupo</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {categorias.map((cat: any) => (
              <tr key={cat.id}>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>#{cat.id}</td>
                <td style={{ fontWeight: 600 }}>{cat.nome}</td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => handleEdit(cat)} className="glass-panel" style={{ padding: '0.5rem', cursor: 'pointer', border: 'none', background: 'white' }}>✏️</button>
                    <button type="button" onClick={() => handleDelete(cat.id)} className="glass-panel" style={{ padding: '0.5rem', cursor: 'pointer', border: 'none', background: 'white' }}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {categorias.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>Nenhuma categoria cadastrada.</p>}
      </div>
    </div>
  );
}
