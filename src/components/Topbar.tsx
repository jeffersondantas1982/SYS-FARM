import { getCurrentUser } from '@/lib/auth';
import { User, Edit3, LogOut } from 'lucide-react';
import Link from 'next/link';
import { logoutAction } from '@/actions/auth';

export async function Topbar() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <header className="no-print" style={{ 
      display: 'flex', 
      justifyContent: 'flex-end', 
      alignItems: 'center', 
      gap: '1.25rem',
      marginBottom: '2rem',
    }}>
      <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
        <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'hsl(var(--foreground))', letterSpacing: '-0.02em' }}>
           {user.nome || 'Usuário Padrão'}
        </span>
        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.1em' }}>
           {user.role} | CPF: {user.cpf}
        </span>
      </div>
      
      <div style={{ 
        width: 48, 
        height: 48, 
        borderRadius: '14px', 
        background: 'hsla(var(--primary), 0.1)', 
        color: 'hsl(var(--primary))', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <User size={24} />
      </div>

      <div style={{ paddingLeft: '1rem', marginLeft: '0.5rem', borderLeft: '1px solid hsl(var(--border))', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Link href="/dashboard/perfil" className="btn-premium inline" style={{ 
          padding: '0.5rem 1rem', 
          fontSize: '0.8rem', 
          background: 'white', 
          color: 'var(--text-muted)', 
          border: '1px solid hsl(var(--border))',
          boxShadow: 'none'
        }}>
          <Edit3 size={14} style={{ marginRight: '0.4rem' }} /> Editar Perfil
        </Link>

        <form action={logoutAction}>
          <button type="submit" className="btn-premium inline" style={{ 
            padding: '0.5rem 1rem', 
            fontSize: '0.8rem', 
            background: 'hsl(var(--destructive)/0.05)', 
            color: 'hsl(var(--destructive))', 
            border: '1px solid hsl(var(--destructive)/0.2)',
            boxShadow: 'none',
            cursor: 'pointer'
          }}>
            <LogOut size={14} style={{ marginRight: '0.4rem' }} /> Sair
          </button>
        </form>
      </div>
    </header>
  );
}
