'use server';

import db from '@/lib/db';
import { requisicao, itemrequisicao, armazem, usuario, produto } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { registrarTransferencia } from './movimentacao';

export async function criarRequisicao(
  armazemSolicitanteId: number,
  itens: { produtoId: number; quantidade: number }[]
) {
  try {
    await db.transaction(async (tx) => {
      const [result] = await tx.insert(requisicao).values({
        armazemSolicitanteId,
        status: 'PENDENTE',
      });

      const insertValues = itens.map(i => ({
        requisicaoId: result.insertId,
        produtoId: i.produtoId,
        quantidade: i.quantidade
      }));

      await tx.insert(itemrequisicao).values(insertValues);
    });

    revalidatePath('/dashboard', 'layout');
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao solicitar insumos:", error);
    return { error: 'Ocorreu um erro interno ao processar a requisição.' };
  }
}

export async function confirmarRecebimento(requisicaoId: number, recebedorId: number) {
  try {
    await db.update(requisicao)
      .set({
        status: 'ENTREGUE',
        recebedorId,
        dataRecebimento: new Date()
      })
      .where(eq(requisicao.id, requisicaoId));

    revalidatePath('/dashboard', 'layout');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Ocorreu um erro ao assinar o recebimento desta carga.' };
  }
}

export async function aprovarRequisicao(requisicaoId: number, armazemCafId: number) {
  try {
    const [req] = await db.select().from(requisicao).where(eq(requisicao.id, requisicaoId));
    
    if (!req) throw new Error("Requisição não encontrada.");
    if (req.status !== 'PENDENTE') throw new Error("Requisição já processada.");

    const itensReq = await db.select().from(itemrequisicao).where(eq(itemrequisicao.requisicaoId, requisicaoId));
    
    const result = await registrarTransferencia(
      armazemCafId, 
      req.armazemSolicitanteId, 
      itensReq.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade }))
    );

    if (result.error) {
       throw new Error(`Falha ao empacotar transferência FEFO: ${result.error}`);
    }

    await db.update(requisicao)
      .set({ status: 'EM_ROTA_ENTREGA' })
      .where(eq(requisicao.id, requisicaoId));

    revalidatePath('/dashboard', 'layout');
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao aprovar requisição:", error);
    return { error: error.message || 'Falha ao processar e aprovar a requisição.' };
  }
}

export async function rejeitarRequisicao(requisicaoId: number) {
   try {
     await db.update(requisicao).set({ status: 'REJEITADA' }).where(eq(requisicao.id, requisicaoId));
     revalidatePath('/dashboard', 'layout');
     return { success: true };
   } catch (error: any) {
     return { error: 'Falha ao rejeitar requisição.' };
   }
}

export async function getRequisicoes() {
   try {
      return await db.query.requisicao.findMany({
          orderBy: [desc(requisicao.dataHora)],
          with: {
             armazemSolicitante: true,
             recebedor: true,
             itens: {
                 with: { produto: true }
             }
          }
      });
   } catch (error) {
      console.error(error);
      return [];
   }
}
