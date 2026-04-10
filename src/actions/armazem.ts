'use server';

import db from '@/lib/db';
import { armazem } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getArmazens() {
  try {
    const records = await db.select().from(armazem).orderBy(armazem.descricao);
    return records;
  } catch (error) {
    console.error("Erro ao buscar armazens:", error);
    return [];
  }
}

export async function createArmazem(formData: FormData): Promise<void> {
  const descricao = formData.get('descricao') as string;
  const tipo = formData.get('tipo') as string;

  if (!descricao || !tipo) return;

  try {
    await db.insert(armazem).values({ descricao, tipo });
    revalidatePath('/dashboard/cadastros');
  } catch (error) {
    console.error("Erro ao criar armazem:", error);
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateArmazem(id: number, data: any) {
  try {
    await db.update(armazem).set({ descricao: data.descricao, tipo: data.tipo }).where(eq(armazem.id, id));
    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (error: any) {
    return { error: 'Falha ao atualizar armazém.' };
  }
}

export async function deleteArmazem(id: number) {
  try {
    await db.delete(armazem).where(eq(armazem.id, id));
    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes('foreign key constraint')) {
      return { error: 'Não é possível deletar este armazém pois já existem Produtos ou Movimentações registrados nele.' };
    }
    return { error: 'Falha grave ao tentar deletar o local.' };
  }
}
