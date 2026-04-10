import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getPacientes } from '@/actions/prontuario';
import { PRONTUARIO_ROLES } from '@/lib/prontuario-roles';
import Link from 'next/link';
import { ClipboardList, UserPlus, Search, HeartPulse, CheckCircle, Clock } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ProntuarioPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (!PRONTUARIO_ROLES.includes(user.role)) redirect('/dashboard');

  const params = await searchParams;
  const busca = params?.q || '';
  const pacientes = await getPacientes(busca);

  const podeEditar = ['ADMIN', 'RECEPCAO'].includes(user.role);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Prontuário do Paciente</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>
            Módulo clínico integrado — conforme diretrizes do Ministério da Saúde.
          </p>
        </div>
        {podeEditar && (
          <Link href="/dashboard/prontuario/novo" className="btn-premium" style={{ textDecoration: 'none', gap: '0.5rem', whiteSpace: 'nowrap' }}>
            <UserPlus size={18} /> Novo Paciente
          </Link>
        )}
      </div>

      {/* Busca */}
      <form method="get" style={{ marginBottom: '2rem' }}>
        <div style={{ position: 'relative', maxWidth: '500px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            name="q"
            defaultValue={busca}
            placeholder="Buscar por nome, CPF, CNS ou nº prontuário..."
            style={{
              width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem',
              border: '1.5px solid hsl(var(--border))', borderRadius: 'var(--radius)',
              fontSize: '0.95rem', fontFamily: 'inherit', background: 'white', color: 'var(--text-main)',
            }}
            autoComplete="off"
          />
        </div>
      </form>

      {/* Lista de pacientes */}
      {pacientes.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
          <ClipboardList size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
            {busca ? 'Nenhum paciente encontrado para esta busca.' : 'Nenhum paciente cadastrado ainda.'}
          </p>
          {podeEditar && !busca && (
            <Link href="/dashboard/prontuario/novo" className="btn-premium" style={{ textDecoration: 'none', marginTop: '1rem', display: 'inline-flex' }}>
              <UserPlus size={16} /> Cadastrar Primeiro Paciente
            </Link>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {pacientes.map((p: any) => {
            const internacaoAtiva = p.internacoes?.[0];
            return (
              <Link
                key={p.id}
                href={`/dashboard/prontuario/${p.id}`}
                style={{ textDecoration: 'none' }}
              >
                <div className="glass-panel" style={{
                  padding: '1.25rem 1.5rem',
                  display: 'flex', alignItems: 'center', gap: '1.5rem',
                  cursor: 'pointer', transition: 'all 0.2s ease',
                  borderLeft: `4px solid ${internacaoAtiva ? '#3b82f6' : 'transparent'}`,
                }}>
                  {/* Avatar */}
                  <div style={{
                    width: '52px', height: '52px', borderRadius: '50%', flexShrink: 0,
                    background: `linear-gradient(135deg, hsl(var(--primary)), hsl(217 91% 65%))`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.3rem', fontWeight: 800, color: 'white',
                  }}>
                    {p.nome[0]}
                  </div>

                  {/* Dados principais */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                      {p.nome}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      {p.prontuario && <span>📋 Pron. {p.prontuario}</span>}
                      {p.cpf && <span>🪪 {p.cpf}</span>}
                      {p.cns && <span>💳 CNS {p.cns}</span>}
                      {p.dataNascimento && (
                        <span>🎂 {new Intl.DateTimeFormat('pt-BR').format(new Date(p.dataNascimento))}</span>
                      )}
                      {p.municipio && <span>📍 {p.municipio}/{p.uf}</span>}
                    </div>
                  </div>

                  {/* Status de internação */}
                  <div style={{ flexShrink: 0, textAlign: 'right' }}>
                    {internacaoAtiva ? (
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: '0.4rem',
                        color: '#1d4ed8', background: '#dbeafe', padding: '0.3rem 0.7rem',
                        borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700,
                      }}>
                        <HeartPulse size={13} />
                        {internacaoAtiva.tipo === 'INTERNACAO' ? 'Internado' : 'Em Atendimento'}
                      </div>
                    ) : (
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: '0.4rem',
                        color: '#6b7280', background: '#f3f4f6', padding: '0.3rem 0.7rem',
                        borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600,
                      }}>
                        <CheckCircle size={13} />
                        Sem atendimento ativo
                      </div>
                    )}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                      <Clock size={11} style={{ display: 'inline', marginRight: '0.25rem' }} />
                      {p.internacoes?.length || 0} atendimento(s)
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
