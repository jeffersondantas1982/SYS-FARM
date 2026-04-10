'use server';

import db from '@/lib/db';
import { paciente, internacao, evolucaopaciente, sinalvital, prescricao, dispensacaoitem, estoquelocal, movimentacao, itemmovimentacao, itemprescricao, loteproduto, produto } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';
import { PRONTUARIO_ROLES } from '@/lib/prontuario-roles';
import { logAction } from '@/lib/audit';
import { eq, or, like, and, desc, gt, asc } from 'drizzle-orm';

// ─── PACIENTES ────────────────────────────────────────────────────────────────
export async function getPacientes(busca?: string) {
  const whereClause = busca ? or(
      like(paciente.nome, `%${busca}%`),
      like(paciente.cpf, `%${busca}%`),
      like(paciente.cns, `%${busca}%`),
      like(paciente.prontuario, `%${busca}%`)
  ) : undefined;

  return await db.query.paciente.findMany({
    where: whereClause,
    with: { internacoes: { where: eq(internacao.ativa, true), limit: 1, orderBy: [desc(internacao.dataEntrada)] } },
    orderBy: [asc(paciente.nome)],
  });
}

export async function getPacienteById(id: number) {
  return await db.query.paciente.findFirst({
    where: eq(paciente.id, id),
    with: {
      internacoes: {
        orderBy: [desc(internacao.dataEntrada)],
        with: {
          evolucoes: { orderBy: [desc(evolucaopaciente.dataHora)] },
          sinaisVitais: { orderBy: [desc(sinalvital.dataHora)], limit: 10 },
          prescricoes: {
            orderBy: [desc(prescricao.dataHora)],
            with: {
              itens: {
                with: {
                  produto: true,
                  dispensacoes: { orderBy: [desc(dispensacaoitem.dataHora)] },
                }
              }
            }
          },
        }
      }
    }
  });
}

export async function criarPaciente(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || !PRONTUARIO_ROLES.includes(user.role)) return { error: 'Sem permissão.' };

  const nome = formData.get('nome') as string;
  if (!nome?.trim()) return { error: 'Nome é obrigatório.' };

  const cpf = (formData.get('cpf') as string)?.replace(/\D/g, '') || null;
  const cns = (formData.get('cns') as string) || null;

  if (cpf || cns) {
     const whereOr = [];
     if (cpf) whereOr.push(eq(paciente.cpf, cpf));
     if (cns) whereOr.push(eq(paciente.cns, cns));

     const [existing] = await db.select().from(paciente).where(or(...whereOr)).limit(1);
     if (existing) {
        return { error: 'Já existe um paciente cadastrado com este CPF ou CNS no sistema.' };
     }
  }

  const ano = new Date().getFullYear();
  const res = await db.select({ id: paciente.id }).from(paciente);
  const count = res.length;
  const prontuarioText = `P${ano}${String(count + 1).padStart(5, '0')}`;

  const [inserted] = await db.insert(paciente).values({
    nome: nome.trim().toUpperCase(),
    cpf: cpf || null,
    cns: cns || null,
    prontuario: prontuarioText,
    dataNascimento: formData.get('dataNascimento') ? new Date(formData.get('dataNascimento') as string) : null,
    sexo: (formData.get('sexo') as string) || null,
    nomeMae: (formData.get('nomeMae') as string) || null,
    nomePai: (formData.get('nomePai') as string) || null,
    telefone: (formData.get('telefone') as string) || null,
    email: (formData.get('email') as string) || null,
    cep: (formData.get('cep') as string) || null,
    logradouro: (formData.get('logradouro') as string) || null,
    numero: (formData.get('numero') as string) || null,
    complemento: (formData.get('complemento') as string) || null,
    bairro: (formData.get('bairro') as string) || null,
    municipio: (formData.get('municipio') as string) || null,
    uf: (formData.get('uf') as string) || null,
    tipoSanguineo: (formData.get('tipoSanguineo') as string) || null,
    alergias: (formData.get('alergias') as string) || null,
    condicoesCronicas: (formData.get('condicoesCronicas') as string) || null,
    convenio: (formData.get('convenio') as string) || 'SUS',
  });

  revalidatePath('/dashboard/prontuario');
  return { success: true, id: inserted.insertId };
}

export async function atualizarPaciente(id: number, formData: FormData) {
  const user = await getCurrentUser();
  if (!user || !['ADMIN', 'RECEPCAO'].includes(user.role)) return { error: 'Sem permissão.' };

  await db.update(paciente).set({
    nome: (formData.get('nome') as string)?.trim().toUpperCase(),
    cpf: (formData.get('cpf') as string)?.replace(/\D/g, '') || null,
    cns: (formData.get('cns') as string) || null,
    dataNascimento: formData.get('dataNascimento') ? new Date(formData.get('dataNascimento') as string) : null,
    sexo: (formData.get('sexo') as string) || null,
    nomeMae: (formData.get('nomeMae') as string) || null,
    nomePai: (formData.get('nomePai') as string) || null,
    telefone: (formData.get('telefone') as string) || null,
    email: (formData.get('email') as string) || null,
    cep: (formData.get('cep') as string) || null,
    logradouro: (formData.get('logradouro') as string) || null,
    numero: (formData.get('numero') as string) || null,
    bairro: (formData.get('bairro') as string) || null,
    municipio: (formData.get('municipio') as string) || null,
    uf: (formData.get('uf') as string) || null,
    tipoSanguineo: (formData.get('tipoSanguineo') as string) || null,
    alergias: (formData.get('alergias') as string) || null,
    condicoesCronicas: (formData.get('condicoesCronicas') as string) || null,
    convenio: (formData.get('convenio') as string) || 'SUS',
  }).where(eq(paciente.id, id));

  await logAction(user.id, 'EDICAO', 'Paciente', String(id), `Dados do paciente ${id} atualizados.`);
  revalidatePath(`/dashboard/prontuario/${id}`);
  return { success: true };
}

export async function excluirPaciente(id: number) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return { error: 'Apenas administradores podem excluir prontuários.' };

  try {
    await db.delete(paciente).where(eq(paciente.id, id));
    await logAction(user.id, 'EXCLUSAO', 'Paciente', String(id), `Prontuário ${id} excluído permanentemente.`);
    revalidatePath('/dashboard/prontuario');
    return { success: true };
  } catch (error: any) {
    if (error.message?.includes('foreign key constraint')) {
      return { error: 'Este prontuário não pode ser excluído pois possui histórico de atendimentos, prescrições ou movimentações vinculadas.' };
    }
    return { error: 'Falha ao excluir o prontuário.' };
  }
}

// ─── INTERNAÇÃO ───────────────────────────────────────────────────────────────
export async function abrirInternacao(pacienteId: number, formData: FormData) {
  const user = await getCurrentUser();
  if (!user || !['ADMIN', 'RECEPCAO'].includes(user.role)) return { error: 'Sem permissão.' };

  const [inserted] = await db.insert(internacao).values({
    pacienteId,
    tipo: (formData.get('tipo') as string) || 'AMBULATORIO',
    motivoAtendimento: (formData.get('motivoAtendimento') as string) || null,
    armazemId: formData.get('armazemId') ? Number(formData.get('armazemId')) : null,
    usuarioAdmissaoId: user.id,
  });

  revalidatePath(`/dashboard/prontuario/${pacienteId}`);
  return { success: true, id: inserted.insertId };
}

export async function darAlta(internacaoId: number, formData: FormData) {
  const user = await getCurrentUser();
  if (!user || !['ADMIN', 'RECEPCAO', 'MEDICO'].includes(user.role)) return { error: 'Sem permissão.' };

  await db.update(internacao).set({
    ativa: false,
    dataSaida: new Date(),
    statusAlta: (formData.get('statusAlta') as string) || 'ALTA_VOLUNTARIA',
    observacoesAlta: (formData.get('observacoesAlta') as string) || null,
    hipoteseDiagnostica: (formData.get('hipoteseDiagnostica') as string) || null,
    cid10: (formData.get('cid10') as string) || null,
  }).where(eq(internacao.id, internacaoId));

  revalidatePath('/dashboard/prontuario');
  return { success: true };
}

// ─── EVOLUÇÃO CLÍNICA ─────────────────────────────────────────────────────────
export async function registrarEvolucao(internacaoId: number, formData: FormData) {
  const user = await getCurrentUser();
  if (!user || !['ADMIN', 'MEDICO', 'ENFERMEIRO'].includes(user.role)) return { error: 'Sem permissão.' };

  const texto = formData.get('texto') as string;
  if (!texto?.trim()) return { error: 'Evolução não pode estar vazia.' };

  const tipoMap: Record<string, string> = {
    ADMIN: 'MEDICA',
    MEDICO: 'MEDICA',
    ENFERMEIRO: 'ENFERMAGEM',
  };

  await db.insert(evolucaopaciente).values({
      internacaoId,
      tipo: (formData.get('tipo') as string) || tipoMap[user.role] || 'MEDICA',
      texto: texto.trim(),
      usuarioId: user.id,
  });

  const [int] = await db.select({ pacienteId: internacao.pacienteId }).from(internacao).where(eq(internacao.id, internacaoId));
  revalidatePath(`/dashboard/prontuario/${int?.pacienteId}`);
  return { success: true };
}

// ─── SINAIS VITAIS ────────────────────────────────────────────────────────────
export async function registrarSinaisVitais(internacaoId: number, formData: FormData) {
  const user = await getCurrentUser();
  if (!user || !['ADMIN', 'MEDICO', 'ENFERMEIRO'].includes(user.role)) return { error: 'Sem permissão.' };

  const getNum = (key: string) => {
    const val = formData.get(key) as string;
    return val ? Number(val) : null;
  };
  const getFloat = (key: string) => {
    const val = formData.get(key) as string;
    return val ? parseFloat(val) : null;
  };

  await db.insert(sinalvital).values({
      internacaoId,
      pressaoSistolica: getNum('pressaoSistolica'),
      pressaoDiastolica: getNum('pressaoDiastolica'),
      frequenciaCardiaca: getNum('frequenciaCardiaca'),
      frequenciaRespiratoria: getNum('frequenciaRespiratoria'),
      temperatura: getFloat('temperatura'),
      saturacaoO2: getNum('saturacaoO2'),
      glicemia: getFloat('glicemia'),
      peso: getFloat('peso'),
      altura: getFloat('altura'),
      dor: getNum('dor'),
      usuarioId: user.id,
  });

  const [int] = await db.select({ pacienteId: internacao.pacienteId }).from(internacao).where(eq(internacao.id, internacaoId));
  revalidatePath(`/dashboard/prontuario/${int?.pacienteId}`);
  return { success: true };
}

// ─── PRESCRIÇÃO MÉDICA ────────────────────────────────────────────────────────
export async function criarPrescricao(internacaoId: number, itens: {
  produtoId: number; dose?: string; via?: string; frequencia?: string; duracaoDias?: number; quantidadeTotal?: number;
}[], observacoes?: string) {
  const user = await getCurrentUser();
  if (!user || !['ADMIN', 'MEDICO'].includes(user.role)) return { error: 'Sem permissão. Apenas médicos podem prescrever.' };

  if (!itens || itens.length === 0) return { error: 'Adicione pelo menos um medicamento.' };

  await db.transaction(async (tx) => {
    const [inserted] = await tx.insert(prescricao).values({
      internacaoId,
      medicoId: user.id,
      observacoes: observacoes || null,
    });
    const prescs = itens.map(i => ({
          prescricaoId: inserted.insertId,
          produtoId: i.produtoId,
          dose: i.dose || null,
          via: i.via || null,
          frequencia: i.frequencia || null,
          duracaoDias: i.duracaoDias || null,
          quantidadeTotal: i.quantidadeTotal || null,
    }));
    await tx.insert(itemprescricao).values(prescs);
  });

  const [int] = await db.select({ pacienteId: internacao.pacienteId }).from(internacao).where(eq(internacao.id, internacaoId));
  revalidatePath(`/dashboard/prontuario/${int?.pacienteId}`);
  return { success: true };
}

// ─── DISPENSAÇÃO ──────────────────────────────────────────────────────────────
export async function dispensarItem(itemPrescricaoId: number, quantidade: number, armazemId: number, observacao?: string) {
  const user = await getCurrentUser();
  if (!user || !['ADMIN', 'FARMACEUTICO'].includes(user.role)) return { error: 'Sem permissão.' };

  try {
    await db.transaction(async (tx) => {
      // 1. Busca o item de prescrição para saber qual produto
      const [item] = await tx.select().from(itemprescricao).where(eq(itemprescricao.id, itemPrescricaoId));
      if (!item) throw new Error('Item de prescrição não encontrado.');

      let qtdRestante = quantidade;

      // 2. Busca estoque disponível usando FEFO (First-Expire, First-Out)
      const estoquesDisponiveis = await tx.select({
        id: estoquelocal.id,
        quantidade: estoquelocal.quantidade,
        loteId: estoquelocal.loteId,
      }).from(estoquelocal)
      .leftJoin(loteproduto, eq(estoquelocal.loteId, loteproduto.id))
      .where(
        and(
          eq(estoquelocal.produtoId, item.produtoId),
          eq(estoquelocal.armazemId, armazemId),
          gt(estoquelocal.quantidade, 0)
        )
      ).orderBy(asc(loteproduto.dataValidade));

      const totalDisponivel = estoquesDisponiveis.reduce((acc, est) => acc + est.quantidade, 0);
      if (totalDisponivel < quantidade) {
        throw new Error(`Estoque insuficiente na sua unidade. Requer: ${quantidade}, Consta: ${totalDisponivel}`);
      }

      for (const estoque of estoquesDisponiveis) {
        if (qtdRestante <= 0) break;
        
        const qtdDrenar = Math.min(estoque.quantidade, qtdRestante);
        qtdRestante -= qtdDrenar;
        
        // Atualiza estoque local
        await tx.update(estoquelocal).set({ quantidade: estoque.quantidade - qtdDrenar }).where(eq(estoquelocal.id, estoque.id));

        // Atualiza estoque global do produto
        const [prod] = await tx.select().from(produto).where(eq(produto.id, item.produtoId));
        if (prod) {
          await tx.update(produto).set({ quantidadeAtual: prod.quantidadeAtual - qtdDrenar }).where(eq(produto.id, item.produtoId));
        }
      }

      // 3. Registra a dispensacao via prescricao
      await tx.insert(dispensacaoitem).values({
        itemPrescricaoId,
        quantidade,
        farmaceuticoId: user.id,
        observacao: observacao || null,
        dataHora: new Date(),
      });
    });

    revalidatePath('/dashboard/prontuario', 'layout');
    return { success: true };
  } catch (error: any) {
    console.error("Erro na dispensação da prescrição:", error);
    return { error: error.message || 'Falha na dispensação do item.' };
  }
}

export async function seedUsuariosClinicosAction() {
   return { error: 'Recurso desabilitado.' };
}
