import db from '@/lib/db';
import { movimentacao } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { getConfiguracao } from '@/actions/configuracao';

export const dynamic = 'force-dynamic';

export default async function ComprovantePage({ params }: { params: Promise<{ id: string }> }) {
  const p = await params;
  const config = await getConfiguracao();
  const mov = await db.query.movimentacao.findFirst({
    where: eq(movimentacao.id, parseInt(p.id)),
    with: {
      armazemOrigem: true,
      armazemDestino: true,
      paciente: true,
      usuario: true,
      itens: {
        with: { produto: true }
      }
    }
  });

  if (!mov) notFound();

  return (
    <div style={{ fontFamily: 'var(--font-primary), Inter, sans-serif', color: '#111827', maxWidth: '800px', margin: '0 auto', padding: '40px', background: '#fff' }}>
      
      {/* HEADER ELEGANTE */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e5e7eb', paddingBottom: '20px', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: '#0f172a', letterSpacing: '-0.025em' }}>MUNICÍPIO DE {config?.municipioNome || 'ANAJATUBA'} - {config?.municipioEstado || 'MA'}</h1>
          <h2 style={{ fontSize: '1rem', fontWeight: 500, margin: '4px 0 0 0', color: '#64748b' }}>Secretaria de Saúde - Gestão C.A.F</h2>
          <div style={{ marginTop: '12px', display: 'inline-block', background: '#f8fafc', border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: '6px' }}>
             <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569', textTransform: 'uppercase' }}>Código da Operação</span>
             <br/>
             <strong style={{ fontSize: '1.25rem', color: '#0f172a' }}>#SYS-{mov.id.toString().padStart(6, '0')}</strong>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
           <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', marginBottom: '8px' }}>
             {mov.tipo.replace('_', ' DE ')}
           </div>
           <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
             <strong>Data:</strong> {new Date(mov.dataHora).toLocaleDateString('pt-BR')} às {new Date(mov.dataHora).toLocaleTimeString('pt-BR')}<br/>
             <strong>Operador:</strong> {mov.usuario?.nome || 'Sistema'}<br/>
             <strong>Status:</strong> <span style={{ color: '#10b981', fontWeight: 600 }}>CRAVADO (FEFO)</span>
           </div>
        </div>
      </div>

      {/* DADOS DE ORIGEM E DESTINO */}
      <div style={{ display: 'flex', gap: '2rem', marginBottom: '30px', background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.05em', marginBottom: '8px', fontWeight: 700 }}>Origem Financeira</h3>
          <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600, color: '#0f172a' }}>{mov.armazemOrigem?.descricao || 'Fornecedor Externo'}</p>
          <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>{mov.armazemOrigem?.tipo || 'Entrada Fiscal'}</p>
        </div>
        
        <div style={{ width: '1px', background: '#e2e8f0' }}></div>
        
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.05em', marginBottom: '8px', fontWeight: 700 }}>Destino / Favorecido</h3>
          <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600, color: '#0f172a' }}>{mov.armazemDestino?.descricao || mov.paciente?.nome || 'N/A'}</p>
          <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b' }}>{mov.armazemDestino?.tipo || (mov.paciente ? 'Paciente Cadastrado' : '')}</p>
        </div>
      </div>

      {/* TABELA DE PRODUTOS */}
      <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Relação de Insumos</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '40px' }}>
        <thead>
          <tr style={{ background: '#f1f5f9' }}>
            <th style={{ padding: '10px', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', color: '#475569', fontWeight: 600, borderTopLeftRadius: '6px', borderBottomLeftRadius: '6px' }}>Material / Medicamento</th>
            <th style={{ padding: '10px', textAlign: 'center', fontSize: '0.75rem', textTransform: 'uppercase', color: '#475569', fontWeight: 600 }}>Classificação</th>
            <th style={{ padding: '10px', textAlign: 'center', fontSize: '0.75rem', textTransform: 'uppercase', color: '#475569', fontWeight: 600 }}>Lote Aplicado</th>
            <th style={{ padding: '10px', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', color: '#475569', fontWeight: 600, borderTopRightRadius: '6px', borderBottomRightRadius: '6px' }}>Quantidade</th>
          </tr>
        </thead>
        <tbody>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {mov.itens.map((i: any) => (
            <tr key={i.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: '12px 10px', fontSize: '0.875rem', fontWeight: 500, color: '#0f172a' }}>{i.produto?.descricao}</td>
              <td style={{ padding: '12px 10px', fontSize: '0.75rem', textAlign: 'center', color: '#64748b' }}>{i.produto?.tipo}</td>
              <td style={{ padding: '12px 10px', fontSize: '0.875rem', textAlign: 'center', color: '#0f172a', fontWeight: 'bold' }}>{i.lote || 'N/A'}</td>
              <td style={{ padding: '12px 10px', fontSize: '0.875rem', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>{i.quantidade} {i.produto?.tipo === 'Medicamento' ? 'cx/un' : 'un'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* TERMO DE REPONSABILIDADE & ASSINATURAS */}
      {mov.tipo.includes('Transferencia') && (
        <div style={{ marginTop: '60px', pageBreakInside: 'avoid' }}>
          <p style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center', marginBottom: '40px', fontStyle: 'italic' }}>
            Declaramos que a carga descrita acima foi validada, lacrada e encontra-se sob responsabilidade do portador até a chegada na Unidade de Destino.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 20px' }}>
            <div style={{ width: '40%', textAlign: 'center' }}>
              <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '10px' }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f172a' }}>Conferente / Entregador (C.A.F)</span><br />
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Assinatura e Data</span>
              </div>
            </div>
            <div style={{ width: '40%', textAlign: 'center' }}>
              <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '10px' }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f172a' }}>Recebedor Responsável (UBS)</span><br />
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Assinatura e Data</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {mov.tipo.includes('Dispensacao') && (
        <div style={{ marginTop: '60px', pageBreakInside: 'avoid', textAlign: 'center' }}>
           <div style={{ display: 'inline-block', width: '50%' }}>
              <div style={{ borderTop: '1px solid #94a3b8', paddingTop: '10px' }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: '#0f172a' }}>Assinatura do Paciente / Responsável</span><br />
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Declaro ter recebido os medicamentos descritos</span>
              </div>
           </div>
        </div>
      )}

      {/* RODAPÉ */}
      <div style={{ marginTop: '50px', paddingTop: '20px', borderTop: '1px dashed #cbd5e1', textAlign: 'center' }}>
        <p style={{ fontSize: '0.7rem', color: '#94a3b8', margin: 0 }}>
          Comprovante Eletrônico gerado via <strong>{config?.nomeSistema || 'SYS-FARM'}</strong> • Algoritmo de Dispensa: FEFO (First-Expire, First-Out)
        </p>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page { margin: 1.5cm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: #fff; }
          .no-print { display: none !important; }
        }
      `}} />
    </div>
  );
}
