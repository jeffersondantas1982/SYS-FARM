'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { criarPaciente } from '@/actions/prontuario';
import { UserPlus, ArrowLeft, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function NovoPacientePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const fd = new FormData(e.currentTarget);
    const result = await criarPaciente(fd);
    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push(`/dashboard/prontuario/${result.id}`);
    }
  };

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.78rem', fontWeight: 700,
    color: 'var(--text-muted)', letterSpacing: '0.07em',
    textTransform: 'uppercase', marginBottom: '0.4rem',
  };
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '0.8rem 1rem',
    border: '1.5px solid hsl(var(--border))', borderRadius: 'var(--radius)',
    fontSize: '0.95rem', fontFamily: 'inherit', background: 'white',
    color: 'var(--text-main)', outline: 'none',
  };
  const sectionTitle: React.CSSProperties = {
    fontSize: '1rem', fontWeight: 700, color: 'hsl(var(--primary))',
    marginBottom: '1.25rem', paddingBottom: '0.5rem',
    borderBottom: '2px solid hsl(var(--primary)/0.15)',
    display: 'flex', alignItems: 'center', gap: '0.5rem',
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Link href="/dashboard/prontuario" style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'none', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Voltar
        </Link>
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>Novo Paciente</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>Cadastro conforme padrão do Ministério da Saúde / CNS</p>
        </div>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', background: '#fef2f2', color: '#b91c1c', borderRadius: 'var(--radius)', marginBottom: '1.5rem', border: '1px solid #fecaca' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* ── IDENTIFICAÇÃO ── */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={sectionTitle}>👤 Identificação</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
            <div style={{ gridColumn: '1/-1' }}>
              <label style={labelStyle}>Nome Completo *</label>
              <input name="nome" style={inputStyle} required placeholder="Nome do paciente" autoComplete="off" />
            </div>
            <div>
              <label style={labelStyle}>CPF</label>
              <input name="cpf" style={inputStyle} placeholder="000.000.000-00" autoComplete="off" />
            </div>
            <div>
              <label style={labelStyle}>CNS (Cartão Nacional de Saúde)</label>
              <input name="cns" style={inputStyle} placeholder="000 0000 0000 0000" maxLength={15} />
            </div>
            <div>
              <label style={labelStyle}>Data de Nascimento</label>
              <input name="dataNascimento" type="date" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Sexo</label>
              <select name="sexo" style={inputStyle}>
                <option value="">Selecione...</option>
                <option value="M">Masculino</option>
                <option value="F">Feminino</option>
                <option value="I">Indefinido</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Nome da Mãe</label>
              <input name="nomeMae" style={inputStyle} placeholder="Nome completo da mãe" />
            </div>
            <div>
              <label style={labelStyle}>Nome do Pai</label>
              <input name="nomePai" style={inputStyle} placeholder="Nome completo do pai" />
            </div>
            <div>
              <label style={labelStyle}>Convênio</label>
              <select name="convenio" style={inputStyle} defaultValue="SUS">
                <option value="SUS">SUS</option>
                <option value="Particular">Particular</option>
                <option value="Plano">Plano de Saúde</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── CONTATO ── */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={sectionTitle}>📞 Contato</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label style={labelStyle}>Telefone</label>
              <input name="telefone" style={inputStyle} placeholder="(99) 99999-9999" />
            </div>
            <div>
              <label style={labelStyle}>E-mail</label>
              <input name="email" type="email" style={inputStyle} placeholder="email@exemplo.com" />
            </div>
          </div>
        </div>

        {/* ── ENDEREÇO ── */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={sectionTitle}>📍 Endereço</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label style={labelStyle}>CEP</label>
              <input name="cep" style={inputStyle} placeholder="00000-000" maxLength={9} />
            </div>
            <div style={{ gridColumn: '1 / span 2' }}>
              <label style={labelStyle}>Logradouro</label>
              <input name="logradouro" style={inputStyle} placeholder="Rua, Av, Trav..." />
            </div>
            <div>
              <label style={labelStyle}>Número</label>
              <input name="numero" style={inputStyle} placeholder="S/N ou número" />
            </div>
            <div>
              <label style={labelStyle}>Bairro</label>
              <input name="bairro" style={inputStyle} placeholder="Nome do bairro" />
            </div>
            <div>
              <label style={labelStyle}>Município</label>
              <input name="municipio" style={inputStyle} placeholder="Nome da cidade" defaultValue="Anajatuba" />
            </div>
            <div>
              <label style={labelStyle}>UF</label>
              <select name="uf" style={inputStyle} defaultValue="MA">
                {['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO'].map(uf => (
                  <option key={uf} value={uf}>{uf}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* ── DADOS CLÍNICOS ── */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={sectionTitle}>🩺 Dados Clínicos</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label style={labelStyle}>Tipo Sanguíneo</label>
              <select name="tipoSanguineo" style={inputStyle}>
                <option value="">Desconhecido</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label style={labelStyle}>Alergias Conhecidas</label>
              <textarea name="alergias" style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }}
                placeholder="Descreva alergias a medicamentos, alimentos ou outros agentes..." />
            </div>
            <div style={{ gridColumn: '1/-1' }}>
              <label style={labelStyle}>Condições Crônicas / Comorbidades</label>
              <textarea name="condicoesCronicas" style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }}
                placeholder="Ex: HAS, DM2, DPOC, IRC..." />
            </div>
          </div>
        </div>

        {/* Botões */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <Link href="/dashboard/prontuario" style={{
            padding: '0.875rem 1.5rem', borderRadius: 'var(--radius)',
            border: '1.5px solid hsl(var(--border))', textDecoration: 'none',
            color: 'var(--text-muted)', fontWeight: 600,
          }}>
            Cancelar
          </Link>
          <button type="submit" className="btn-premium" disabled={loading} style={{ gap: '0.5rem' }}>
            <UserPlus size={18} />
            {loading ? 'Salvando...' : 'Cadastrar Paciente'}
          </button>
        </div>
      </form>
    </div>
  );
}
