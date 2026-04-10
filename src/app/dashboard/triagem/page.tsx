import { getArmazens } from '@/actions/armazem';
import { getRequisicoes } from '@/actions/requisicao';
import { TriagemActions } from '@/components/TriagemActions';

export const dynamic = 'force-dynamic';

export default async function TriagemPage() {
  const armazens = await getArmazens();
  const requisicoes = await getRequisicoes();
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const caf = armazens.find((a: any) => a.tipo === 'CAF');

  return (
    <div>
      <h1 className="page-title">Triagem CAF (Aprovações)</h1>
      <p className="page-subtitle">Central de avaliação de pedidos originados das Unidades de Saúde do Município.</p>

      {!caf && (
        <div style={{ padding: '1rem', background: 'var(--danger-color)', color: 'white', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
          <strong>Aviso Restrito:</strong> Não existe um Armazém do tipo "CAF" cadastrado no sistema para ser o despachante. Cadastre a CAF primeiro.
        </div>
      )}

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
          Fila de Solicitações (PULL)
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Data do Pedido</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Unidade Solicitante</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Status</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Resumo de Itens Desejados</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>Decisão (CAF)</th>
              </tr>
            </thead>
            <tbody>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {requisicoes.map((req: any) => (
                <tr key={req.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem' }}>
                    {new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(req.dataHora))}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', fontWeight: 500, color: 'var(--primary-color)' }}>
                    {req.armazemSolicitante?.descricao || 'N/A'}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                    {req.status === 'PENDENTE' && <span style={{ color: '#b45309', background: '#fef3c7', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>NA FILA</span>}
                    {req.status === 'EM_ROTA_ENTREGA' && <span style={{ color: '#1d4ed8', background: '#dbeafe', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>🚚 EM ROTA</span>}
                    {req.status === 'ENTREGUE' && <span style={{ color: '#15803d', background: '#dcfce7', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>✅ ENTREGUE</span>}
                    {req.status === 'REJEITADA' && <span style={{ color: '#b91c1c', background: '#fee2e2', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>NEGADA</span>}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    <span style={{ fontWeight: 600 }}>{req.itens.length} item(s):</span> {req.itens.map((i: any) => `${i.quantidade}x ${i.produto?.descricao}`).join(' | ')}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>
                    {req.status === 'PENDENTE' ? (
                        caf ? <TriagemActions requisicaoId={req.id} armazemCafId={caf.id} /> : <span style={{fontSize: '0.75rem', color: 'red'}}>Sem CAF ativa</span>
                    ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          Processado
                        </span>
                    )}
                  </td>
                </tr>
              ))}
              {requisicoes.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: '2rem 0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Fila de triagem vazia. Nenhuma Unidade solicitou insumos à CAF.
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
