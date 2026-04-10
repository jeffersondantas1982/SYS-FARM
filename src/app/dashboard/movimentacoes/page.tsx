import db from "@/lib/db";
import { movimentacao } from "@/db/schema";
import { and, gte, lte, desc } from "drizzle-orm";
import { History, ArrowRightLeft, PackagePlus, PackageMinus, Filter, Calendar } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { DateRangeFilter } from "@/components/DateRangeFilter";

export const dynamic = 'force-dynamic';

export default async function MovimentacoesPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ p?: string; start?: string; end?: string }> 
}) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const params = await searchParams;
  const periodo = params.p;
  const startParam = params.start;
  const endParam = params.end;

  const filterConditions = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let tituloFiltro = "Todo o Histórico";

  if (startParam || endParam) {
    const startDate = startParam ? new Date(startParam + 'T00:00:00') : undefined;
    const endDate = endParam ? new Date(endParam + 'T23:59:59') : undefined;
    
    if (startDate) filterConditions.push(gte(movimentacao.dataHora, startDate));
    if (endDate) filterConditions.push(lte(movimentacao.dataHora, endDate));
    
    const fmtStart = startParam ? new Intl.DateTimeFormat('pt-BR').format(new Date(startParam + 'T00:00:00')) : "...";
    const fmtEnd = endParam ? new Intl.DateTimeFormat('pt-BR').format(new Date(endParam + 'T00:00:00')) : "Hoje";
    tituloFiltro = `Período: ${fmtStart} até ${fmtEnd}`;
  } else if (periodo === 'hoje') {
    filterConditions.push(gte(movimentacao.dataHora, today));
    tituloFiltro = "Hoje";
  } else if (periodo === 'semana') {
    const semanaPassada = new Date();
    semanaPassada.setDate(semanaPassada.getDate() - 7);
    filterConditions.push(gte(movimentacao.dataHora, semanaPassada));
    tituloFiltro = "Últimos 7 dias";
  } else if (periodo === 'mes') {
    const mesPassado = new Date();
    mesPassado.setDate(mesPassado.getDate() - 30);
    filterConditions.push(gte(movimentacao.dataHora, mesPassado));
    tituloFiltro = "Últimos 30 dias";
  }

  const whereClause = filterConditions.length > 0 ? and(...filterConditions) : undefined;

  const ultimasMovimentacoes = await db.query.movimentacao.findMany({
    where: whereClause,
    limit: (!periodo && !startParam && !endParam) ? 50 : undefined,
    orderBy: [desc(movimentacao.dataHora)],
    with: {
      armazemOrigem: true,
      armazemDestino: true,
      usuario: { columns: { nome: true } }
    }
  });

  const getIcon = (tipo: string) => {
    if (tipo.includes('Entrada')) return <PackagePlus className="text-emerald-500" size={18} />;
    if (tipo.includes('Saida') || tipo.includes('Baixa')) return <PackageMinus className="text-red-500" size={18} />;
    return <ArrowRightLeft className="text-blue-500" size={18} />;
  };

  const activeStyle = { background: 'hsl(var(--primary))', color: 'white', borderColor: 'hsl(var(--primary))' };
  const inactiveStyle = { background: 'white', color: 'var(--text-muted)', border: '1px solid hsl(var(--border))' };

  return (
    <div className="animate-in fade-in duration-500">
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          .sidebar, .topbar, .no-print, .btn-premium, .page-subtitle { display: none !important; }
          .main-content { margin: 0 !important; padding: 0 !important; }
          .glass-panel { border: none !important; box-shadow: none !important; padding: 0 !important; background: transparent !important; }
          .page-title { margin-bottom: 0.5rem !important; }
          .print-only { display: block !important; margin-bottom: 1rem !important; font-weight: 700; color: #374151; font-size: 1.1rem; }
          table { width: 100% !important; border-collapse: collapse !important; }
          th, td { border: 1px solid #ddd !important; padding: 8px !important; color: black !important; -webkit-print-color-adjust: exact; font-size: 0.8rem; }
          th { background: #f3f4f6 !important; }
          .icon-container { display: none !important; }
          body { background: white !important; }
        }
        .print-only { display: none; }
      `}} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Histórico de Movimentações</h1>
          <p className="page-subtitle">Relatório operacional detalhado.</p>
          <div className="print-only">Extrato: {tituloFiltro}</div>
        </div>
        <div className="no-print" style={{ display: 'flex', gap: '0.75rem' }}>
          <PrintButton />
        </div>
      </div>

      {/* Filtros */}
      <div className="no-print" style={{ 
        display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', 
        padding: '0.75rem', background: 'rgba(255,255,255,0.5)', borderRadius: 'var(--radius)',
        border: '1px solid hsl(var(--border))', flexWrap: 'wrap'
      }}>
        <Filter size={16} style={{ color: 'var(--text-muted)', marginRight: '0.5rem' }} />
        <span style={{ fontSize: '0.9rem', fontWeight: 600, marginRight: '1rem' }}>Rápido:</span>
        
        {[
          { id: 'hoje', label: 'Hoje' },
          { id: 'semana', label: 'Últimos 7 dias' },
          { id: 'mes', label: 'Últimos 30 dias' },
          { id: 'tudo', label: 'Limpar' },
        ].map(p => {
          const isActive = periodo === p.id || (p.id === 'tudo' && !periodo && !startParam && !endParam);
          return (
            <Link 
              key={p.id} 
              href={p.id === 'tudo' ? '/dashboard/movimentacoes' : `/dashboard/movimentacoes?p=${p.id}`}
              style={{
                padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600,
                textDecoration: 'none', transition: 'all 0.2s ease',
                ...(isActive ? activeStyle : inactiveStyle)
              }}
            >
              {p.label}
            </Link>
          );
        })}

        <DateRangeFilter />
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="table-premium">
            <thead>
              <tr>
                <th>Data / Hora</th>
                <th>Tipo de Operação</th>
                <th>Origem</th>
                <th>Destino</th>
                <th>Responsável</th>
              </tr>
            </thead>
            <tbody>
              {ultimasMovimentacoes.map((mov: any) => (
                <tr key={mov.id}>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(mov.dataHora))}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                      <span className="icon-container">{getIcon(mov.tipo)}</span>
                      {mov.tipo.replace(/_/g, ' ').toUpperCase()}
                    </div>
                  </td>
                  <td style={{ fontWeight: 500 }}>
                    {mov.armazemOrigem?.descricao || <span style={{ opacity: 0.3 }}>-</span>}
                  </td>
                  <td style={{ fontWeight: 500 }}>
                    {mov.armazemDestino?.descricao || <span style={{ opacity: 0.3 }}>-</span>}
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {mov.usuario?.nome || 'Sistema'}
                  </td>
                </tr>
              ))}
              {ultimasMovimentacoes.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                    <History size={48} style={{ opacity: 0.1, marginBottom: '1rem' }} />
                    <p>Nenhuma movimentação registrada no período selecionado.</p>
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
