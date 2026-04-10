'use server';

import db from '@/lib/db';
import { movimentacao, itemmovimentacao, loteproduto, estoquelocal, produto, paciente } from '@/db/schema';
import { eq, and, gt, desc, asc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function registrarEntrada(
  armazemDestinoId: number, 
  itens: { produtoId: number, quantidade: number, lote: string, dataValidade: string }[]
) {
  try {
    await db.transaction(async (tx) => {
      const resolvedLotes = [];
      
      for(const item of itens) {
        if(!item.lote || !item.dataValidade) throw new Error("Lote e Validade são obrigatórios");
        
        let [loteProduto] = await tx.select().from(loteproduto).where(
          and(eq(loteproduto.produtoId, item.produtoId), eq(loteproduto.numeroLote, item.lote))
        );
        
        if (!loteProduto) {
           const [insertLote] = await tx.insert(loteproduto).values({
             numeroLote: item.lote,
             dataValidade: new Date(item.dataValidade),
             produtoId: item.produtoId
           });
           [loteProduto] = await tx.select().from(loteproduto).where(eq(loteproduto.id, insertLote.insertId));
        }
        
        resolvedLotes.push({ ...item, loteId: loteProduto.id });
      }

      const [movResult] = await tx.insert(movimentacao).values({
        tipo: 'Entrada_Compra',
        armazemDestinoId,
      });

      const itensValues = resolvedLotes.map(item => ({
        movimentacaoId: movResult.insertId,
        produtoId: item.produtoId,
        quantidade: item.quantidade,
        loteId: item.loteId
      }));
      if (itensValues.length > 0) {
        await tx.insert(itemmovimentacao).values(itensValues);
      }

      for (const item of resolvedLotes) {
        const [prod] = await tx.select().from(produto).where(eq(produto.id, item.produtoId));
        if (prod) {
          await tx.update(produto).set({ quantidadeAtual: prod.quantidadeAtual + item.quantidade }).where(eq(produto.id, item.produtoId));
        }

        const [est] = await tx.select().from(estoquelocal).where(
          and(
            eq(estoquelocal.produtoId, item.produtoId), 
            eq(estoquelocal.armazemId, armazemDestinoId), 
            eq(estoquelocal.loteId, item.loteId)
          )
        );

        if (est) {
          await tx.update(estoquelocal).set({ quantidade: est.quantidade + item.quantidade }).where(eq(estoquelocal.id, est.id));
        } else {
          await tx.insert(estoquelocal).values({
            produtoId: item.produtoId,
            armazemId: armazemDestinoId,
            loteId: item.loteId,
            quantidade: item.quantidade
          });
        }
      }
    });

    revalidatePath('/dashboard', 'layout');
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao registrar entrada:", error);
    return { error: error.message || 'Falha ao registrar a entrada no sistema.' };
  }
}

export async function getEntradas() {
  try {
    return await db.query.movimentacao.findMany({
      where: eq(movimentacao.tipo, 'Entrada_Compra'),
      with: {
        armazemDestino: true,
        itens: {
          with: {
            produto: true,
            lote: true
          }
        }
      },
      orderBy: [desc(movimentacao.dataHora)],
      limit: 50
    });
  } catch (error) {
    console.error("Erro ao listar entradas:", error);
    return [];
  }
}

export async function registrarTransferencia(
  armazemOrigemId: number,
  armazemDestinoId: number,
  itens: { produtoId: number, quantidade: number }[]
) {
  try {
    await db.transaction(async (tx) => {
      const itensMovimentacaoToCreate = [];
      
      for (const item of itens) {
         let qtdRestante = item.quantidade;
         
         const estoquesDisponiveis = await tx.select({
           id: estoquelocal.id,
           quantidade: estoquelocal.quantidade,
           loteId: estoquelocal.loteId,
           produtoId: estoquelocal.produtoId,
           armazemId: estoquelocal.armazemId,
           dataValidade: loteproduto.dataValidade
         }).from(estoquelocal)
         .leftJoin(loteproduto, eq(estoquelocal.loteId, loteproduto.id))
         .where(
           and(
             eq(estoquelocal.produtoId, item.produtoId),
             eq(estoquelocal.armazemId, armazemOrigemId),
             gt(estoquelocal.quantidade, 0)
           )
         ).orderBy(asc(loteproduto.dataValidade)); // FEFO
         
         const totalDisponivel = estoquesDisponiveis.reduce((acc, est) => acc + est.quantidade, 0);
         if (totalDisponivel < item.quantidade) {
            throw new Error(`Estoque insuficiente do Produto #${item.produtoId}. Requer: ${item.quantidade}, Consta: ${totalDisponivel}`);
         }
         
         for (const estoque of estoquesDisponiveis) {
            if (qtdRestante <= 0) break;
            
            const qtdDrenar = Math.min(estoque.quantidade, qtdRestante);
            qtdRestante -= qtdDrenar;
            
            await tx.update(estoquelocal).set({ quantidade: estoque.quantidade - qtdDrenar }).where(eq(estoquelocal.id, estoque.id));
            
            const [estDestino] = await tx.select().from(estoquelocal).where(
              and(
                eq(estoquelocal.produtoId, item.produtoId),
                eq(estoquelocal.armazemId, armazemDestinoId),
                eq(estoquelocal.loteId, estoque.loteId!)
              )
            );

            if (estDestino) {
              await tx.update(estoquelocal).set({ quantidade: estDestino.quantidade + qtdDrenar }).where(eq(estoquelocal.id, estDestino.id));
            } else {
              await tx.insert(estoquelocal).values({
                produtoId: item.produtoId,
                armazemId: armazemDestinoId,
                loteId: estoque.loteId,
                quantidade: qtdDrenar
              });
            }
            
            itensMovimentacaoToCreate.push({
               produtoId: item.produtoId,
               quantidade: qtdDrenar,
               loteId: estoque.loteId
            });
         }
      }

      const [movResult] = await tx.insert(movimentacao).values({
        tipo: 'Transferencia_Saida',
        armazemOrigemId,
        armazemDestinoId,
      });

      const inserts = itensMovimentacaoToCreate.map(i => ({
        movimentacaoId: movResult.insertId,
        ...i
      }));
      if (inserts.length > 0) await tx.insert(itemmovimentacao).values(inserts);
    });

    revalidatePath('/dashboard', 'layout');
    return { success: true };
  } catch (error: any) {
    console.error("Erro na transferência:", error);
    return { error: error.message || 'Falha ao processar a transferência.' };
  }
}

export async function registrarDispensacao(
  armazemOrigemId: number,
  pacienteNome: string,
  itens: { produtoId: number, quantidade: number, frequencia?: string }[],
  pacienteId?: number
) {
  try {
    await db.transaction(async (tx) => {
      let idFinal = pacienteId;

      if (!idFinal) {
        let [pac] = await tx.select().from(paciente).where(eq(paciente.nome, pacienteNome));
        if (!pac) {
           const [newPac] = await tx.insert(paciente).values({ nome: pacienteNome, prontuario: 'GERADO-' + Date.now() });
           idFinal = newPac.insertId;
        } else {
           idFinal = pac.id;
        }
      }

      const itensMovimentacaoToCreate = [];
      
      for (const item of itens) {
         let qtdRestante = item.quantidade;
         
         const estoquesDisponiveis = await tx.select({
           id: estoquelocal.id,
           quantidade: estoquelocal.quantidade,
           loteId: estoquelocal.loteId,
         }).from(estoquelocal)
         .leftJoin(loteproduto, eq(estoquelocal.loteId, loteproduto.id))
         .where(
           and(
             eq(estoquelocal.produtoId, item.produtoId),
             eq(estoquelocal.armazemId, armazemOrigemId),
             gt(estoquelocal.quantidade, 0)
           )
         ).orderBy(asc(loteproduto.dataValidade)); // FEFO
         
         const totalDisponivel = estoquesDisponiveis.reduce((acc, est) => acc + est.quantidade, 0);
         if (totalDisponivel < item.quantidade) {
            throw new Error(`Estoque insuficiente do Produto #${item.produtoId}. Requer: ${item.quantidade}, Consta: ${totalDisponivel}`);
         }
         
         for (const estoque of estoquesDisponiveis) {
            if (qtdRestante <= 0) break;
            
            const qtdDrenar = Math.min(estoque.quantidade, qtdRestante);
            qtdRestante -= qtdDrenar;
            
            await tx.update(estoquelocal).set({ quantidade: estoque.quantidade - qtdDrenar }).where(eq(estoquelocal.id, estoque.id));

            const [prod] = await tx.select().from(produto).where(eq(produto.id, item.produtoId));
            if (prod) {
              await tx.update(produto).set({ quantidadeAtual: prod.quantidadeAtual - qtdDrenar }).where(eq(produto.id, item.produtoId));
            }
            
            itensMovimentacaoToCreate.push({
               produtoId: item.produtoId,
               quantidade: qtdDrenar,
               loteId: estoque.loteId,
               frequencia: item.frequencia || null
            });
         }
      }

      const [movResult] = await tx.insert(movimentacao).values({
        tipo: 'Dispensacao_Paciente',
        armazemOrigemId,
        pacienteId: idFinal,
      });

      const inserts = itensMovimentacaoToCreate.map(i => ({
        movimentacaoId: movResult.insertId,
        ...i
      }));
      if (inserts.length > 0) await tx.insert(itemmovimentacao).values(inserts);
    });

    revalidatePath('/dashboard', 'layout');
    return { success: true };
  } catch (error: any) {
    console.error("Erro na dispensação:", error);
    return { error: error.message || 'Falha na dispensação.' };
  }
}
