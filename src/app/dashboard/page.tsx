import db from "@/lib/db";
import { produto, movimentacao, armazem, estoquelocal, loteproduto } from "@/db/schema";
import { count, gte, ne, lt, and, lte, gt, inArray, isNotNull } from "drizzle-orm";
import { 
  Package, Truck, Landmark, AlertTriangle, PackageSearch, 
  ShoppingCart, Send, CheckSquare, Paperclip, Folder, 
  MapPin, BarChart3, Users, Settings, LayoutGrid, PackageCheck, ClipboardList, Calendar
} from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === 'ADMIN';
  const CLINICAL_ROLES = ['ADMIN','RECEPCAO','MEDICO','ENFERMEIRO','FARMACEUTICO'];
  const isClinical = user ? CLINICAL_ROLES.includes(user.role) : false;

  const [{ value: produtosCount }] = await db.select({ value: count() }).from(produto);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const [{ value: movimentacoesHoje }] = await db.select({ value: count() })
    .from(movimentacao).where(gte(movimentacao.dataHora, today));
  
  const [{ value: farmaciasCount }] = await db.select({ value: count() })
    .from(armazem).where(ne(armazem.tipo, 'CAF'));
  
  const [{ value: alertasEstoque }] = await db.select({ value: count() })
    .from(estoquelocal).where(lt(estoquelocal.quantidade, 10));

  const noventaDias = new Date();
  noventaDias.setDate(noventaDias.getDate() + 90);

  const validLots = await db.select({ id: estoquelocal.loteId }).from(estoquelocal).where(and(gt(estoquelocal.quantidade, 0), isNotNull(estoquelocal.loteId)));
  const validLotIds = validLots.map(l => l.id as number);

  let alertasValidade = 0;
  if (validLotIds.length > 0) {
    const [{ value }] = await db.select({ value: count() })
      .from(loteproduto)
      .where(
        and(
          lte(loteproduto.dataValidade, noventaDias),
          gte(loteproduto.dataValidade, today),
          inArray(loteproduto.id, validLotIds)
        )
      );
    alertasValidade = value;
  }


  return (
    <div className="animate-in fade-in duration-500">
      <h1 className="page-title">Painel de Controle</h1>
      <p className="page-subtitle" style={{ marginBottom: '1.5rem' }}>Resumo operacional em tempo real do município.</p>

      {/* ── Resumo Diário no Topo ── */}
      <div className="card-grid" style={{ marginBottom: '2rem' }}>
        <div className="glass-panel stat-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', background: 'hsl(var(--primary)/0.1)', color: 'hsl(var(--primary))', borderRadius: '14px' }}>
            <Package size={28} />
          </div>
          <div>
            <div className="stat-title">Produtos</div>
            <div className="stat-value">{produtosCount}</div>
          </div>
        </div>

        <div className="glass-panel stat-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: '14px' }}>
            <Truck size={28} />
          </div>
          <div>
            <div className="stat-title">Movimentações Hoje</div>
            <div className="stat-value">{movimentacoesHoje}</div>
          </div>
        </div>

        <div className="glass-panel stat-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1', borderRadius: '14px' }}>
            <Landmark size={28} />
          </div>
          <div>
            <div className="stat-title">Unidades</div>
            <div className="stat-value">{farmaciasCount}</div>
          </div>
        </div>

        <div className="glass-panel stat-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', borderBottom: `4px solid ${alertasEstoque > 0 ? 'hsl(var(--destructive))' : '#10b981'}` }}>
          <div style={{ padding: '1rem', background: alertasEstoque > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: alertasEstoque > 0 ? 'rgb(239, 68, 68)' : '#10b981', borderRadius: '14px' }}>
            <AlertTriangle size={28} />
          </div>
          <div>
            <div className="stat-title">Alertas de Estoque</div>
            <div className="stat-value" style={{ color: alertasEstoque > 0 ? 'hsl(var(--destructive))' : 'inherit' }}>{alertasEstoque}</div>
          </div>
        </div>

        <Link href="/dashboard/relatorios/validade" className="glass-panel stat-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', textDecoration: 'none', color: 'inherit', borderBottom: `4px solid ${alertasValidade > 0 ? '#f59e0b' : '#10b981'}` }}>
          <div style={{ padding: '1rem', background: alertasValidade > 0 ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: alertasValidade > 0 ? '#f59e0b' : '#10b981', borderRadius: '14px' }}>
            <Calendar size={28} />
          </div>
          <div>
            <div className="stat-title">Vencendo (90d)</div>
            <div className="stat-value" style={{ color: alertasValidade > 0 ? '#f59e0b' : 'inherit' }}>{alertasValidade}</div>
          </div>
        </Link>
      </div>


      {/* ── App Launcher Section ── */}
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>Módulos do Sistema</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>Selecione um aplicativo para começar a operar.</p>

      {isAdmin && (
        <>
          <h3 className="section-label"><LayoutGrid size={18} /> Central Farmacêutica (CAF)</h3>
          <div className="app-cards-section">
            <Link href="/dashboard/suprimento" className="app-card">
              <div className="app-card-icon"><PackageSearch size={24} /></div>
              <div className="app-card-title">Suprimento</div>
              <div className="app-card-desc">Registrar entradas de notas, fornecedores e atualizar estoque mestre.</div>
            </Link>
            <Link href="/dashboard/triagem" className="app-card">
              <div className="app-card-icon"><CheckSquare size={24} /></div>
              <div className="app-card-title">Triagem CAF</div>
              <div className="app-card-desc">Analisar pedidos das unidades (PULL) e aprovar envios pendentes.</div>
            </Link>
            <Link href="/dashboard/distribuicao" className="app-card">
              <div className="app-card-icon"><ShoppingCart size={24} /></div>
              <div className="app-card-title">Distribuição (PUSH)</div>
              <div className="app-card-desc">Enviar insumos ativamente para postos de saúde ou hospital.</div>
            </Link>
          </div>
        </>
      )}
      {/* ── Prontuário — visível para roles clínicos ── */}
      {isClinical && (
        <>
          <h3 className="section-label"><ClipboardList size={18} /> Prontuário do Paciente</h3>
          <div className="app-cards-section" style={{ marginBottom: '2rem' }}>
            <Link href="/dashboard/prontuario" className="app-card">
              <div className="app-card-icon" style={{ background: 'rgba(139,92,246,0.1)', color: '#8b5cf6' }}><ClipboardList size={24} /></div>
              <div className="app-card-title">Prontuário</div>
              <div className="app-card-desc">Cadastro, atendimento, prescrições e histórico clínico completo do paciente.</div>
            </Link>
          </div>
        </>
      )}

      <h3 className="section-label"><LayoutGrid size={18} /> Unidades (UBS / Hospital)</h3>
      <div className="app-cards-section" style={isAdmin ? {} : { marginBottom: '4rem' }}>
        <Link href="/dashboard/solicitacao" className="app-card">
          <div className="app-card-icon"><Send size={24} /></div>
          <div className="app-card-title">Pedir Insumos</div>
          <div className="app-card-desc">Unidade solicita o carrinho de reposição para a CAF (Modelo Pull).</div>
        </Link>
        <Link href="/dashboard/minha-carga" className="app-card">
          <div className="app-card-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><PackageCheck size={24} /></div>
          <div className="app-card-title">Minha Carga</div>
          <div className="app-card-desc">Ver cargas em rota e assinar o recebimento digital das entregas da CAF.</div>
        </Link>
        <Link href="/dashboard/dispensacao" className="app-card">
          <div className="app-card-icon"><Paperclip size={24} /></div>
          <div className="app-card-title">Dispensação (Receita)</div>
          <div className="app-card-desc">Entrega de medicamentos ao paciente na ponta final (Baixa).</div>
        </Link>
      </div>

      {isAdmin && (
        <>
          <h3 className="section-label"><LayoutGrid size={18} /> Gestão &amp; Estatísticas</h3>
          <div className="app-cards-section">
            <Link href="/dashboard/relatorios" className="app-card">
              <div className="app-card-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><BarChart3 size={24} /></div>
              <div className="app-card-title">Relatórios e BI</div>
              <div className="app-card-desc">Geração formal de planilhas de consumo, saldos e validade.</div>
            </Link>
            <Link href="/dashboard/inventario" className="app-card">
              <div className="app-card-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'rgb(239, 68, 68)' }}><CheckSquare size={24} /></div>
              <div className="app-card-title">Ajuste de Inventário</div>
              <div className="app-card-desc">Acerto cego de estoque e correção de furos ou quebras logísticas.</div>
            </Link>
          </div>

          <h3 className="section-label"><LayoutGrid size={18} /> Cadastros &amp; Administração</h3>
          <div className="app-cards-section" style={{ marginBottom: '4rem' }}>
            <Link href="/dashboard/cadastros/produtos" className="app-card">
              <div className="app-card-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}><Package size={24} /></div>
              <div className="app-card-title">Produtos</div>
              <div className="app-card-desc">Cadastro de novos medicamentos e insumos do catálogo municipal.</div>
            </Link>
            <Link href="/dashboard/cadastros/categorias" className="app-card">
              <div className="app-card-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}><Folder size={24} /></div>
              <div className="app-card-title">Categorias</div>
              <div className="app-card-desc">Organização dos grupos (Ex: Injetáveis, Controlados, Penicilinas).</div>
            </Link>
            <Link href="/dashboard/cadastros/locais" className="app-card">
              <div className="app-card-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}><MapPin size={24} /></div>
              <div className="app-card-title">Locais</div>
              <div className="app-card-desc">Listagem de Postos de Saúde e locais de distribuição na rede.</div>
            </Link>
            <Link href="/dashboard/gerir-contas" className="app-card">
              <div className="app-card-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}><Users size={24} /></div>
              <div className="app-card-title">Gerir Contas (RH)</div>
              <div className="app-card-desc">Controle de acessos, senhas e vínculos dos funcionários da rede.</div>
            </Link>
            <Link href="/dashboard/configuracoes" className="app-card">
              <div className="app-card-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}><Settings size={24} /></div>
              <div className="app-card-title">Ajustes Base</div>
              <div className="app-card-desc">Preferências globais, como nome da prefeitura ou secretaria.</div>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
