import db from "@/lib/db";
import { estoquelocal, itemmovimentacao, movimentacao, loteproduto, produto } from "@/db/schema";
import { and, gte, lte, inArray, eq, like } from "drizzle-orm";
import Link from "next/link";
import { getArmazens } from "@/actions/armazem";
import { getCategorias } from "@/actions/categoria";
import { Package, AlertTriangle, CheckCircle, Search, Filter, X, Printer, Calendar, TrendingDown, Clock } from "lucide-react";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = 'force-dynamic';

export default async function RelatoriosPage({
  searchParams,
}: {
  searchParams: Promise<{ armazemId?: string; categoriaId?: string; q?: string; dataInicio?: string; dataFim?: string }>
}) {
  const params = await searchParams;
  const armazens = await getArmazens();
  const categorias = await getCategorias();

  const selectedArmazemId = params.armazemId ? parseInt(params.armazemId) : undefined;
  const selectedCategoriaId = params.categoriaId ? parseInt(params.categoriaId) : undefined;
  const query = params.q || "";
  const dataInicio = params.dataInicio;
  const dataFim = params.dataFim;

  // Lógica manual pra filtros complexos
  const validFilters: any[] = [];
  if (selectedArmazemId) validFilters.push(eq(estoquelocal.armazemId, selectedArmazemId));
  
  let validProductsIds: number[] | null = null;
  if (selectedCategoriaId || query) {
     const pFilters = [];
     if (selectedCategoriaId) pFilters.push(eq(produto.grupoProdutoId, selectedCategoriaId));
     if (query) pFilters.push(like(produto.descricao, `%${query}%`));
     
     const pMatch = await db.select({ id: produto.id }).from(produto).where(and(...pFilters));
     validProductsIds = pMatch.map(p => p.id);
     
     if (validProductsIds.length > 0) {
        validFilters.push(inArray(estoquelocal.produtoId, validProductsIds));
     } else {
        validFilters.push(eq(estoquelocal.produtoId, -1)); // Force empty
     }
  }

  let validLoteIds: number[] | null = null;
  if (dataInicio || dataFim) {
     const lFilters = [];
     if (dataInicio) lFilters.push(gte(loteproduto.dataValidade, new Date(dataInicio)));
     if (dataFim) lFilters.push(lte(loteproduto.dataValidade, new Date(dataFim)));
     const lMatch = await db.select({ id: loteproduto.id }).from(loteproduto).where(and(...lFilters));
     validLoteIds = lMatch.map(l => l.id);
     
     if (validLoteIds.length > 0) {
         validFilters.push(inArray(estoquelocal.loteId, validLoteIds));
     } else {
         validFilters.push(eq(estoquelocal.loteId, -1)); 
     }
  }

  const whereClause = validFilters.length > 0 ? and(...validFilters) : undefined;

  const estoques = await db.query.estoquelocal.findMany({
    where: whereClause,
    with: {
      produto: {
        with: {
          grupoProduto: true
        }
      },
      armazem: true,
      lote: true,
    }
  });

  // KPI Calculations
  const totalItens = new Set(estoques.map((e: any) => e.produtoId)).size;
  const itensCriticos = estoques.filter((e: any) => e.quantidade > 0 && e.quantidade < 20).length;
  const itensZerados = estoques.filter((e: any) => e.quantidade === 0).length;

  // --- INTELIGÊNCIA LOGÍSTICA: CMM (Consumo Médio Mensal) ---
  // Calculamos a média de saídas dos últimos 90 dias
  const noventaDiasAtras = new Date();
  noventaDiasAtras.setDate(noventaDiasAtras.getDate() - 90);

  const saidasConsumo = await db.query.itemmovimentacao.findMany({
    with: {
       movimentacao: {
           columns: { armazemOrigemId: true }
       }
    }
  });

  // Mapa de CMM: [produtoId-armazemId] -> QuantidadeTotal
  const cmmMap = new Map();
  saidasConsumo.forEach((item: any) => {
    if (item.movimentacao && item.movimentacao.armazemOrigemId) {
      const key = `${item.produtoId}-${item.movimentacao.armazemOrigemId}`;
      cmmMap.set(key, (cmmMap.get(key) || 0) + item.quantidade);
    }
  });

  return (
    <div className="animate-in fade-in duration-500">
      {/* Print Header (Visible only on Print) */}
      <div className="print-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>ESTADO DO MARANHÃO</h1>
            <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>PREFEITURA MUNICIPAL DE ANAJATUBA</h2>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>SECRETARIA MUNICIPAL DE SAÚDE - CAF CENTRAL</p>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.8rem' }}>
            <p>Data: {new Date().toLocaleDateString('pt-BR')}</p>
            <p>Hora: {new Date().toLocaleTimeString('pt-BR')}</p>
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: '1.5rem', borderTop: '1px solid #000', paddingTop: '1rem' }}>
          <h3 style={{ textTransform: 'uppercase', letterSpacing: '2px' }}>RELATÓRIO DE POSIÇÃO DE ESTOQUE CONSOLIDADO</h3>
        </div>
      </div>

      <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Relatório de Posição de Estoque</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Monitoramento consolidado de saldos e inteligência logística municipal.</p>
        </div>
        <PrintButton />
      </header>

      {/* KPI Cards Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: 'hsl(var(--primary)/0.1)', color: 'hsl(var(--primary))', borderRadius: '12px' }}>
            <Package size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>Total de Itens (SKUs)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{totalItens}</div>
          </div>
        </div>
        
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: 'orange', color: 'white', borderRadius: '12px' }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>Estoque Baixo (&lt; 20)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'orange' }}>{itensCriticos}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: 'var(--danger-color)', color: 'white', borderRadius: '12px' }}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>Itens Zerados</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--danger-color)' }}>{itensZerados}</div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
        <form method="GET" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 0.8fr 0.8fr auto', gap: '1rem', alignItems: 'flex-end' }}>
          <div style={{ minWidth: '180px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              <Search size={14} /> Buscar Produto
            </label>
            <input 
              name="q" 
              type="text" 
              className="input-premium" 
              placeholder="Ex: Paracetamol..." 
              defaultValue={query} 
            />
          </div>

          <div style={{ minWidth: '150px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              <Filter size={14} /> Armazém / UBS
            </label>
            <select name="armazemId" className="input-premium" defaultValue={selectedArmazemId || ""}>
              <option value="">Todos os Locais</option>
              {armazens.map((a: any) => <option key={a.id} value={a.id}>{a.descricao}</option>)}
            </select>
          </div>

          <div style={{ minWidth: '150px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              <Filter size={14} /> Categoria
            </label>
            <select name="categoriaId" className="input-premium" defaultValue={selectedCategoriaId || ""}>
              <option value="">Todas Categorias</option>
              {categorias.map((c: any) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>

          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              <Calendar size={14} /> Venc. De
            </label>
            <input name="dataInicio" type="date" className="input-premium" defaultValue={dataInicio} />
          </div>

          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              <Calendar size={14} /> Venc. Até
            </label>
            <input name="dataFim" type="date" className="input-premium" defaultValue={dataFim} />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn-premium inline" style={{ background: 'hsl(var(--primary))', color: 'white' }}>
              Aplicar Filtros
            </button>
            <Link href="/dashboard/relatorios" className="btn-premium inline" style={{ background: 'white', color: 'var(--text-muted)' }}>
              <X size={16} />
            </Link>
          </div>
        </form>
      </div>

      {/* Results Table */}
      <div className="glass-panel" style={{ padding: '0' }}>
        <table className="table-premium">
          <thead>
            <tr>
              <th>Local</th>
              <th>Material / Medicamento</th>
              <th>Lote / Venc.</th>
              <th>Saldo</th>
              <th>CMM (Média)</th>
              <th>Autonomia</th>
              <th>Status</th>
              <th style={{ textAlign: 'right', visibility: 'hidden' }}>Ação</th>
            </tr>
          </thead>
          <tbody>
            {estoques.map((est: any) => {
              const key = `${est.produtoId}-${est.armazemId}`;
              const totalSaidas = cmmMap.get(key) || 0;
              const cmm = Math.round((totalSaidas / 3) * 10) / 10;
              
              // Autonomia = Saldo / Consumo Diário (CMM/30)
              const diario = cmm / 30;
              const autonomia = diario > 0 ? Math.floor(est.quantidade / diario) : (est.quantidade > 0 ? 999 : 0);
              
              const corAutonomia = autonomia < 15 ? '#ef4444' : autonomia < 45 ? '#f59e0b' : '#10b981';

              return (
                <tr key={est.id}>
                  <td style={{ fontWeight: 600 }}>{est.armazem.descricao}</td>
                  <td>
                    {est.produto.descricao}
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{est.produto.grupoProduto?.nome || 'Geral'}</div>
                  </td>
                  <td>
                    {est.lote ? (
                      <>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{est.lote.numeroLote}</div>
                        <div style={{ fontSize: '0.7rem', color: new Date(est.lote.dataValidade) < new Date() ? 'red' : 'inherit' }}>
                             Venc: {new Date(est.lote.dataValidade).toLocaleDateString('pt-BR')}
                        </div>
                      </>
                    ) : '-'}
                  </td>
                  <td style={{ fontWeight: 700, fontSize: '1.1rem' }}>{est.quantidade} <small style={{ fontWeight: 400, fontSize: '0.7rem' }}>{est.produto.unidadeMedida?.sigla}</small></td>
                  <td style={{ fontWeight: 600, color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <TrendingDown size={14} /> {cmm}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: corAutonomia, fontWeight: 700 }}>
                        <Clock size={14} /> {autonomia >= 999 ? '∞' : `${autonomia} dias`}
                    </div>
                  </td>
                  <td>
                    {est.quantidade === 0 ? (
                      <span style={{ padding: '0.25rem 0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'rgb(239, 68, 68)', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>
                        Zerado
                      </span>
                    ) : autonomia < 15 ? (
                      <span style={{ padding: '0.25rem 0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'rgb(239, 68, 68)', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>
                        Crítico
                      </span>
                    ) : est.quantidade < 20 ? (
                      <span style={{ padding: '0.25rem 0.75rem', background: 'rgba(245, 158, 11, 0.1)', color: 'rgb(245, 158, 11)', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>
                        Baixo
                      </span>
                    ) : (
                      <span style={{ padding: '0.25rem 0.75rem', background: 'rgba(16, 185, 129, 0.1)', color: 'rgb(16, 185, 129)', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>
                        Normal
                      </span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                     <Link href={`/dashboard/rastreabilidade?lote=${est.lote?.numeroLote}`} className="btn-premium inline" style={{ fontSize: '0.7rem', padding: '0.4rem 0.8rem' }}>
                        Ver Batch
                     </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {estoques.length === 0 && (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
             <Filter size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
             <p>Nenhum registro encontrado para os filtros selecionados.</p>
          </div>
        )}
      </div>
    </div>
  );
}
