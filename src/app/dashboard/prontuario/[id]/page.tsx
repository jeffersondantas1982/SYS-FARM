import { getCurrentUser } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import { getPacienteById } from '@/actions/prontuario';
import { PRONTUARIO_ROLES } from '@/lib/prontuario-roles';
import db from '@/lib/db';
import { produto, armazem } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';
import { ProntuarioClient } from '@/components/ProntuarioClient';

export const dynamic = 'force-dynamic';

export default async function ProntuarioDetalhe({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (!PRONTUARIO_ROLES.includes(user.role)) redirect('/dashboard');

  const { id } = await params;
  const pacienteId = parseInt(id);
  if (isNaN(pacienteId)) notFound();

  const paciente = await getPacienteById(pacienteId);
  if (!paciente) notFound();

  // Data para prescrição: lista de produtos disponíveis
  const produtosQuery = await db.select({
     id: produto.id,
     descricao: produto.descricao
  }).from(produto).where(eq(produto.tipo, 'Medicamento')).orderBy(asc(produto.descricao));
  
  const produtos = produtosQuery.map(p => ({ ...p, unidadeMedida: { sigla: 'un' } }));

  // Lista de unidades para abertura de atendimento
  const armazens = await db.select({
     id: armazem.id,
     descricao: armazem.descricao,
     tipo: armazem.tipo
  }).from(armazem).orderBy(asc(armazem.descricao));

  // Dados do usuário atual para controle de permissões no client
  const dadosUsuario = {
    id: user.id,
    nome: user.nome,
    role: user.role,
    armazemId: user.armazemId ?? null,
  };

  return (
    <ProntuarioClient
      paciente={paciente}
      produtos={produtos}
      armazens={armazens}
      usuarioAtual={dadosUsuario}
    />
  );
}
