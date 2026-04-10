'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginAction } from '@/actions/auth';

export default function LoginPage() {
  const router = useRouter();
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('cpf', cpf.replace(/\D/g, ''));
    formData.append('password', password);

    const result = await loginAction(formData);

    if (result?.error) {
      setErrorMsg(result.error);
      setLoading(false);
    } else {
      router.push('/dashboard');
      router.refresh();
    }
  };

  return (
    <>
      <style>{`
        @keyframes float-in {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-ring {
          0%   { transform: scale(1);   opacity: 0.6; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        .login-card {
          animation: float-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .logo-ring {
          animation: pulse-ring 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .btn-login {
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
        }
        .btn-login:hover {
          transform: translateY(-2px);
          box-shadow: 0 16px 32px -4px rgba(37,99,235,0.45);
        }
        .btn-login:active { transform: translateY(0); }
        .input-login {
          width: 100%;
          padding: 0.9rem 1.1rem;
          border-radius: 12px;
          border: 1.5px solid rgba(203,213,225,0.8);
          font-family: 'Outfit', sans-serif;
          font-size: 0.95rem;
          background: rgba(248,250,252,0.9);
          color: #0f172a;
          transition: all 0.2s ease;
          outline: none;
        }
        .input-login:focus {
          border-color: #3b82f6;
          background: white;
          box-shadow: 0 0 0 4px rgba(59,130,246,0.12);
        }
        .input-login::placeholder { color: #94a3b8; }
        .label-login {
          display: block;
          font-size: 0.8rem;
          font-weight: 700;
          color: #64748b;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          margin-bottom: 0.5rem;
        }
      `}</style>

      <div style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        fontFamily: "'Outfit', 'Inter', sans-serif",
      }}>

        {/* ── LEFT PANEL – Brand / Hero ── */}
        <div style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(145deg, #0f172a 0%, #1e3a6e 50%, #1d4ed8 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem',
          gap: '2rem',
        }}>
          {/* Decorative blobs */}
          <div style={{ position: 'absolute', top: '-80px', left: '-80px', width: '350px', height: '350px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.25) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: '-60px', right: '-60px', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', top: '40%', left: '60%', width: '150px', height: '150px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />

          {/* Logo mark */}
          <div style={{ position: 'relative', zIndex: 1 }}>
            {/* Pulse ring */}
            <div className="logo-ring" style={{
              position: 'absolute', inset: '-16px',
              borderRadius: '50%',
              border: '2px solid rgba(59,130,246,0.4)',
            }} />
            {/* Icon container */}
            <div style={{
              width: '96px', height: '96px',
              borderRadius: '28px',
              background: 'linear-gradient(135deg, rgba(59,130,246,0.9), rgba(16,185,129,0.9))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 20px 40px rgba(37,99,235,0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
            }}>
              {/* Minimal pharmacy cross SVG */}
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="18" y="6" width="12" height="36" rx="4" fill="white" fillOpacity="0.95"/>
                <rect x="6" y="18" width="36" height="12" rx="4" fill="white" fillOpacity="0.95"/>
              </svg>
            </div>
          </div>

          {/* Brand text */}
          <div style={{ textAlign: 'center', zIndex: 1 }}>
            <h1 style={{
              fontSize: '2.25rem',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: 'white',
              marginBottom: '0.5rem',
              lineHeight: 1.1,
            }}>
              SYS<span style={{ color: '#60a5fa' }}>·</span>FARM
            </h1>
            <p style={{
              fontSize: '0.9rem',
              color: 'rgba(148,163,184,1)',
              fontWeight: 500,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
            }}>
              Gestão Farmacêutica Municipal
            </p>
          </div>

          {/* Feature pills */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', zIndex: 1, width: '100%', maxWidth: '320px' }}>
            {[
              { icon: '🏥', text: 'Controle de Estoques FEFO' },
              { icon: '🚚', text: 'Logística CAF → UBS' },
              { icon: '📊', text: 'Relatórios e Dispensação' },
            ].map(({ icon, text }) => (
              <div key={text} style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(8px)',
              }}>
                <span style={{ fontSize: '1.1rem' }}>{icon}</span>
                <span style={{ color: 'rgba(226,232,240,0.9)', fontSize: '0.875rem', fontWeight: 500 }}>{text}</span>
              </div>
            ))}
          </div>

          {/* Footer note */}
          <p style={{ position: 'absolute', bottom: '1.5rem', zIndex: 1, fontSize: '0.75rem', color: 'rgba(148,163,184,0.6)', letterSpacing: '0.05em' }}>
            Secretaria Municipal de Saúde · Anajatuba – MA
          </p>
        </div>

        {/* ── RIGHT PANEL – Form ── */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f8fafc',
          padding: '2rem',
        }}>
          <div className="login-card" style={{
            width: '100%',
            maxWidth: '420px',
            background: 'white',
            borderRadius: '24px',
            padding: '2.5rem',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.04), 0 20px 40px -12px rgba(0,0,0,0.1)',
            border: '1px solid rgba(226,232,240,0.8)',
          }}>
            {/* Card header */}
            <div style={{ marginBottom: '2rem' }}>
              <h2 style={{
                fontSize: '1.6rem',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#0f172a',
                marginBottom: '0.35rem',
              }}>
                Bem-vindo de volta 👋
              </h2>
              <p style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 400 }}>
                Acesse com seu CPF e senha de operador.
              </p>
            </div>

            {/* Error */}
            {errorMsg && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.85rem 1rem',
                marginBottom: '1.25rem',
                background: '#fef2f2',
                color: '#b91c1c',
                borderRadius: '10px',
                fontSize: '0.875rem',
                fontWeight: 600,
                border: '1px solid #fecaca',
              }}>
                <span>⚠️</span> {errorMsg}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label className="label-login">CPF (Usuário)</label>
                <input
                  id="login-cpf"
                  type="text"
                  className="input-login"
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                  placeholder="000.000.000-00"
                  autoComplete="username"
                  required
                />
              </div>

              <div>
                <label className="label-login">Senha</label>
                <input
                  id="login-password"
                  type="password"
                  className="input-login"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>

              <button
                id="login-submit"
                type="submit"
                className="btn-login"
                disabled={loading}
                style={{
                  marginTop: '0.5rem',
                  padding: '1rem',
                  background: loading
                    ? '#93c5fd'
                    : 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #3b82f6 100%)',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '1rem',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  letterSpacing: '0.01em',
                  boxShadow: loading ? 'none' : '0 8px 20px -4px rgba(37,99,235,0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                {loading ? (
                  <>
                    <svg style={{ animation: 'spin 0.8s linear infinite' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round"/>
                    </svg>
                    Autenticando...
                  </>
                ) : (
                  'Entrar no Sistema →'
                )}
              </button>
            </form>

            {/* Footer */}
            <p style={{
              marginTop: '1.75rem',
              textAlign: 'center',
              fontSize: '0.78rem',
              color: '#94a3b8',
              fontWeight: 500,
            }}>
              Acesso restrito a profissionais autorizados.<br />
              Em caso de dúvida, contate o administrador do sistema.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns"] {
            grid-template-columns: 1fr !important;
          }
          div[style*="background: linear-gradient(145deg"] {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}

