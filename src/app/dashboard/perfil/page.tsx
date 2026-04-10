import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";
import { usuario as usuarioSchema } from "@/db/schema";
import { eq } from "drizzle-orm";
import PerfilForm from "@/components/PerfilForm";
import { User, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function PerfilPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser) return null;

  const dbUser = await db.query.usuario.findFirst({ where: eq(usuarioSchema.id, currentUser.id) });

  if (!dbUser) {
    return <div>Usuário não encontrado. Consulte o administrador.</div>;
  }

  return (
    <div className="animate-in fade-in duration-500" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <header style={{ marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <div style={{ width: 72, height: 72, borderRadius: '20px', background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(217 91% 55%))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.25)' }}>
          <User size={36} />
        </div>
        <div>
          <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>Ajustar Meu Perfil</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Preferências da sua conta e credenciais de login corporativo.</p>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: 'var(--radius)', alignItems: 'center' }}>
         <ShieldCheck size={20} />
         <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Sua conexão e dados pessoais estão protegidos e criptografados.</span>
      </div>

      <PerfilForm usuario={dbUser} />
    </div>
  );
}
