import db from "@/lib/db";
import { loteproduto, estoquelocal, itemmovimentacao } from "@/db/schema";
import { eq, and, gt } from "drizzle-orm";
import { Search, MapPin, Users, History, AlertCircle, ArrowLeft, PackageCheck } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function RastreabilidadePage({ 
  searchParams 
}: { 
  searchParams: Promise<{ lote?: string }> 
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') redirect('/dashboard');

  const params = await searchParams;
  const loteBusca = params.lote;

  let dadosLote = null;
  let estoques: any[] = [];
  let movimentacoes: any[] = [];
  let pacientesAfetados: any[] = [];

  if (loteBusca) {
    dadosLote = await db.query.loteproduto.findFirst({
        where: eq(loteproduto.numeroLote, loteBusca),
        with: { produto: true }
    });

    if (dadosLote) {
        estoques = await db.query.estoquelocal.findMany({
            where: and(eq(estoquelocal.loteId, dadosLote.id), gt(estoquelocal.quantidade, 0)),
            with: { armazem: true }
        });

        const itensMov = await db.query.itemmovimentacao.findMany({
            where: eq(itemmovimentacao.loteId, dadosLote.id),
            with: { 
                movimentacao: { 
                    with: { 
                        armazemOrigem: true, 
                        armazemDestino: true, 
                        paciente: true, 
                        usuario: true 
                    } 
                } 
            }
        });

        const itensMovOrd = itensMov.sort((a, b) => {
            const dA = a.movimentacao?.dataHora?.getTime() || 0;
            const dB = b.movimentacao?.dataHora?.getTime() || 0;
            return dB - dA;
        });

        movimentacoes = itensMovOrd.map((i: any) => i.movimentacao).filter(m => m !== null);
        
        // Pacientes únicos que receberam este lote
        const mapPacientes = new Map();
        movimentacoes.forEach((m: any) => {
            if (m.paciente) {
                mapPacientes.set(m.paciente.id, m.paciente);
            }
        });
        pacientesAfetados = Array.from(mapPacientes.values());
    }
  }

  return (
    <div className="animate-in fade-in duration-500">
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Rastreabilidade de Lote (Recall)</h1>
        <p className="page-subtitle">Rastreie a jornada completa de um lote, desde a entrada até o paciente final.</p>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <form method="GET" style={{ display: 'flex', gap: '1rem', maxWidth: '600px' }}>
          <div style={{ flex: 1 }}>
            <input 
              name="lote" 
              type="text" 
              className="input-premium" 
              placeholder="Digite o número do lote (Ex: L12345)..."
              defaultValue={loteBusca}
            />
          </div>
          <button type="submit" className="btn-premium" style={{ background: 'hsl(var(--primary))', color: 'white' }}>
            <Search size={18} /> Rastrear Agora
          </button>
        </form>
      </div>

      {loteBusca && !dadosLote && (
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
              <AlertCircle size={48} style={{ color: 'var(--danger-color)', marginBottom: '1rem', opacity: 0.5 }} />
              <h3>Lote não encontrado</h3>
              <p>O lote "<strong>{loteBusca}</strong>" não foi localizado em nossa base histórica.</p>
          </div>
      )}

      {dadosLote && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              
              <div className="space-y-6">
                {/* Info do Produto */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <PackageCheck size={20} color="hsl(var(--primary))" /> Informação do Lote
                    </h3>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{dadosLote.produto.descricao}</div>
                    <div style={{ color: 'var(--text-muted)' }}>Lote: <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{dadosLote.numeroLote}</span></div>
                    <div style={{ color: 'var(--text-muted)' }}>Validade: <span style={{ fontWeight: 600 }}>{new Intl.DateTimeFormat('pt-BR').format(new Date(dadosLote.dataValidade))}</span></div>
                </div>

                {/* Estoque Atual */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <MapPin size={20} color="#10b981" /> Onde está agora? (Saldos)
                    </h3>
                    {estoques.map((est: any) => (
                        <div key={est.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid hsl(var(--border))' }}>
                            <span style={{ fontWeight: 600 }}>{est.armazem.descricao}</span>
                            <span style={{ fontWeight: 700 }}>{est.quantidade} un</span>
                        </div>
                    ))}
                    {estoques.length === 0 && <p style={{ opacity: 0.5 }}>Sem saldo disponível no momento.</p>}
                </div>

                {/* Pacientes Afetados */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <Users size={20} color="#ef4444" /> Pacientes que receberam este lote
                    </h3>
                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                        {pacientesAfetados.map((pac: any) => (
                            <Link key={pac.id} href={`/dashboard/prontuario/${pac.id}`} className="app-card" style={{ padding: '0.75rem', marginBottom: '0.5rem', border: '1px solid hsl(var(--border))' }}>
                                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{pac.nome}</div>
                                <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>CPF: {pac.cpf || 'Não cadastrado'}</div>
                            </Link>
                        ))}
                        {pacientesAfetados.length === 0 && <p style={{ opacity: 0.5 }}>Nenhum registro de dispensação para este lote.</p>}
                    </div>
                </div>
              </div>

              <div className="space-y-6">
                {/* Histórico de Movimentação */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <History size={20} color="#6366f1" /> Histórico de Movimentação do Lote
                    </h3>
                    <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                        {movimentacoes.map((mov: any) => (
                            <div key={mov.id} style={{ padding: '1rem', borderLeft: '3px solid #6366f1', background: 'rgba(255,255,255,0.3)', marginBottom: '1rem', borderRadius: '0 8px 8px 0' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(mov.dataHora))}</div>
                                <div style={{ fontWeight: 700, color: 'hsl(var(--primary))' }}>{mov.tipo.replace(/_/g, ' ').toUpperCase()}</div>
                                <div style={{ fontSize: '0.85rem' }}>
                                    {mov.armazemOrigem?.descricao && <span>De: <strong>{mov.armazemOrigem.descricao}</strong></span>}
                                    {mov.armazemDestino?.descricao && <span> Para: <strong>{mov.armazemDestino.descricao}</strong></span>}
                                    {mov.paciente && <span> Para o Paciente: <strong>{mov.paciente.nome}</strong></span>}
                                </div>
                                <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>Responsável: {mov.usuario?.nome || 'Sistema'}</div>
                            </div>
                        ))}
                    </div>
                </div>
              </div>

          </div>
      )}
    </div>
  );
}
