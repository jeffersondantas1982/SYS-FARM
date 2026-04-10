import db from "@/lib/db";
import { loteproduto, estoquelocal } from "@/db/schema";
import { and, lte, gte, gt, inArray } from "drizzle-orm";
import { Clock, AlertTriangle, ArrowLeft, Package, CalendarOff } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function ValidadeCriticaPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const today = new Date();
  const noventaDias = new Date();
  noventaDias.setDate(noventaDias.getDate() + 90);

  // Find lotes with local stock > 0
  const lotesIdsWithStock = await db.selectDistinct({ loteId: estoquelocal.loteId }).from(estoquelocal).where(gt(estoquelocal.quantidade, 0));
  const validLoteIds = lotesIdsWithStock.map(l => l.loteId).filter(id => id !== null) as number[];

  let lotesCriticos: any[] = [];
  if (validLoteIds.length > 0) {
    lotesCriticos = await db.query.loteproduto.findMany({
      where: and(
        lte(loteproduto.dataValidade, noventaDias),
        gte(loteproduto.dataValidade, today),
        inArray(loteproduto.id, validLoteIds)
      ),
      with: {
        produto: true,
        estoqueLocal: {
          where: gt(estoquelocal.quantidade, 0),
          with: { armazem: true }
        }
      }
    });
  }

  // Re-ordering by dataValidade if it exists (schema said dataValidade)
  lotesCriticos.sort((a, b) => a.dataValidade.getTime() - b.dataValidade.getTime());

  return (
    <div className="animate-in fade-in duration-500">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <Link href="/dashboard" className="btn-premium inline" style={{ marginBottom: '1rem', background: 'transparent', padding: 0 }}>
            <ArrowLeft size={16} /> Voltar ao Início
          </Link>
          <h1 className="page-title">Validade Crítica (Próximos 90 Dias)</h1>
          <p className="page-subtitle">Atenção imediata necessária para evitar perdas de insumos por vencimento.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <table className="table-premium">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Lote</th>
              <th>Vencimento</th>
              <th>Status / Dias</th>
              <th>Localização / Saldo</th>
              <th style={{ textAlign: 'right' }}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {lotesCriticos.map((lote: any) => {
              const diasRestantes = Math.ceil((lote.dataValidade.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
              const corStatus = diasRestantes < 30 ? 'red' : diasRestantes < 60 ? 'orange' : '#f59e0b';
              
              return (
                <tr key={lote.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{lote.produto.descricao}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {lote.produtoId}</div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{lote.numeroLote}</td>
                  <td style={{ fontWeight: 600 }}>
                    {new Intl.DateTimeFormat('pt-BR').format(new Date(lote.dataValidade))}
                  </td>
                  <td>
                    <div style={{ 
                      display: 'flex', alignItems: 'center', gap: '0.5rem', 
                      color: corStatus, fontWeight: 700, fontSize: '0.9rem' 
                    }}>
                      <Clock size={16} /> {diasRestantes} dias
                    </div>
                  </td>
                  <td>
                    {lote.estoqueLocal.map((est: any) => (
                      <div key={est.id} style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 600 }}>{est.armazem.descricao}:</span> {est.quantidade} un
                      </div>
                    ))}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <Link 
                        href={`/dashboard/inventario?p=${lote.produtoId}`} 
                        className="btn-premium inline" 
                        style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                    >
                      Remanejar / Ajustar
                    </Link>
                  </td>
                </tr>
              );
            })}
            {lotesCriticos.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '5rem', opacity: 0.5 }}>
                  <CalendarOff size={48} style={{ marginBottom: '1rem' }} />
                  <p>Nenhum lote com vencimento crítico nos próximos 90 dias.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
