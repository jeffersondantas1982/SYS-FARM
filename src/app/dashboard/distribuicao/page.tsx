import { getProdutos } from '@/actions/produto';
import { getArmazens } from '@/actions/armazem';
import db from '@/lib/db';
import { movimentacao } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { TransferenciaForm } from '@/components/TransferenciaForm';

export const dynamic = 'force-dynamic';

export default async function DistribuicaoPage() {
  const produtos = await getProdutos();
  const armazens = await getArmazens();
  
  const historicoTransferencias = await db.query.movimentacao.findMany({
    where: eq(movimentacao.tipo, 'Transferencia_Saida'),
    with: {
      armazemOrigem: true,
      armazemDestino: true,
      itens: {
        with: { produto: true, lote: true }
      }
    },
    orderBy: [desc(movimentacao.dataHora)],
    limit: 50
  });

  return (
    <div>
      <h1 className="page-title">Módulo de Distribuição</h1>
      <p className="page-subtitle">Gestão de remessas e transferências de estoque para Unidades Básicas de Saúde (UBS) e Hospitais.</p>

      {/* Formulário Interativo Client-Side */}
      <TransferenciaForm produtos={produtos} armazens={armazens} />

      {/* Histórico Recente */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
          Últimas Transferências Realizadas
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Data/Hora</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Origem</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Destino</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Resumo de Itens</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>Recibo</th>
              </tr>
            </thead>
            <tbody>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {historicoTransferencias.map((transf: any) => (
                <tr key={transf.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem' }}>
                    {new Date(transf.dataHora).toLocaleString('pt-BR')}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--danger-color)' }}>
                    {transf.armazemOrigem?.descricao || 'N/A'}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--accent-color)' }}>
                    ➔ {transf.armazemDestino?.descricao || 'N/A'}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    <span style={{ padding: '0.25rem 0.5rem', background: 'var(--bg-primary)', borderRadius: '12px', fontWeight: 600, marginRight: '0.5rem' }}>
                      {transf.itens.length} Produto(s)
                    </span>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {transf.itens.slice(0, 2).map((i: any) => `${i.quantidade}x ${i.produto?.descricao} (Lote: ${i.lote?.numeroLote || '-'})`).join(', ')}
                    {transf.itens.length > 2 ? ' ...' : ''}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>
                    <a href={`/dashboard/comprovante/${transf.id}`} target="_blank" className="btn-premium inline" style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem', textDecoration: 'none' }}>
                      🖨️ Guia
                    </a>
                  </td>
                </tr>
              ))}
              {historicoTransferencias.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '2rem 0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhuma transferência encontrada no histórico.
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
