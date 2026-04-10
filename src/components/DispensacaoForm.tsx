'use client';

import { useState } from 'react';
import { registrarDispensacao } from '@/actions/movimentacao';

type Produto = { id: number; descricao: string; tipo: string };
type Armazem = { id: number; descricao: string; tipo: string };
type ActivePatient = { id: number; nome: string; armazemId: number };

export function DispensacaoForm({ 
  produtos, 
  armazens, 
  userArmazemId,
  activePatients = []
}: { 
  produtos: Produto[], 
  armazens: Armazem[],
  userArmazemId?: number,
  activePatients?: ActivePatient[]
}) {
  const [origemId, setOrigemId] = useState(userArmazemId?.toString() || '');
  const [pacienteId, setPacienteId] = useState<number>(0);
  const [pacienteNome, setPacienteNome] = useState('');
  const [isManual, setIsManual] = useState(false);
  const [itens, setItens] = useState<{ produtoId: number, quantidade: number, frequencia: string }[]>([]);
  const [loading, setLoading] = useState(false);

  const addItem = () => setItens([...itens, { produtoId: 0, quantidade: 1, frequencia: '' }]);
  const removeItem = (i: number) => setItens(itens.filter((_, index) => index !== i));
  const updateItem = (i: number, field: string, val: string | number) => {
    const arr = [...itens];
    arr[i] = { ...arr[i], [field]: val };
    setItens(arr);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!origemId || (!isManual && !pacienteId) || (isManual && !pacienteNome) || itens.length === 0 || itens.some(i => i.produtoId === 0 || i.quantidade <= 0)) {
      alert("Preencha todos os campos, selecione o Paciente e adicione itens válidos.");
      return;
    }

    setLoading(true);
    const result = await registrarDispensacao(
      Number(origemId), 
      isManual ? pacienteNome : '', 
      itens,
      isManual ? undefined : pacienteId
    );
    setLoading(false);

    if (result.success) {
      setPacienteNome('');
      setPacienteId(0);
      setItens([]);
      alert("Receita e Dispensação registradas com sucesso!");
    } else {
      alert(result.error);
    }
  };

  const farmacias = armazens.filter(a => 
    a.tipo.includes('Farmacia') || 
    ['UBS', 'Hospital', 'CAF'].includes(a.tipo)
  );

  const filteredPatients = activePatients.filter(p => !origemId || p.armazemId === Number(origemId));

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
        Nova Dispensação ao Paciente (Receituário)
      </h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 500 }}>
              Unidade Dispensadora (Origem)
            </label>
            <select className="input-premium" value={origemId} onChange={e => setOrigemId(e.target.value)} required>
              <option value="">-- Selecione o Local --</option>
              {farmacias.map(f => (
                <option key={f.id} value={f.id}>{f.descricao}</option>
              ))}
            </select>
          </div>

          <div style={{ flex: 2, minWidth: '300px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                Nome do Paciente
              </label>
              <button 
                type="button" 
                onClick={() => setIsManual(!isManual)}
                style={{ fontSize: '0.75rem', color: 'var(--primary-color)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
              >
                {isManual ? 'Selecionar da Lista (Atendimentos)' : 'Digitar Nome Manualmente'}
              </button>
            </div>
            
            {isManual ? (
              <input 
                type="text" 
                className="input-premium" 
                placeholder="Digite o nome completo para caso excepcional"
                value={pacienteNome} 
                onChange={e => setPacienteNome(e.target.value)}
                required
              />
            ) : (
              <select 
                className="input-premium" 
                value={pacienteId} 
                onChange={e => setPacienteId(Number(e.target.value))}
                required
              >
                <option value="0">-- Selecione o Paciente em Atendimento --</option>
                {filteredPatients.map(p => (
                  <option key={p.id} value={p.id}>{p.nome}</option>
                ))}
                {filteredPatients.length === 0 && <option disabled>Nenhum paciente com atendimento ativo nesta unidade.</option>}
              </select>
            )}
          </div>
        </div>

        <div style={{ border: '1px solid var(--glass-border)', padding: '1rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Itens da Receita</h3>
            <button type="button" onClick={addItem} className="btn-premium inline" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
              + Adicionar Medicamento
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {itens.map((item, index) => (
              <div key={index} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div style={{ flex: 2 }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Produto Solicitado</label>
                  <select className="input-premium" value={item.produtoId} onChange={e => updateItem(index, 'produtoId', Number(e.target.value))} required>
                    <option value="0">-- Selecione --</option>
                    {produtos.map(p => (
                      <option key={p.id} value={p.id}>{p.descricao}</option>
                    ))}
                  </select>
                </div>
                <div style={{ flex: 2 }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Posologia / Frequência (Ex: 8/8h)</label>
                  <input type="text" className="input-premium" placeholder="Instruções de uso..." value={item.frequencia} onChange={e => updateItem(index, 'frequencia', e.target.value)} />
                </div>
                <div style={{ width: '100px' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Qtd Entregue</label>
                  <input type="number" className="input-premium" min="1" value={item.quantidade} onChange={e => updateItem(index, 'quantidade', Number(e.target.value))} required />
                </div>
                <div>
                  <button type="button" onClick={() => removeItem(index)} style={{ padding: '0.75rem', background: 'var(--danger-color)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>✕</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-premium" disabled={loading || itens.length === 0} style={{ marginTop: '1rem' }}>
          {loading ? 'Validando Receita...' : 'Confirmar Dispensação Física'}
        </button>
      </form>
    </div>
  );
}
