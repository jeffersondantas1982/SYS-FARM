'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { aprovarRequisicao, rejeitarRequisicao } from '@/actions/requisicao';

export function TriagemActions({ requisicaoId, armazemCafId }: { requisicaoId: number, armazemCafId: number }) {
  const [step, setStep] = useState<'idle' | 'confirm_aprovar' | 'confirm_rejeitar' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleAprovar = async () => {
    setStep('loading');
    const res = await aprovarRequisicao(requisicaoId, armazemCafId);
    if (res.success) {
      setStep('success');
      setTimeout(() => router.refresh(), 1500);
    } else {
      setErrorMsg(res.error || 'Falha ao aprovar.');
      setStep('error');
    }
  };

  const handleRejeitar = async () => {
    setStep('loading');
    const res = await rejeitarRequisicao(requisicaoId);
    if (res.success) {
      setStep('success');
      setTimeout(() => router.refresh(), 1500);
    } else {
      setErrorMsg(res.error || 'Falha ao rejeitar.');
      setStep('error');
    }
  };

  if (step === 'success') {
    return <span style={{ padding: '0.4rem 0.8rem', background: '#dcfce7', color: '#15803d', borderRadius: '6px', fontWeight: 700, fontSize: '0.8rem' }}>✅ Processado!</span>;
  }

  if (step === 'loading') {
    return <span style={{ padding: '0.4rem 0.8rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>⏳ Processando...</span>;
  }

  if (step === 'error') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.75rem', color: '#b91c1c', background: '#fee2e2', padding: '0.3rem 0.6rem', borderRadius: '6px' }}>❌ {errorMsg}</span>
        <button onClick={() => setStep('idle')} style={{ fontSize: '0.7rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>Tentar novamente</button>
      </div>
    );
  }

  if (step === 'confirm_aprovar') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Confirmar aprovação?</span>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button onClick={() => setStep('idle')} style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem', background: 'transparent', border: '1px solid var(--glass-border)', borderRadius: '6px', cursor: 'pointer' }}>Não</button>
          <button onClick={handleAprovar} className="btn-premium" style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem', background: '#10b981', boxShadow: 'none' }}>Sim, aprovar</button>
        </div>
      </div>
    );
  }

  if (step === 'confirm_rejeitar') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Confirmar rejeição?</span>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button onClick={() => setStep('idle')} style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem', background: 'transparent', border: '1px solid var(--glass-border)', borderRadius: '6px', cursor: 'pointer' }}>Não</button>
          <button onClick={handleRejeitar} className="btn-premium" style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem', background: 'var(--danger-color)', boxShadow: 'none' }}>Sim, recusar</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
      <button
        onClick={() => setStep('confirm_aprovar')}
        className="btn-premium"
        style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', background: '#10b981', boxShadow: 'none' }}
      >
        ✅ Aprovar
      </button>
      <button
        onClick={() => setStep('confirm_rejeitar')}
        className="btn-premium"
        style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', background: 'var(--danger-color)', boxShadow: 'none' }}
      >
        ❌ Recusar
      </button>
    </div>
  );
}
