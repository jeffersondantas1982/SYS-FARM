import db from "./db";
import { logauditoria } from "../db/schema";

export async function logAction(
  usuarioId: number | undefined,
  acao: 'CRIACAO' | 'EDICAO' | 'EXCLUSAO' | 'AJUSTE' | 'DISPENSACAO',
  entidade: string,
  entidadeId?: string,
  detalhes?: string
) {
  try {
    if (!usuarioId) return; // Optional check

    await db.insert(logauditoria).values({
        usuarioId,
        acao,
        entidade,
        entidadeId,
        detalhes,
        dataHora: new Date()
    });
  } catch (error) {
    console.error("Erro ao registrar log de auditoria:", error);
  }
}
