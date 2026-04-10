'use server';

import db from '@/lib/db';
import { usuario, armazem } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { hash } from 'bcryptjs';
import { revalidatePath } from 'next/cache';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getUsuarios() {
  const users = await db
    .select({
      id: usuario.id,
      nome: usuario.nome,
      cpf: usuario.cpf,
      role: usuario.role,
      email: usuario.email,
      conselho: usuario.conselho,
      ocupacao: usuario.ocupacao,
      credenciadoSus: usuario.credenciadoSus,
      armazemId: usuario.armazemId,
      armazem: armazem.descricao // Simplificação pro UI
    })
    .from(usuario)
    .leftJoin(armazem, eq(usuario.armazemId, armazem.id))
    .orderBy(usuario.nome);
  
  return users;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createUsuario(data: any) {
  try {
    if (!data.cpf || !data.senha) throw new Error('CPF e Senha são obrigatórios para a criação.');

    const [existing] = await db.select().from(usuario).where(eq(usuario.cpf, data.cpf));
    if (existing) throw new Error('O CPF informado já está registrado em outra conta.');

    const hashedPassword = await hash(data.senha, 12);
    
    await db.insert(usuario).values({
      nome: data.nome,
      cpf: data.cpf.replace(/\D/g, ''),
      senha: hashedPassword,
      email: data.email || null,
      conselho: data.conselho || null,
      role: data.role || 'FARMACEUTICO',
      ocupacao: data.ocupacao || null,
      armazemId: data.armazemId && data.armazemId !== '0' ? parseInt(data.armazemId) : null
    });

    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (err: any) {
    console.error("Erro ao criar usuário:", err);
    return { error: err.message || 'Falha irrecuperável ao criar o acesso.' };
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateUsuario(id: number, data: any) {
  try {
    const updateData: any = {
      nome: data.nome,
      email: data.email || null,
      conselho: data.conselho || null,
      role: data.role,
      ocupacao: data.ocupacao || null,
      armazemId: data.armazemId && data.armazemId !== '0' ? parseInt(data.armazemId) : null
    };

    if (data.cpf) {
       updateData.cpf = data.cpf.replace(/\D/g, '');
    }

    if (data.senha && data.senha.trim() !== '') {
      updateData.senha = await hash(data.senha, 12);
    }

    await db.update(usuario).set(updateData).where(eq(usuario.id, id));

    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (err: any) {
    if (err.message?.includes('Duplicate entry')) return { error: 'O CPF informado já pertence a outro usuário.' };
    return { error: err.message || 'Falha ao atualizar cadastro de usuário.' };
  }
}

export async function deleteUsuario(id: number) {
  try {
    await db.delete(usuario).where(eq(usuario.id, id));
    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (err: any) {
    if (err.message?.includes('foreign key constraint')) {
       return { error: 'Este usuário não pode ser deletado pois já assinou requisições ou transações numéricas no sistema. Sugestão: Altere a senha e o nível de acesso dele.'};
    }
    return { error: 'Falha ao deletar a conta do sistema.' };
  }
}
