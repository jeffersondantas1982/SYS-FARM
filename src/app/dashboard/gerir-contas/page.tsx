import { getUsuarios } from '@/actions/usuario';
import { getArmazens } from '@/actions/armazem';
import { UsuarioGrid } from '@/components/UsuarioGrid';

export const dynamic = 'force-dynamic';

export default async function UsuariosPage() {
  const usuarios = await getUsuarios();
  const armazens = await getArmazens();

  return (
    <div>
      <h1 className="page-title">Gestão e Controle de Acessos</h1>
      <p className="page-subtitle">Portal Administrativo / RH para registro de novos Farmacêuticos, Almoxarifes e Auditores.</p>

      {/* Renderiza o grid Client-Side */}
      <UsuarioGrid usuariosRaw={usuarios} armazens={armazens} />
    </div>
  );
}
