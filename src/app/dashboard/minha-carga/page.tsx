import { getCurrentUser } from '@/lib/auth';
import { ReceberButton } from '@/components/ReceberButton';
import db from '@/lib/db';
import { requisicao } from '@/db/schema';
import { desc } from 'drizzle-orm';
import { PackageCheck, Truck, CheckCircle, XCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function MinhaCargaPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  // Busca todas as requisições do sistema, ordenadas da mais recente
  const requisicoes = await db.query.requisicao.findMany({
    orderBy: [desc(requisicao.dataHora)],
    with: {
      armazemSolicitante: true,
      recebedor: true,
      itens: {
        with: { produto: true }
      }
    }
  });

  const emRota = requisicoes.filter(r => r.status === 'EM_ROTA_ENTREGA');
  const historico = requisicoes.filter(r => r.status !== 'EM_ROTA_ENTREGA' && r.status !== 'PENDENTE');

  const statusBadge = (status: string) => {
    switch (status) {
      case 'ENTREGUE':
        return <span style={{ color: '#15803d', background: '#dcfce7', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700 }}>✅ ENTREGUE</span>;
      case 'REJEITADA':
        return <span style={{ color: '#b91c1c', background: '#fee2e2', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700 }}>❌ NEGADA</span>;
      default:
        return <span style={{ color: '#6b7280', background: '#f3f4f6', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700 }}>{status}</span>;
    }
  };

  return (
    <div>
      <h1 className="page-title">Minha Carga (Recebimento)</h1>
      <p className="page-subtitle">Cargas aprovadas pela CAF em rota de entrega para sua unidade. Assine o recebimento ao receber fisicamente os insumos.</p>

      {/* Seção: EM ROTA */}
      <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#1d4ed8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Truck size={20} /> Cargas Em Rota ({emRota.length})
      </h2>

      {emRota.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', marginBottom: '2rem' }}>
          <PackageCheck size={48} style={{ color: '#10b981', margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Nenhuma carga em trânsito no momento.</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Use <strong>"Pedir Insumos"</strong> para solicitar reposição à CAF.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
          {emRota.map((req: any) => (
            <div key={req.id} className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid #3b82f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ color: '#1d4ed8', background: '#dbeafe', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700 }}>🚚 EM ROTA</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      Pedido em {new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(req.dataHora))}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                    Destino: {req.armazemSolicitante?.descricao || 'N/A'}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    <strong>{req.itens.length} produto(s):</strong>{' '}
                    {req.itens.map((i: any) => `${i.quantidade}x ${i.produto?.descricao}`).join(' · ')}
                  </div>
                </div>
                <div style={{ flexShrink: 0 }}>
                  <ReceberButton requisicaoId={req.id} recebedorId={user.id} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Histórico */}
      <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <CheckCircle size={20} /> Histórico de Pedidos
      </h2>
      <div className="glass-panel" style={{ padding: '2rem' }}>
        {historico.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 0' }}>Nenhum pedido concluído ainda.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--glass-border)' }}>
                  <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.8rem' }}>Data do Pedido</th>
                  <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.8rem' }}>Unidade</th>
                  <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.8rem' }}>Itens</th>
                  <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.8rem' }}>Status</th>
                  <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.8rem' }}>Recebido por</th>
                  <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.8rem' }}>Data Recebimento</th>
                </tr>
              </thead>
              <tbody>
                {historico.map((req: any) => (
                  <tr key={req.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                    <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.85rem' }}>
                      {new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(req.dataHora))}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.85rem', fontWeight: 500 }}>
                      {req.armazemSolicitante?.descricao || 'N/A'}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {req.itens.map((i: any) => `${i.quantidade}x ${i.produto?.descricao}`).join(', ')}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem' }}>
                      {statusBadge(req.status)}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {req.recebedor?.nome || '-'}
                    </td>
                    <td style={{ padding: '0.75rem 0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {req.dataRecebimento
                        ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(req.dataRecebimento))
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
