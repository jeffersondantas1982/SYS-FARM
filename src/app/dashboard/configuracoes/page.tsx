import { getConfiguracao, salvarConfiguracao } from '@/actions/configuracao';
import { Settings } from 'lucide-react';

export default async function ConfiguracoesPage() {
  const config = await getConfiguracao();

  return (
    <div style={{ maxWidth: '800px' }}>
      <h1 className="page-title">Configurações do Sistema</h1>
      <p className="page-subtitle">Gerencie o cabeçalho de documentos e identidade do município.</p>

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
           <Settings size={28} style={{ color: 'var(--primary-color)' }} />
           <h2 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>Identidade Municipal</h2>
        </div>

        <form action={salvarConfiguracao} style={{ display: 'grid', gap: '1.5rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '1rem' }}>
            <div className="form-group">
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-muted)' }}>Nome do Município</label>
              <input 
                name="municipioNome"
                type="text" 
                defaultValue={config?.municipioNome || 'ANAJATUBA'} 
                className="glass-input" 
                placeholder="Ex: ANAJATUBA"
                required
              />
            </div>
            <div className="form-group">
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-muted)' }}>UF</label>
              <input 
                name="municipioEstado"
                type="text" 
                defaultValue={config?.municipioEstado || 'MA'} 
                className="glass-input" 
                maxLength={2}
                placeholder="Ex: MA"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--text-muted)' }}>Nome do Sistema (Software Title)</label>
            <input 
              name="nomeSistema"
              type="text" 
              defaultValue={config?.nomeSistema || 'SYS-FARM-APP'} 
              className="glass-input" 
              placeholder="Ex: SYS-FARM-APP"
              required
            />
          </div>

          <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#60a5fa' }}>
              ℹ️ Estas alterações afetam todos os cabeçalhos de PDFs de transferências e dispensações gerados daqui para frente.
            </p>
          </div>

          <button type="submit" className="btn-premium" style={{ marginTop: '1rem', width: 'fit-content', padding: '0.75rem 2rem' }}>
            Salvar Alterações
          </button>
        </form>
      </div>
    </div>
  );
}
