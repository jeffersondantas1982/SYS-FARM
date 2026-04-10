import { getProdutos } from '@/actions/produto';
import { getArmazens } from '@/actions/armazem';
import db from '@/lib/db';
import { paciente, internacao, movimentacao } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { DispensacaoForm } from '@/components/DispensacaoForm';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function DispensacaoPage() {
  const user = await getCurrentUser();
  const produtos = await getProdutos();
  const armazens = await getArmazens();

  // Buscar pacientes com atendimento clínico ATIVO (ativa: true)
  const allPacientes = await db.query.paciente.findMany({
    columns: { id: true, nome: true },
    with: {
      internacoes: {
        where: eq(internacao.ativa, true),
        columns: { armazemId: true }
      }
    }
  });
  const pacientesAtivos = allPacientes.filter(p => p.internacoes && p.internacoes.length > 0).map(p => ({
     id: p.id,
     nome: p.nome,
     internacao: p.internacoes
  }));
  
  const historicoDispensacoes = await db.query.movimentacao.findMany({
    where: eq(movimentacao.tipo, 'Dispensacao_Paciente'),
    with: {
      armazemOrigem: true,
      paciente: true,
      itens: {
        with: { produto: true, lote: true }
      }
    },
    orderBy: [desc(movimentacao.dataHora)],
    limit: 50
  });

  return (
    <div>
      <h1 className="page-title">Dispensação de Medicamentos</h1>
      <p className="page-subtitle">Módulo operacional para atendimento direto ao Paciente nas unidades de saúde (Farmácia Comum).</p>

      {/* Formulário Interativo Client-Side */}
      <DispensacaoForm 
        produtos={produtos} 
        armazens={armazens} 
        userArmazemId={user?.armazemId}
        activePatients={pacientesAtivos.map(p => ({
          id: p.id,
          nome: p.nome,
          armazemId: p.internacao[0]?.armazemId || 0
        }))}
      />

      {/* Histórico Recente */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
          Atendimentos Recentes
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Data da Retirada</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Paciente</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Local / Farmácia</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Itens Avulsos Entregues</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>Receita</th>
              </tr>
            </thead>
            <tbody>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {historicoDispensacoes.map((disp: any) => (
                <tr key={disp.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem' }}>
                    {new Date(disp.dataHora).toLocaleString('pt-BR')}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--primary-color)' }}>
                    {disp.paciente?.nome || 'Paciente Desconhecido'}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-main)' }}>
                    {disp.armazemOrigem?.descricao || 'N/A'}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {disp.itens.map((i: any) => `${i.quantidade}x ${i.produto?.descricao} (Lote: ${i.lote?.numeroLote || '-'})`).join(', ')}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>
                    <a href={`/dashboard/comprovante/${disp.id}`} target="_blank" className="btn-premium inline" style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem', textDecoration: 'none' }}>
                      🖨️ Prescrição
                    </a>
                  </td>
                </tr>
              ))}
              {historicoDispensacoes.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '2rem 0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhuma dispensação de receituário encontrada.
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
