'use server';
import db from '@/lib/db';
import { produto, grupoproduto } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getProdutos() {
  try {
    const records = await db
      .select({
        id: produto.id,
        descricao: produto.descricao,
        unidadeMedidaId: produto.unidadeMedidaId,
        grupoProdutoId: produto.grupoProdutoId,
        tipo: produto.tipo,
        precoUnitario: produto.precoUnitario,
        quantidadeAtual: produto.quantidadeAtual,
        grupoProduto: grupoproduto
      })
      .from(produto)
      .leftJoin(grupoproduto, eq(produto.grupoProdutoId, grupoproduto.id))
      .orderBy(produto.descricao);
    return records;
  } catch (error) {
    console.error("Erro ao buscar produtos:", error);
    return [];
  }
}

export async function createProduto(formData: FormData): Promise<void> {
  const descricao = formData.get('descricao') as string;
  const tipo = formData.get('tipo') as string; 
  const precoString = formData.get('precoUnitario') as string;
  const grupoString = formData.get('grupoProdutoId') as string;

  if (!descricao || !tipo) return;

  const precoUnitario = precoString ? parseFloat(precoString) : 0;
  const grupoProdutoId = grupoString && grupoString !== '0' ? parseInt(grupoString) : null;

  try {
    await db.insert(produto).values({ 
      descricao, 
      tipo,
      precoUnitario,
      grupoProdutoId,
      quantidadeAtual: 0 
    });
    revalidatePath('/dashboard/cadastros');
  } catch (error) {
    console.error("Erro ao criar produto:", error);
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateProduto(id: number, data: any) {
  try {
    await db.update(produto).set({ 
      descricao: data.descricao, 
      tipo: data.tipo,
      precoUnitario: data.precoUnitario ? parseFloat(data.precoUnitario) : 0,
      grupoProdutoId: data.grupoProdutoId && data.grupoProdutoId !== '0' ? parseInt(data.grupoProdutoId) : null
    }).where(eq(produto.id, id));
    
    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (error: any) {
    return { error: 'Falha ao atualizar produto.' };
  }
}

export async function deleteProduto(id: number) {
  try {
    await db.delete(produto).where(eq(produto.id, id));
    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes('foreign key constraint')) {
      return { error: 'Não é possível deletar este material pois existem Movimentações, Lotes ou Estoques associados a ele no sistema.' };
    }
    return { error: 'Falha grave ao tentar deletar o produto.' };
  }
}
