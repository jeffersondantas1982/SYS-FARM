'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, User, BedDouble, HeartPulse, FileText, Pill, AlertTriangle,
  Plus, CheckCircle, ClipboardList, Clock, Stethoscope, Activity,
  Syringe, ChevronRight
} from 'lucide-react';
import {
  abrirInternacao, darAlta, registrarEvolucao,
  registrarSinaisVitais, criarPrescricao, dispensarItem,
  atualizarPaciente, excluirPaciente
} from '@/actions/prontuario';
import { Trash2, Edit2, X } from 'lucide-react';

type Paciente = NonNullable<Awaited<ReturnType<typeof import('@/actions/prontuario').getPacienteById>>>;

interface Props {
  paciente: Paciente;
  produtos: { id: number; descricao: string; unidadeMedida: { sigla: string } | null }[];
  armazens: { id: number; descricao: string; tipo: string }[];
  usuarioAtual: { id: number; nome: string; role: string; armazemId: number | null };
}

const TAB_ICONS: Record<string, React.ReactNode> = {
  dados: <User size={15} />,
  internacoes: <BedDouble size={15} />,
  vitais: <HeartPulse size={15} />,
  evolucoes: <FileText size={15} />,
  prescricoes: <Pill size={15} />,
};

const ABAS = [
  { key: 'dados', label: 'Dados Pessoais' },
  { key: 'internacoes', label: 'Atendimentos' },
  { key: 'vitais', label: 'Sinais Vitais' },
  { key: 'evolucoes', label: 'Evoluções' },
  { key: 'prescricoes', label: 'Prescrições' },
];

export function ProntuarioClient({ paciente, produtos, armazens, usuarioAtual }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [aba, setAba] = useState<string>('dados');
  const [feedback, setFeedback] = useState<{ tipo: 'ok' | 'erro'; msg: string } | null>(null);

  // Modals state
  const [showAdmissao, setShowAdmissao] = useState(false);
  const [showAlta, setShowAlta] = useState<number | null>(null);
  const [showEvolucao, setShowEvolucao] = useState<number | null>(null);
  const [showVitais, setShowVitais] = useState<number | null>(null);
  const [showPrescricao, setShowPrescricao] = useState<number | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const role = usuarioAtual.role;
  const podeAdmitir = ['ADMIN', 'RECEPCAO'].includes(role);
  const podeMedico = ['ADMIN', 'MEDICO'].includes(role);
  const podeEnfermeiro = ['ADMIN', 'MEDICO', 'ENFERMEIRO'].includes(role);
  const podeFarmacia = ['ADMIN', 'FARMACEUTICO'].includes(role);

  const internacaoAtiva = (paciente as any).internacoes?.find((i: any) => i.ativa);

  const showFeedback = (tipo: 'ok' | 'erro', msg: string) => {
    setFeedback({ tipo, msg });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleAction = async (fn: () => Promise<any>, onOk?: () => void) => {
    startTransition(async () => {
      const res = await fn();
      if (res?.error) showFeedback('erro', res.error);
      else { showFeedback('ok', 'Operação realizada com sucesso!'); onOk?.(); router.refresh(); }
    });
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '0.75rem 1rem', border: '1.5px solid hsl(var(--border))',
    borderRadius: 'var(--radius)', fontSize: '0.9rem', fontFamily: 'inherit',
    background: 'white', color: 'var(--text-main)',
  };
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)',
    letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: '0.35rem',
  };

  // ── Prescrição com itens dinâmicos ──
  const [prescItens, setPrescItens] = useState([{ produtoId: '', dose: '', via: 'VO', frequencia: '', duracaoDias: '', qtd: '' }]);

  return (
    <div>
      {/* Feedback toast */}
      {feedback && (
        <div style={{
          position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 9999,
          padding: '1rem 1.5rem', borderRadius: 'var(--radius)',
          background: feedback.tipo === 'ok' ? '#dcfce7' : '#fee2e2',
          color: feedback.tipo === 'ok' ? '#166534' : '#b91c1c',
          fontWeight: 600, boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          animation: 'float-in 0.3s ease',
        }}>
          {feedback.tipo === 'ok' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
          {feedback.msg}
        </div>
      )}

      {/* Cabeçalho */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        <Link href="/dashboard/prontuario" style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'none', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          <ArrowLeft size={16} /> Prontuários
        </Link>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.03em' }}>
              {paciente.nome}
            </h1>
            {internacaoAtiva && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: '#dbeafe', color: '#1d4ed8', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>
                <HeartPulse size={12} />
                {internacaoAtiva.tipo === 'INTERNACAO' ? 'INTERNADO' : 'EM ATENDIMENTO'}
              </div>
            )}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {paciente.prontuario && <span>📋 Pron: <strong>{paciente.prontuario}</strong></span>}
            {paciente.cpf && <span>🪪 {paciente.cpf}</span>}
            {paciente.cns && <span>💳 {paciente.cns}</span>}
            {paciente.dataNascimento && (
              <span>🎂 {new Intl.DateTimeFormat('pt-BR').format(new Date(paciente.dataNascimento))}</span>
            )}
            {paciente.tipoSanguineo && (
              <span style={{ color: '#b91c1c', fontWeight: 700 }}>🩸 {paciente.tipoSanguineo}</span>
            )}
          </div>
          {paciente.alergias && (
            <div className="animate-pulse" style={{ 
              marginTop: '0.75rem', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem', 
              background: '#fee2e2', 
              color: '#b91c1c', 
              padding: '0.75rem 1.25rem', 
              borderRadius: '12px', 
              fontSize: '1rem', 
              fontWeight: 800,
              border: '2px solid #ef4444',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)'
            }}>
              <AlertTriangle size={24} /> ALERGIA CRÍTICA: {paciente.alergias.toUpperCase()}
            </div>
          )}
        </div>
        {/* Ação rápida */}
        {podeAdmitir && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setShowEdit(true)}
              style={{
                padding: '0.7rem 1rem', borderRadius: 'var(--radius)', fontWeight: 700,
                background: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db',
                cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem',
              }}
            >
              <Edit2 size={15} /> Editar
            </button>

            {role === 'ADMIN' && (
              <button
                onClick={() => setShowDelete(true)}
                style={{
                  padding: '0.7rem 1rem', borderRadius: 'var(--radius)', fontWeight: 700,
                  background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca',
                  cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem',
                }}
              >
                <Trash2 size={15} /> Excluir
              </button>
            )}

            {!internacaoAtiva && (
              <button onClick={() => setShowAdmissao(true)} className="btn-premium" style={{ gap: '0.5rem' }}>
                <Plus size={16} /> Novo Atendimento
              </button>
            )}
          </div>
        )}
        {internacaoAtiva && podeAdmitir && (
          <button onClick={() => setShowAlta(internacaoAtiva.id)} style={{
            padding: '0.7rem 1.25rem', borderRadius: 'var(--radius)', fontWeight: 700,
            background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0',
            cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
          }}>
            <CheckCircle size={16} /> Dar Alta
          </button>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', borderBottom: '2px solid hsl(var(--border))', marginBottom: '1.75rem', overflowX: 'auto' }}>
        {ABAS.map(a => (
          <button key={a.key} onClick={() => setAba(a.key)} style={{
            padding: '0.7rem 1.1rem', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
            fontSize: '0.85rem', fontWeight: 700, background: 'transparent', whiteSpace: 'nowrap',
            color: aba === a.key ? 'hsl(var(--primary))' : 'var(--text-muted)',
            borderBottom: aba === a.key ? '3px solid hsl(var(--primary))' : '3px solid transparent',
            marginBottom: '-2px', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '0.4rem',
          }}>
            {TAB_ICONS[a.key]} {a.label}
          </button>
        ))}
      </div>

      {/* ── ABA: DADOS PESSOAIS ── */}
      {aba === 'dados' && (
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
            {[
              ['👤 Nome', paciente.nome],
              ['🪪 CPF', paciente.cpf || '—'],
              ['💳 CNS', paciente.cns || '—'],
              ['📋 Prontuário', paciente.prontuario || '—'],
              ['🎂 Nascimento', paciente.dataNascimento ? new Intl.DateTimeFormat('pt-BR').format(new Date(paciente.dataNascimento)) : '—'],
              ['⚤ Sexo', paciente.sexo === 'M' ? 'Masculino' : paciente.sexo === 'F' ? 'Feminino' : paciente.sexo || '—'],
              ['👩 Nome da Mãe', paciente.nomeMae || '—'],
              ['📞 Telefone', paciente.telefone || '—'],
              ['📧 E-mail', paciente.email || '—'],
              ['🏠 Endereço', [paciente.logradouro, paciente.numero, paciente.bairro, paciente.municipio, paciente.uf].filter(Boolean).join(', ') || '—'],
              ['🩸 Tipo Sanguíneo', paciente.tipoSanguineo || '—'],
              ['💳 Convênio', paciente.convenio || 'SUS'],
            ].map(([label, value]) => (
              <div key={label as string}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.25rem' }}>{label}</div>
                <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{value}</div>
              </div>
            ))}
            {paciente.alergias && (
              <div style={{ gridColumn: '1/-1' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#b91c1c', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.25rem' }}>⚠️ Alergias</div>
                <div style={{ fontWeight: 600, color: '#b91c1c', background: '#fef2f2', padding: '0.75rem', borderRadius: '8px' }}>{paciente.alergias}</div>
              </div>
            )}
            {paciente.condicoesCronicas && (
              <div style={{ gridColumn: '1/-1' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.25rem' }}>🩺 Condições Crônicas</div>
                <div style={{ fontWeight: 500, background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}>{paciente.condicoesCronicas}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── ABA: ATENDIMENTOS ── */}
      {aba === 'internacoes' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {((paciente as any).internacoes as any[]).length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <BedDouble size={40} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
              <p>Nenhum atendimento registrado.</p>
              {podeAdmitir && <button onClick={() => setShowAdmissao(true)} className="btn-premium" style={{ marginTop: '1rem' }}>+ Novo Atendimento</button>}
            </div>
          ) : (
            ((paciente as any).internacoes as any[]).map((intern: any) => (
              <div key={intern.id} className="glass-panel" style={{ padding: '1.5rem', borderLeft: `4px solid ${intern.ativa ? '#3b82f6' : '#e5e7eb'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {intern.tipo === 'INTERNACAO' ? <BedDouble size={16} color="#3b82f6" /> : <Stethoscope size={16} color="#3b82f6" />}
                      {intern.tipo === 'INTERNACAO' ? 'Internação Hospitalar' : 'Atendimento Ambulatorial'}
                      {intern.ativa && <span style={{ fontSize: '0.7rem', background: '#dbeafe', color: '#1d4ed8', padding: '0.15rem 0.5rem', borderRadius: '20px' }}>ATIVO</span>}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                      Entrada: {new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(intern.dataEntrada))}
                      {intern.dataSaida && ` | Alta: ${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(intern.dataSaida))}`}
                    </div>
                    {intern.motivoAtendimento && (
                      <div style={{ fontSize: '0.85rem', marginTop: '0.35rem' }}><strong>Motivo:</strong> {intern.motivoAtendimento}</div>
                    )}
                    {intern.hipoteseDiagnostica && (
                      <div style={{ fontSize: '0.85rem' }}><strong>Diagnóstico:</strong> {intern.hipoteseDiagnostica} {intern.cid10 && `(CID ${intern.cid10})`}</div>
                    )}
                    {intern.statusAlta && (
                      <div style={{ fontSize: '0.82rem', marginTop: '0.25rem', color: '#6b7280' }}>Alta: {intern.statusAlta.replace('_', ' ')}</div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span>{intern.evolucoes?.length || 0} evoluções</span>
                    <span>{intern.sinaisVitais?.length || 0} sinais vitais</span>
                    <span>{intern.prescricoes?.length || 0} prescrições</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── ABA: SINAIS VITAIS ── */}
      {aba === 'vitais' && (
        <div>
          {internacaoAtiva && podeEnfermeiro && (
            <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowVitais(internacaoAtiva.id)} className="btn-premium" style={{ gap: '0.5rem' }}>
                <Activity size={16} /> Registrar Sinais Vitais
              </button>
            </div>
          )}
          {((paciente as any).internacoes as any[]).flatMap((i: any) => i.sinaisVitais || []).length === 0 ? (
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <HeartPulse size={40} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
              <p>Nenhum sinal vital registrado.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table-premium">
                <thead>
                  <tr>
                    <th>Data/Hora</th><th>PA (mmHg)</th><th>FC</th><th>FR</th><th>T°C</th><th>SpO2%</th><th>Glicemia</th><th>Peso</th><th>Dor (EVA)</th>
                  </tr>
                </thead>
                <tbody>
                  {((paciente as any).internacoes as any[]).flatMap((i: any) => i.sinaisVitais || []).sort((a: any, b: any) => new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime()).map((sv: any) => (
                    <tr key={sv.id}>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(sv.dataHora))}
                      </td>
                      <td style={{ fontWeight: 600 }}>{sv.pressaoSistolica && sv.pressaoDiastolica ? `${sv.pressaoSistolica}/${sv.pressaoDiastolica}` : '—'}</td>
                      <td>{sv.frequenciaCardiaca ?? '—'}</td>
                      <td>{sv.frequenciaRespiratoria ?? '—'}</td>
                      <td>{sv.temperatura ?? '—'}</td>
                      <td>{sv.saturacaoO2 ?? '—'}</td>
                      <td>{sv.glicemia ?? '—'}</td>
                      <td>{sv.peso ? `${sv.peso}kg` : '—'}</td>
                      <td>{sv.dor != null ? <span style={{ color: sv.dor >= 7 ? '#ef4444' : sv.dor >= 4 ? '#f59e0b' : '#22c55e', fontWeight: 700 }}>{sv.dor}/10</span> : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── ABA: EVOLUÇÕES ── */}
      {aba === 'evolucoes' && (
        <div>
          {internacaoAtiva && podeEnfermeiro && (
            <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowEvolucao(internacaoAtiva.id)} className="btn-premium" style={{ gap: '0.5rem' }}>
                <FileText size={16} /> Registrar Evolução
              </button>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {((paciente as any).internacoes as any[]).flatMap((i: any) => i.evolucoes || []).sort((a: any, b: any) => new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime()).map((ev: any) => (
              <div key={ev.id} className="glass-panel" style={{ padding: '1.25rem 1.5rem', borderLeft: `4px solid ${ev.tipo === 'MEDICA' ? '#3b82f6' : ev.tipo === 'ENFERMAGEM' ? '#10b981' : '#8b5cf6'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{
                    fontSize: '0.72rem', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: '20px',
                    background: ev.tipo === 'MEDICA' ? '#dbeafe' : ev.tipo === 'ENFERMAGEM' ? '#d1fae5' : '#ede9fe',
                    color: ev.tipo === 'MEDICA' ? '#1d4ed8' : ev.tipo === 'ENFERMAGEM' ? '#065f46' : '#5b21b6',
                  }}>
                    {ev.tipo}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(ev.dataHora))}
                  </span>
                </div>
                <p style={{ margin: 0, lineHeight: 1.7, fontSize: '0.92rem', whiteSpace: 'pre-wrap' }}>{ev.texto}</p>
              </div>
            ))}
            {((paciente as any).internacoes as any[]).flatMap((i: any) => i.evolucoes || []).length === 0 && (
              <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <ClipboardList size={40} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
                <p>Nenhuma evolução registrada.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── ABA: PRESCRIÇÕES ── */}
      {aba === 'prescricoes' && (
        <div>
          {internacaoAtiva && podeMedico && (
            <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowPrescricao(internacaoAtiva.id)} className="btn-premium" style={{ gap: '0.5rem' }}>
                <Pill size={16} /> Nova Prescrição
              </button>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {((paciente as any).internacoes as any[]).flatMap((i: any) => i.prescricoes || []).sort((a: any, b: any) => new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime()).map((pres: any) => (
              <div key={pres.id} className="glass-panel" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Pill size={16} color="#6366f1" />
                    Prescrição — {new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(pres.dataHora))}
                    {pres.ativa && <span style={{ fontSize: '0.7rem', background: '#dbeafe', color: '#1d4ed8', padding: '0.15rem 0.5rem', borderRadius: '20px' }}>ATIVA</span>}
                  </div>
                </div>
                {pres.observacoes && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem', fontStyle: 'italic' }}>{pres.observacoes}</p>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {pres.itens?.map((item: any) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid hsl(var(--border))', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div>
                        <div style={{ fontWeight: 700, color: '#1d4ed8', fontSize: '0.9rem' }}>{item.produto?.descricao}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          {[item.dose, item.via, item.frequencia, item.duracaoDias && `${item.duracaoDias}d`].filter(Boolean).join(' · ')}
                          {item.quantidadeTotal && ` | Qt: ${item.quantidadeTotal}`}
                        </div>
                        {item.dispensacoes?.length > 0 && (
                          <div style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600, marginTop: '0.25rem' }}>
                            ✅ {item.dispensacoes.length} dispensação(ões) registrada(s)
                          </div>
                        )}
                      </div>
                      {podeFarmacia && pres.ativa && (
                        <button
                          disabled={isPending}
                          onClick={() => handleAction(() => dispensarItem(item.id, item.quantidadeTotal || 1, usuarioAtual.armazemId || 1))}
                          style={{
                            padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer',
                            background: '#dbeafe', color: '#1d4ed8', border: '1px solid #93c5fd',
                            fontWeight: 700, fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem',
                          }}
                        >
                          <Syringe size={13} /> Dispensar
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {((paciente as any).internacoes as any[]).flatMap((i: any) => i.prescricoes || []).length === 0 && (
              <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Pill size={40} style={{ margin: '0 auto 1rem', opacity: 0.4 }} />
                <p>Nenhuma prescrição registrada.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════ MODALS ══════════ */}

      {/* Modal: Novo Atendimento */}
      {showAdmissao && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '520px', width: '100%' }}>
            <h3 style={{ margin: '0 0 1.5rem', fontWeight: 800 }}>Novo Atendimento</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              await handleAction(() => abrirInternacao(paciente.id, fd), () => setShowAdmissao(false));
            }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Tipo *</label>
                <select name="tipo" style={inputStyle} required>
                  <option value="AMBULATORIO">Ambulatorial / Consulta</option>
                  <option value="INTERNACAO">Internação Hospitalar</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Unidade de Saúde</label>
                <select name="armazemId" style={inputStyle}>
                  <option value="">Selecione a unidade...</option>
                  {armazens.map((a: any) => <option key={a.id} value={a.id}>{a.descricao}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Motivo do Atendimento</label>
                <textarea name="motivoAtendimento" style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }} placeholder="Descreva o motivo da consulta/internação..." />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowAdmissao(false)} style={{ padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>Cancelar</button>
                <button type="submit" className="btn-premium" disabled={isPending}>Confirmar Admissão</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Alta */}
      {showAlta !== null && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '520px', width: '100%' }}>
            <h3 style={{ margin: '0 0 1.5rem', fontWeight: 800 }}>Dar Alta ao Paciente</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              await handleAction(() => darAlta(showAlta!, fd), () => setShowAlta(null));
            }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Tipo de Alta *</label>
                <select name="statusAlta" style={inputStyle} required>
                  <option value="CURADO">Curado / Sem queixas</option>
                  <option value="ALTA_VOLUNTARIA">Alta a pedido</option>
                  <option value="TRANSFERIDO">Transferência para outro serviço</option>
                  <option value="OBITO">Óbito</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Diagnóstico Final / CID-10</label>
                <input name="hipoteseDiagnostica" style={inputStyle} placeholder="Ex: Infecção do trato urinário..." />
              </div>
              <div>
                <label style={labelStyle}>Código CID-10</label>
                <input name="cid10" style={inputStyle} placeholder="Ex: N39.0" maxLength={10} />
              </div>
              <div>
                <label style={labelStyle}>Observações da Alta</label>
                <textarea name="observacoesAlta" style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }} placeholder="Orientações, retorno, encaminhamentos..." />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowAlta(null)} style={{ padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>Cancelar</button>
                <button type="submit" className="btn-premium" disabled={isPending} style={{ background: '#166534' }}>Confirmar Alta</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Evolução */}
      {showEvolucao !== null && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px', width: '100%' }}>
            <h3 style={{ margin: '0 0 1.5rem', fontWeight: 800 }}>Registrar Evolução</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              await handleAction(() => registrarEvolucao(showEvolucao!, fd), () => setShowEvolucao(null));
            }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Tipo de Evolução</label>
                <select name="tipo" style={inputStyle}>
                  <option value="MEDICA">Médica</option>
                  <option value="ENFERMAGEM">Enfermagem</option>
                  <option value="NUTRICAO">Nutrição</option>
                  <option value="FISIOTERAPIA">Fisioterapia</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Texto da Evolução *</label>
                <textarea name="texto" style={{ ...inputStyle, resize: 'vertical', minHeight: '150px' }} placeholder="Descreva a evolução clínica, queixas, exame físico, plano terapêutico..." required />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowEvolucao(null)} style={{ padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>Cancelar</button>
                <button type="submit" className="btn-premium" disabled={isPending}>Salvar Evolução</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Sinais Vitais */}
      {showVitais !== null && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '640px', width: '100%' }}>
            <h3 style={{ margin: '0 0 1.5rem', fontWeight: 800 }}>Registrar Sinais Vitais</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              await handleAction(() => registrarSinaisVitais(showVitais!, fd), () => setShowVitais(null));
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.25rem' }}>
                {[
                  ['pressaoSistolica', 'PA Sistólica (mmHg)', 'number', '120'],
                  ['pressaoDiastolica', 'PA Diastólica (mmHg)', 'number', '80'],
                  ['frequenciaCardiaca', 'FC (bpm)', 'number', '70'],
                  ['frequenciaRespiratoria', 'FR (irpm)', 'number', '16'],
                  ['temperatura', 'Temperatura (°C)', 'number', '36.5'],
                  ['saturacaoO2', 'SpO2 (%)', 'number', '98'],
                  ['glicemia', 'Glicemia (mg/dL)', 'number', '100'],
                  ['peso', 'Peso (kg)', 'number', '70'],
                  ['altura', 'Altura (m)', 'number', '1.70'],
                  ['dor', 'Escala de Dor EVA (0-10)', 'number', '0'],
                ].map(([name, label, type, placeholder]) => (
                  <div key={name as string}>
                    <label style={labelStyle}>{label}</label>
                    <input name={name as string} type={type as string} min="0" step="0.1" style={inputStyle} placeholder={placeholder as string} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowVitais(null)} style={{ padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>Cancelar</button>
                <button type="submit" className="btn-premium" disabled={isPending}>Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Prescrição */}
      {showPrescricao !== null && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem', overflowY: 'auto' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '720px', width: '100%', margin: '2rem auto' }}>
            <h3 style={{ margin: '0 0 1.5rem', fontWeight: 800 }}>Nova Prescrição Médica</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
              {prescItens.map((item, idx) => (
                <div key={idx} style={{ padding: '1rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid hsl(var(--border))' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr', gap: '0.75rem', alignItems: 'end' }}>
                    <div>
                      <label style={labelStyle}>Medicamento *</label>
                      <select value={item.produtoId} onChange={e => { const n = [...prescItens]; n[idx].produtoId = e.target.value; setPrescItens(n); }} style={inputStyle} required>
                        <option value="">Selecione...</option>
                        {produtos.map((p: any) => <option key={p.id} value={p.id}>{p.descricao}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Dose</label>
                      <input value={item.dose} onChange={e => { const n = [...prescItens]; n[idx].dose = e.target.value; setPrescItens(n); }} style={inputStyle} placeholder="500mg" />
                    </div>
                    <div>
                      <label style={labelStyle}>Via</label>
                      <select value={item.via} onChange={e => { const n = [...prescItens]; n[idx].via = e.target.value; setPrescItens(n); }} style={inputStyle}>
                        {['VO','EV','SC','IM','SL','Tópico','Inalatório','SN'].map(v => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Freq.</label>
                      <input value={item.frequencia} onChange={e => { const n = [...prescItens]; n[idx].frequencia = e.target.value; setPrescItens(n); }} style={inputStyle} placeholder="8/8h" />
                    </div>
                    <div>
                      <label style={labelStyle}>Dias</label>
                      <input type="number" value={item.duracaoDias} onChange={e => { const n = [...prescItens]; n[idx].duracaoDias = e.target.value; setPrescItens(n); }} style={inputStyle} placeholder="7" min="1" />
                    </div>
                    <div>
                      <label style={labelStyle}>Qt. Total</label>
                      <input type="number" value={item.qtd} onChange={e => { const n = [...prescItens]; n[idx].qtd = e.target.value; setPrescItens(n); }} style={inputStyle} placeholder="21" min="0" step="0.5" />
                    </div>
                  </div>
                  {prescItens.length > 1 && (
                    <button type="button" onClick={() => setPrescItens(prescItens.filter((_, i) => i !== idx))} style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: '#b91c1c', background: 'none', border: 'none', cursor: 'pointer' }}>
                      ✕ Remover
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={() => setPrescItens([...prescItens, { produtoId: '', dose: '', via: 'VO', frequencia: '', duracaoDias: '', qtd: '' }])} style={{ padding: '0.6rem', border: '2px dashed hsl(var(--border))', borderRadius: '10px', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.85rem' }}>
                + Adicionar Medicamento
              </button>
            </div>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={labelStyle}>Observações / Orientações</label>
              <textarea id="prescObs" style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }} placeholder="Orientações adicionais, alergias consideradas, etc." />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => { setShowPrescricao(null); setPrescItens([{ produtoId: '', dose: '', via: 'VO', frequencia: '', duracaoDias: '', qtd: '' }]); }} style={{ padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>Cancelar</button>
              <button
                disabled={isPending}
                onClick={() => {
                  const obs = (document.getElementById('prescObs') as HTMLTextAreaElement)?.value;
                  const itens = prescItens.filter(i => i.produtoId).map(i => ({
                    produtoId: Number(i.produtoId),
                    dose: i.dose || undefined,
                    via: i.via || undefined,
                    frequencia: i.frequencia || undefined,
                    duracaoDias: i.duracaoDias ? Number(i.duracaoDias) : undefined,
                    quantidadeTotal: i.qtd ? Number(i.qtd) : undefined,
                  }));
                  handleAction(() => criarPrescricao(showPrescricao!, itens, obs), () => {
                    setShowPrescricao(null);
                    setPrescItens([{ produtoId: '', dose: '', via: 'VO', frequencia: '', duracaoDias: '', qtd: '' }]);
                  });
                }}
                className="btn-premium"
              >
                Salvar Prescrição
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal: Editar Paciente */}
      {showEdit && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem', overflowY: 'auto' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '720px', width: '100%', margin: '2rem auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, fontWeight: 800 }}>Editar Cadastro do Paciente</h3>
              <button onClick={() => setShowEdit(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              await handleAction(() => atualizarPaciente(paciente.id, fd), () => setShowEdit(false));
            }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Nome Completo *</label>
                <input name="nome" defaultValue={paciente.nome} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>CPF</label>
                <input name="cpf" defaultValue={paciente.cpf || ''} style={inputStyle} placeholder="000.000.000-00" />
              </div>
              <div>
                <label style={labelStyle}>CNS</label>
                <input name="cns" defaultValue={paciente.cns || ''} style={inputStyle} placeholder="Cartão SUS" />
              </div>
              <div>
                <label style={labelStyle}>Data de Nascimento</label>
                <input name="dataNascimento" type="date" defaultValue={paciente.dataNascimento ? new Date(paciente.dataNascimento).toISOString().split('T')[0] : ''} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Sexo</label>
                <select name="sexo" defaultValue={paciente.sexo || ''} style={inputStyle}>
                  <option value="M">Masculino</option>
                  <option value="F">Feminino</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Telefone</label>
                <input name="telefone" defaultValue={paciente.telefone || ''} style={inputStyle} placeholder="(00) 00000-0000" />
              </div>
              <div>
                <label style={labelStyle}>E-mail</label>
                <input name="email" type="email" defaultValue={paciente.email || ''} style={inputStyle} placeholder="paciente@exemplo.com" />
              </div>
              <div>
                <label style={labelStyle}>Tipo Sanguíneo</label>
                <select name="tipoSanguineo" defaultValue={paciente.tipoSanguineo || ''} style={inputStyle}>
                  <option value="">Desconhecido</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Convênio</label>
                <input name="convenio" defaultValue={paciente.convenio || 'SUS'} style={inputStyle} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Nome da Mãe</label>
                <input name="nomeMae" defaultValue={paciente.nomeMae || ''} style={inputStyle} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Alergias</label>
                <textarea name="alergias" defaultValue={paciente.alergias || ''} style={{ ...inputStyle, resize: 'vertical', minHeight: '60px' }} />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowEdit(false)} style={{ padding: '0.75rem 1.25rem', borderRadius: 'var(--radius)', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', fontWeight: 600 }}>Cancelar</button>
                <button type="submit" className="btn-premium" disabled={isPending}>Salvar Alterações</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Confirmar Exclusão */}
      {showDelete && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '440px', width: '100%', textAlign: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#fee2e2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <Trash2 size={30} />
            </div>
            <h3 style={{ margin: '0 0 1rem', fontWeight: 800 }}>Excluir Prontuário?</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '2rem' }}>
              Tem certeza que deseja excluir o prontuário de <strong>{paciente.nome}</strong>? 
              Esta ação é permanente e não pode ser desfeita.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <button onClick={() => setShowDelete(false)} style={{ padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', fontWeight: 700 }}>Não, cancelar</button>
              <button 
                onClick={async () => {
                  await handleAction(() => excluirPaciente(paciente.id), () => router.push('/dashboard/prontuario'));
                }}
                disabled={isPending}
                style={{ padding: '0.75rem', borderRadius: 'var(--radius)', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 700 }}
              >
                Sim, excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
