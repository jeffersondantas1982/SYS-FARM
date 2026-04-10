'use server';

import db from '@/lib/db';
import { usuario } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { comparePassword } from '@/lib/hash';
import { signToken } from '@/lib/jwt';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function loginAction(formData: FormData): Promise<{ error?: string; success?: boolean }> {
  const cpf = (formData.get('cpf') as string)?.replace(/\D/g, '');
  const password = formData.get('password') as string;

  if (!cpf || !password) return { error: 'Preencha CPF e Senha.' };

  try {
    const [user] = await db.select().from(usuario).where(eq(usuario.cpf, cpf));
    if (!user) return { error: 'Usuário não encontrado no sistema.' };

    const isValid = await comparePassword(password, user.senha);
    if (!isValid) return { error: 'Credenciais inválidas.' };

    const token = await signToken({ 
      id: user.id, 
      cpf: user.cpf, 
      role: user.role, 
      nome: user.nome,
      armazemId: user.armazemId
    });

    const cookieStore = await cookies();
    cookieStore.set('sysfarm_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12 // 12 hours
    });

    return { success: true };
  } catch (error: any) {
    console.error('Erro no processamento do login:', error);
    return { error: `Erro interno: ${error.message || 'Erro desconhecido'}` };
  }
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete('sysfarm_token');
  redirect('/login');
}
