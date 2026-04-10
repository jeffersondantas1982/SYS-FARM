'use server';

import db from '@/lib/db';
import { grupoproduto } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getCategorias() {
  try {
    return await db.select().from(grupoproduto).orderBy(grupoproduto.nome);
  } catch (error) {
    console.error("Erro ao buscar categorias:", error);
    return [];
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createCategoria(data: any): Promise<{success?: boolean, error?: string}> {
  if (!data.nome) return { error: 'Nome obrigatório' };
  try {
    await db.insert(grupoproduto).values({ nome: data.nome });
    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (error: any) {
    return { error: 'Erro ao criar categoria' };
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateCategoria(id: number, data: any): Promise<{success?: boolean, error?: string}> {
  try {
    await db.update(grupoproduto).set({ nome: data.nome }).where(eq(grupoproduto.id, id));
    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (error: any) {
    return { error: 'Falha ao atualizar categoria.' };
  }
}

export async function deleteCategoria(id: number): Promise<{success?: boolean, error?: string}> {
  try {
    await db.delete(grupoproduto).where(eq(grupoproduto.id, id));
    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes('foreign key constraint')) {
      return { error: 'Não é possível deletar esta categoria pois existem Produtos vinculados a ela.' };
    }
    return { error: 'Falha ao excluir categoria.' };
  }
}
