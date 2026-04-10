'use client';

import { useState } from 'react';
import { createArmazem } from '@/actions/armazem';
import { updateArmazem, deleteArmazem } from '@/actions/armazem';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ArmazemGrid({ armazens }: { armazens: any[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ descricao: '', tipo: 'Farmacia Hospital' });
  const [loading, setLoading] = useState(false);

  const handleEdit = (arm: any) => {
    setEditingId(arm.id);
    setFormData({ descricao: arm.descricao, tipo: arm.tipo });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ descricao: '', tipo: 'Farmacia Hospital' });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Deseja excluir este local? Locais com estoque não podem ser excluídos.')) return;
    setLoading(true);
    const res = await deleteArmazem(id);
    setLoading(false);
    if (res?.success) window.location.reload(); else alert(res?.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (editingId) {
       const res = await updateArmazem(editingId, formData);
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
       await createArmazem(form); // a rota foi construida com base em formData
       setFormData({ descricao: '', tipo: 'Farmacia Hospital' });
       window.location.reload();
    }
    setLoading(false);
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: editingId ? 'var(--accent-color)' : 'var(--primary-color)' }}>
        {editingId ? 'Editando Armazém' : 'Locais de Armazenagem'}
      </h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Descrição (Nome do Setor)</label>
          <input type="text" className="input-premium" required value={formData.descricao} onChange={e => setFormData({...formData, descricao: e.target.value})} placeholder="Ex: Farmácia Principal" />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Tipo / Perfil do Local</label>
          <select className="input-premium" required value={formData.tipo} onChange={e => setFormData({...formData, tipo: e.target.value})}>
            <option value="CAF">CAF (Central de Abastecimento)</option>
            <option value="Farmacia Hospital">Farmácia do Hospital</option>
            <option value="Farmacia UBS">Farmácia da UBS</option>
            <option value="Farmacia CAF">Farmácia Polo CAF</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button type="submit" className="btn-premium inline" disabled={loading} style={{ flex: 1 }}>
            {editingId ? '💾 Salvar Edição' : '✚ Adicionar Armazém'}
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
              <th>Nome / Descrição do Local</th>
              <th>Tipo / Perfil</th>
              <th style={{ textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {armazens.map((arm: any) => (
              <tr key={arm.id}>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>#{arm.id}</td>
                <td style={{ fontWeight: 600 }}>{arm.descricao}</td>
                <td>
                  <span style={{ 
                    padding: '0.25rem 0.75rem', 
                    background: arm.tipo === 'CAF' ? 'hsl(var(--primary)/0.1)' : 'hsl(var(--muted))', 
                    color: arm.tipo === 'CAF' ? 'hsl(var(--primary))' : 'var(--text-muted)', 
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 700
                  }}>
                    {arm.tipo.toUpperCase()}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => handleEdit(arm)} className="glass-panel" style={{ padding: '0.5rem', cursor: 'pointer', border: 'none', background: 'white' }}>✏️</button>
                    <button type="button" onClick={() => handleDelete(arm.id)} className="glass-panel" style={{ padding: '0.5rem', cursor: 'pointer', border: 'none', background: 'white' }}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {armazens.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>Nenhum local cadastrado até o momento.</p>}
      </div>
    </div>
  );
}
