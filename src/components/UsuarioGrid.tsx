'use client';

import { useState } from 'react';
import { createUsuario, updateUsuario, deleteUsuario } from '@/actions/usuario';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function UsuarioGrid({ usuariosRaw, armazens }: { usuariosRaw: any[], armazens: any[] }) {
  const [usuarios, setUsuarios] = useState(usuariosRaw);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    nome: '', cpf: '', senha: '', email: '', conselho: '', role: 'FARMACEUTICO', ocupacao: '', armazemId: '0'
  });
  const [loading, setLoading] = useState(false);

  const handleEdit = (user: any) => {
    setEditingId(user.id);
    setFormData({
      nome: user.nome,
      cpf: user.cpf,
      senha: '', // Escondido por segurança
      email: user.email || '',
      conselho: user.conselho || '',
      role: user.role,
      ocupacao: user.ocupacao || '',
      armazemId: user.armazemId?.toString() || '0'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ nome: '', cpf: '', senha: '', email: '', conselho: '', role: 'FARMACEUTICO', ocupacao: '', armazemId: '0' });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Deseja realmente excluir este usuário? (Não recomendado para fucionários que já operaram no caixa)')) return;
    setLoading(true);
    const res = await deleteUsuario(id);
    setLoading(false);
    if (res.success) {
      alert('Usuário deletado!');
      window.location.reload();
    } else {
      alert(res.error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let res;
    if (editingId) {
       res = await updateUsuario(editingId, formData);
    } else {
       res = await createUsuario(formData);
    }
    
    setLoading(false);

    if (res.success) {
      alert(editingId ? 'Usuário Atualizado!' : 'Novo Usuário Criado!');
      window.location.reload();
    } else {
      alert(res.error);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Formulário Interativo */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: editingId ? 'var(--accent-color)' : 'var(--primary-color)' }}>
          {editingId ? '🛠️ Editando Credencial de Acesso' : '✨ Criar Novo Usuário (Crachá)'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 2 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Nome Completo *</label>
              <input type="text" className="input-premium" required value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>CPF (Login) *</label>
              <input type="text" className="input-premium" required value={formData.cpf} onChange={e => setFormData({...formData, cpf: e.target.value})} maxLength={11} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Senha de Acesso {editingId && '(Opcional)'}</label>
              <input type="password" className="input-premium" required={!editingId} value={formData.senha} onChange={e => setFormData({...formData, senha: e.target.value})} placeholder={editingId ? 'Enter vazio mantém atual' : ''}/>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Perfil (Nível Hierárquico) *</label>
              <select className="input-premium" required value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                <option value="FARMACEUTICO">Farmacêutico (Operador RT)</option>
                <option value="ALMOXARIFE">Almoxarife (CAF Base)</option>
                <option value="ADMIN">Administrador (Gerência)</option>
                <option value="DIRETOR">Diretor (Somente Visualização)</option>
              </select>
            </div>
            <div style={{ flex: 2 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Unidade Física Vinculada (Local de Trabalho)</label>
              <select className="input-premium" value={formData.armazemId} onChange={e => setFormData({...formData, armazemId: e.target.value})}>
                <option value="0">-- Gerencial Corporativo (Sem Unidade Físca) --</option>
                {armazens.map(a => <option key={a.id} value={a.id}>{a.descricao} ({a.tipo})</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Registro (CRF / CRM)</label>
              <input type="text" className="input-premium" value={formData.conselho} onChange={e => setFormData({...formData, conselho: e.target.value})} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button type="submit" className="btn-premium inline" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Salvando...' : (editingId ? '💾 Salvar Alterações' : '🔑 Gerar Credencial Administrativa')}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancel} className="btn-premium inline" style={{ flex: 0.3, background: 'var(--text-muted)' }}>
                Cancelar Edição
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tabela de Vizualização */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
          Quadro de Funcionários Ativos
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Nome (Credencial)</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Unidade Física</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Perfil (Role)</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {usuarios.map((u: any) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {u.nome}
                    <div style={{fontSize: '0.7rem', color: 'gray'}}>{u.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}</div>
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', color: 'var(--primary-color)', fontWeight: 500 }}>
                    {u.armazem?.descricao || 'Sede Gerencial'}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                    <span style={{ background: 'var(--bg-primary)', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--glass-border)' }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>
                    <button onClick={() => handleEdit(u)} style={{ background: 'none', border: 'none', color: 'var(--accent-color)', cursor: 'pointer', marginRight: '1rem', fontWeight: 600 }}>Editar</button>
                    {(u.cpf !== '00000000000') && (
                        <button onClick={() => handleDelete(u.id)} style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', fontWeight: 600 }}>Deletar</button>
                    )}
                  </td>
                </tr>
              ))}
              {usuarios.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '2rem 0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhum servidor foi computado nas requisições.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
