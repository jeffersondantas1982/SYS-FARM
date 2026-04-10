'use client';

import { useState } from 'react';
import { updateUsuario } from '@/actions/usuario';
import { Save } from 'lucide-react';

export default function PerfilForm({ usuario }: { usuario: any }) {
  const [nome, setNome] = useState(usuario.nome || '');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const data: any = { 
      nome,
      cpf: usuario.cpf,
      role: usuario.role,
      armazemId: usuario.armazemId ? usuario.armazemId.toString() : '0' 
    };

    if (senha.trim().length > 0) {
      if (senha.length < 6) {
        alert("A senha precisa ter pelo menos 6 caracteres.");
        setLoading(false);
        return;
      }
      data.senha = senha;
    }

    const result = await updateUsuario(usuario.id, data);
    setLoading(false);

    if (result.success) {
      alert("Perfil atualizado com sucesso!");
      setSenha('');
      window.location.reload();
    } else {
      alert(result.error || "Erro ao atualizar dados.");
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
              Nome de Exibição
            </label>
            <input 
              type="text" 
              className="input-premium" 
              style={{ width: '100%' }}
              value={nome}
              onChange={e => setNome(e.target.value)}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
              CPF (Login)
            </label>
            <input 
              type="text" 
              className="input-premium" 
              style={{ width: '100%', background: '#f3f4f6', cursor: 'not-allowed', color: 'gray' }}
              value={usuario.cpf}
              disabled
              title="O CPF não pode ser alterado pelo próprio usuário."
            />
          </div>
        </div>

        <div>
           <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
              Nível de Acesso (Cargo)
           </label>
           <input 
              type="text" 
              className="input-premium" 
              style={{ width: '100%', background: '#f3f4f6', cursor: 'not-allowed', color: 'gray' }}
              value={usuario.role}
              disabled
              title="O nível de acesso só pode ser alterado pelo RH Administrativo."
           />
        </div>

        <div style={{ borderTop: '1px solid hsl(var(--border))', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'hsl(var(--foreground))' }}>Segurança</h3>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
              Nova Senha
            </label>
            <input 
              type="password" 
              className="input-premium" 
              style={{ width: '100%' }}
              placeholder="Digite apenas se quiser alterar a senha atual..."
              value={senha}
              onChange={e => setSenha(e.target.value)}
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Deixe este campo em branco se não quiser alterar sua senha.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
           <button type="submit" className="btn-premium" disabled={loading}>
             {loading ? 'Salvando...' : <><Save size={18} /> Salvar Alterações</>}
           </button>
        </div>
      </form>
    </div>
  );
}
