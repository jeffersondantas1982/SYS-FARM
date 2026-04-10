import { getProdutos } from '@/actions/produto';
import { getRequisicoes } from '@/actions/requisicao';
import { RequisicaoForm } from '@/components/RequisicaoForm';
import { ReceberButton } from '@/components/ReceberButton';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/jwt';
import db from '@/lib/db';
import { usuario as usuarioTb, armazem } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export default async function SolicitacaoPage() {
  const produtos = await getProdutos();
  
  // Apanhar logado do Edge Cookie
  const cookieStore = await cookies();
  const token = cookieStore.get('sysfarm_token')?.value;
  let usuarioArmazem = null;
  let usuarioLogado = null;

  if (token) {
    try {
      const payload = await verifyToken(token);
      if (payload) {
        const userDB = await db.query.usuario.findFirst({ 
          where: eq(usuarioTb.id, payload.id as number), 
          with: { armazem: true } 
        });
        usuarioArmazem = userDB?.armazem || null;
        usuarioLogado = userDB || null;
      }
    } catch(err) {
      console.warn("Sessão não pôde decodificar Unidade do Usuário", err);
    }
  }

  // Se o usuário tem uma unidade ligada a ele, filtrar para mostrar SÓ as que a sua unidade pediu
  let historicoRequisicoes = await getRequisicoes();
  if (usuarioArmazem && usuarioLogado?.role !== 'ADMIN') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      historicoRequisicoes = historicoRequisicoes.filter((r: any) => r.armazemSolicitanteId === usuarioArmazem.id);
  }

  const armazens = usuarioLogado?.role === 'ADMIN' ? await db.select().from(armazem) : [];

  return (
    <div>
      <h1 className="page-title">Solicitar Insumos (Pedido Interno)</h1>
      <p className="page-subtitle">Acesso Restrito: Monte a cesta de recebimento da sua Unidade vinculada.</p>

      {/* Formulário Auto-Alimentado pela Unidade do Logado */}
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <RequisicaoForm 
        produtos={produtos} 
        usuarioArmazem={usuarioArmazem as any} 
        userRole={usuarioLogado?.role}
        armazens={armazens}
      />

      {/* Histórico Recente de Solicitações da Unidade */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
          Acompanhamento de Pedidos da Unidade
        </h2>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Data do Pedido</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Status na CAF</th>
                <th style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--text-muted)', fontSize: '0.875rem' }}>Itens</th>
              </tr>
            </thead>
            <tbody>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {historicoRequisicoes.map((req: any) => (
                <tr key={req.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem' }}>
                    {new Date(req.dataHora).toLocaleString('pt-BR')}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                    {req.status === 'PENDENTE' && <span style={{ color: '#b45309', background: '#fef3c7', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>🔃 AGUARDANDO CAF</span>}
                    {req.status === 'EM_ROTA_ENTREGA' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-start' }}>
                        <span style={{ color: '#1d4ed8', background: '#dbeafe', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>🚚 CARGA EM TRÂNSITO</span>
                        {usuarioLogado && <ReceberButton requisicaoId={req.id} recebedorId={usuarioLogado.id} />}
                      </div>
                    )}
                    {req.status === 'ENTREGUE' && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <span style={{ color: '#15803d', background: '#dcfce7', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>✅ ENTREGUE</span>
                        <span style={{ fontSize: '0.7rem', color: 'gray' }}>Recebido por {req.recebedor?.nome || 'Desconhecido'} em {req.dataRecebimento ? new Date(req.dataRecebimento).toLocaleDateString() : 'N/A'}</span>
                      </div>
                    )}
                    {req.status === 'REJEITADA' && <span style={{ color: '#b91c1c', background: '#fee2e2', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>❌ NEGADO PELA CAF</span>}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {req.itens.map((i: any) => `${i.quantidade}x ${i.produto?.descricao}`).join(', ')}
                  </td>
                </tr>
              ))}
              {historicoRequisicoes.length === 0 && (
                <tr>
                  <td colSpan={3} style={{ padding: '2rem 0.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Sua localidade não emitiu nenhuma requisição ainda.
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
