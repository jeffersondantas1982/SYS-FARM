import { getProdutos } from '@/actions/produto';
import { getArmazens } from '@/actions/armazem';
import { getEntradas } from '@/actions/movimentacao';
import { EntradaForm } from '@/components/EntradaForm';

export const dynamic = 'force-dynamic';

export default async function SuprimentoPage() {
  const produtos = await getProdutos();
  const armazens = await getArmazens();
  const historicoEntradas = await getEntradas();

  return (
    <div>
      <h1 className="page-title">Módulo de Suprimentos</h1>
      <p className="page-subtitle">Recepção de mercadorias centralizadas pela CAF e validação de Notas Fiscais.</p>

      {/* Formulário Interativo Client-Side */}
      <EntradaForm produtos={produtos} armazens={armazens} />

      {/* Histórico Recente (Server-Side rendered) */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
          Últimas Entradas Registradas
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Data/Hora</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Destino (CAF)</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Qtd de Itens Diferentes</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Resumo</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>Vias</th>
              </tr>
            </thead>
            <tbody>
              {historicoEntradas.map((entrada: any) => (
                <tr key={entrada.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem' }}>
                    {new Date(entrada.dataHora).toLocaleString('pt-BR')}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                    {entrada.armazemDestino?.descricao || 'Desconhecido'}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem' }}>
                    <span style={{ padding: '0.25rem 0.5rem', background: 'var(--bg-primary)', borderRadius: '12px', fontWeight: 600 }}>
                      {entrada.itens.length} Produto(s)
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {entrada.itens.slice(0, 2).map((i: any) => `${i.quantidade}x ${i.produto?.descricao} (Lote: ${i.lote?.numeroLote || '-'})`).join(', ')}
                    {entrada.itens.length > 2 ? ' ...' : ''}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'center' }}>
                    <a href={`/dashboard/comprovante/${entrada.id}`} target="_blank" className="btn-premium inline" style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem', textDecoration: 'none' }}>
                      🖨️ Imprimir
                    </a>
                  </td>
                </tr>
              ))}
              {historicoEntradas.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '2rem 0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Nenhuma entrada de mercadoria encontrada no histórico.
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
