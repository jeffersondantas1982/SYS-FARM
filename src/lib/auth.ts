import { cookies } from 'next/headers';
import { verifyToken } from './jwt';

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('sysfarm_token')?.value;

  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  return {
    id: payload.id as number,
    cpf: payload.cpf as string,
    role: payload.role as string,
    nome: payload.nome as string,
    armazemId: payload.armazemId as number | undefined
  };
}
