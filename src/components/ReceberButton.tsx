'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { confirmarRecebimento } from '@/actions/requisicao';

export function ReceberButton({ requisicaoId, recebedorId }: { requisicaoId: number, recebedorId: number }) {
  const [step, setStep] = useState<'idle' | 'confirm' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleConfirm = async () => {
    setStep('loading');
    const result = await confirmarRecebimento(requisicaoId, recebedorId);
    if (result.success) {
      setStep('success');
      setTimeout(() => {
        router.refresh();
      }, 1500);
    } else {
      setErrorMsg(result.error || 'Erro desconhecido.');
      setStep('error');
    }
  };

  if (step === 'success') {
    return (
      <div style={{ padding: '0.6rem 1.2rem', background: '#dcfce7', color: '#15803d', borderRadius: '8px', fontWeight: 700, fontSize: '0.85rem' }}>
        ✅ Recebimento Assinado!
      </div>
    );
  }

  if (step === 'error') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
        <div style={{ padding: '0.5rem 1rem', background: '#fee2e2', color: '#b91c1c', borderRadius: '8px', fontWeight: 600, fontSize: '0.8rem' }}>
          ❌ {errorMsg}
        </div>
        <button onClick={() => setStep('idle')} style={{ fontSize: '0.75rem', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
          Tentar novamente
        </button>
      </div>
    );
  }

  if (step === 'confirm') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end', maxWidth: '320px' }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, textAlign: 'right', lineHeight: '1.4' }}>
          Confirmar recebimento físico? Isso registrará sua assinatura digital no sistema.
        </p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setStep('idle')}
            style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem', background: 'transparent', border: '1px solid var(--glass-border)', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            className="btn-premium"
            style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem', background: '#10b981', boxShadow: 'none' }}
          >
            Sim, confirmar!
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setStep('confirm')}
      disabled={step === 'loading'}
      className="btn-premium"
      style={{ background: '#10b981', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)', fontSize: '0.85rem', flexShrink: 0 }}
    >
      {step === 'loading' ? '⏳ Assinando...' : '✅ Assinar Recebimento'}
    </button>
  );
}

