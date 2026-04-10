'use server';

import db from '@/lib/db';
import { estoquelocal, movimentacao, itemmovimentacao } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { eq, and, isNull } from 'drizzle-orm';

export async function performAjuste(
  armazemId: number, 
  produtoId: number, 
  loteId: number | null, 
  novaQuantidade: number,
  justificativa: string
) {
  const user = await getCurrentUser();
  
  if (!user || user.role !== 'ADMIN') {
    return { error: 'Acesso negado. Apenas administradores podem realizar ajustes de inventário.' };
  }

  try {
    const whereClause = loteId 
      ? and(eq(estoquelocal.armazemId, armazemId), eq(estoquelocal.produtoId, produtoId), eq(estoquelocal.loteId, loteId))
      : and(eq(estoquelocal.armazemId, armazemId), eq(estoquelocal.produtoId, produtoId), isNull(estoquelocal.loteId));

    const [estoque] = await db.select().from(estoquelocal).where(whereClause);

    const quantidadeAntiga = estoque?.quantidade || 0;
    const delta = novaQuantidade - quantidadeAntiga;

    if (delta === 0) return { error: 'A nova quantidade é igual à atual. Nenhum ajuste necessário.' };

    await db.transaction(async (tx) => {
      if (estoque) {
        await tx.update(estoquelocal)
          .set({ quantidade: novaQuantidade })
          .where(whereClause);
      } else {
        await tx.insert(estoquelocal).values({
          armazemId,
          produtoId,
          loteId: loteId || null,
          quantidade: novaQuantidade
        });
      }

      const [insertResult] = await tx.insert(movimentacao).values({
        tipo: delta > 0 ? 'AJUSTE_INVENTARIO_ENTRADA' : 'AJUSTE_INVENTARIO_SAIDA',
        usuarioId: user.id,
        armazemDestinoId: delta > 0 ? armazemId : null,
        armazemOrigemId: delta < 0 ? armazemId : null,
      });

      await tx.insert(itemmovimentacao).values({
        movimentacaoId: insertResult.insertId,
        produtoId,
        loteId: loteId || null,
        quantidade: Math.abs(delta)
      });
    });

    revalidatePath('/dashboard/relatorios');
    revalidatePath('/dashboard/inventario');
    
    return { success: true, delta };
  } catch (err: any) {
    console.error("Erro no ajuste de inventário:", err);
    return { error: 'Falha ao processar o ajuste. Verifique os dados e tente novamente.' };
  }
}
