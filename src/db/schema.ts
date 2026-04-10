import { mysqlTable, int, varchar, boolean, datetime, float, text, unique } from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';

// TABELAS =========================================
export const armazem = mysqlTable('armazem', { id: int('id').primaryKey().autoincrement(), descricao: varchar('descricao', { length: 255 }).notNull(), tipo: varchar('tipo', { length: 255 }).notNull(), unidadeSaudeId: int('unidadeSaudeId') });
export const centrocusto = mysqlTable('centrocusto', { id: int('id').primaryKey().autoincrement(), nome: varchar('nome', { length: 255 }).notNull() });
export const configuracao = mysqlTable('configuracao', { id: int('id').primaryKey().default(1), municipioNome: varchar('municipioNome', { length: 255 }).notNull(), municipioEstado: varchar('municipioEstado', { length: 2 }).notNull(), nomeSistema: varchar('nomeSistema', { length: 255 }).notNull(), logotipoUrl: varchar('logotipoUrl', { length: 255 }) });
export const dispensacaoitem = mysqlTable('dispensacaoitem', { id: int('id').primaryKey().autoincrement(), itemPrescricaoId: int('itemPrescricaoId').notNull(), movimentacaoId: int('movimentacaoId'), quantidade: float('quantidade').notNull(), farmaceuticoId: int('farmaceuticoId'), observacao: varchar('observacao', { length: 255 }), dataHora: datetime('dataHora').notNull().default(new Date()) });
export const evolucaopaciente = mysqlTable('evolucaopaciente', { id: int('id').primaryKey().autoincrement(), internacaoId: int('internacaoId').notNull(), tipo: varchar('tipo', { length: 255 }).notNull(), texto: text('texto').notNull(), usuarioId: int('usuarioId'), dataHora: datetime('dataHora').notNull().default(new Date()) });
export const grupoproduto = mysqlTable('grupoproduto', { id: int('id').primaryKey().autoincrement(), nome: varchar('nome', { length: 255 }).notNull(), tipoGrupoId: int('tipoGrupoId'), isPsicotropico: boolean('isPsicotropico').notNull().default(false), isAntibiotico: boolean('isAntibiotico').notNull().default(false), isFarmaciaBasica: boolean('isFarmaciaBasica').notNull().default(false), isEspecializado: boolean('isEspecializado').notNull().default(false), isEstrategico: boolean('isEstrategico').notNull().default(false) });
export const internacao = mysqlTable('internacao', { id: int('id').primaryKey().autoincrement(), pacienteId: int('pacienteId').notNull(), tipo: varchar('tipo', { length: 255 }).notNull().default('AMBULATORIO'), motivoAtendimento: varchar('motivoAtendimento', { length: 255 }), hipoteseDiagnostica: varchar('hipoteseDiagnostica', { length: 255 }), cid10: varchar('cid10', { length: 255 }), armazemId: int('armazemId'), usuarioAdmissaoId: int('usuarioAdmissaoId'), dataEntrada: datetime('dataEntrada').notNull().default(new Date()), dataSaida: datetime('dataSaida'), statusAlta: varchar('statusAlta', { length: 255 }), observacoesAlta: varchar('observacoesAlta', { length: 255 }), ativa: boolean('ativa').notNull().default(true) });
export const itemmovimentacao = mysqlTable('itemmovimentacao', { id: int('id').primaryKey().autoincrement(), movimentacaoId: int('movimentacaoId').notNull(), produtoId: int('produtoId').notNull(), loteId: int('loteId'), quantidade: float('quantidade').notNull(), quantidadeDose: float('quantidadeDose'), frequencia: varchar('frequencia', { length: 255 }), duracaoDias: int('duracaoDias') });
export const itemprescricao = mysqlTable('itemprescricao', { id: int('id').primaryKey().autoincrement(), prescricaoId: int('prescricaoId').notNull(), produtoId: int('produtoId').notNull(), dose: varchar('dose', { length: 255 }), via: varchar('via', { length: 255 }), frequencia: varchar('frequencia', { length: 255 }), duracaoDias: int('duracaoDias'), quantidadeTotal: float('quantidadeTotal') });
export const itemrequisicao = mysqlTable('itemrequisicao', { id: int('id').primaryKey().autoincrement(), quantidade: int('quantidade').notNull(), produtoId: int('produtoId').notNull(), requisicaoId: int('requisicaoId').notNull() });
export const loteproduto = mysqlTable('loteproduto', { id: int('id').primaryKey().autoincrement(), numeroLote: varchar('numeroLote', { length: 255 }).notNull(), dataValidade: datetime('dataValidade').notNull(), produtoId: int('produtoId').notNull() });
export const movimentacao = mysqlTable('movimentacao', { id: int('id').primaryKey().autoincrement(), tipo: varchar('tipo', { length: 255 }).notNull(), dataHora: datetime('dataHora').notNull().default(new Date()), armazemOrigemId: int('armazemOrigemId'), armazemDestinoId: int('armazemDestinoId'), pacienteId: int('pacienteId'), medicoPrescritorId: int('medicoPrescritorId'), usuarioId: int('usuarioId') });
export const paciente = mysqlTable('paciente', { id: int('id').primaryKey().autoincrement(), nome: varchar('nome', { length: 255 }).notNull(), cpf: varchar('cpf', { length: 255 }).unique('Paciente_cpf_key'), cns: varchar('cns', { length: 255 }).unique('Paciente_cns_key'), prontuario: varchar('prontuario', { length: 255 }), dataNascimento: datetime('dataNascimento'), sexo: varchar('sexo', { length: 255 }), nomeMae: varchar('nomeMae', { length: 255 }), nomePai: varchar('nomePai', { length: 255 }), telefone: varchar('telefone', { length: 255 }), email: varchar('email', { length: 255 }), cep: varchar('cep', { length: 255 }), logradouro: varchar('logradouro', { length: 255 }), numero: varchar('numero', { length: 255 }), complemento: varchar('complemento', { length: 255 }), bairro: varchar('bairro', { length: 255 }), municipio: varchar('municipio', { length: 255 }), uf: varchar('uf', { length: 2 }), tipoSanguineo: varchar('tipoSanguineo', { length: 50 }), alergias: text('alergias'), condicoesCronicas: text('condicoesCronicas'), convenio: varchar('convenio', { length: 255 }).default('SUS'), createdAt: datetime('createdAt').notNull().default(new Date()), updatedAt: datetime('updatedAt').notNull().default(new Date()) });
export const prescricao = mysqlTable('prescricao', { id: int('id').primaryKey().autoincrement(), internacaoId: int('internacaoId').notNull(), medicoId: int('medicoId'), observacoes: text('observacoes'), dataHora: datetime('dataHora').notNull().default(new Date()), ativa: boolean('ativa').notNull().default(true) });
export const produto = mysqlTable('produto', { id: int('id').primaryKey().autoincrement(), descricao: varchar('descricao', { length: 255 }).notNull(), unidadeMedidaId: int('unidadeMedidaId'), grupoProdutoId: int('grupoProdutoId'), tipo: varchar('tipo', { length: 255 }).notNull(), precoUnitario: float('precoUnitario'), quantidadeAtual: float('quantidadeAtual').notNull().default(0) });
export const requisicao = mysqlTable('requisicao', { id: int('id').primaryKey().autoincrement(), dataHora: datetime('dataHora').notNull().default(new Date()), status: varchar('status', { length: 255 }).notNull().default('PENDENTE'), recebedorId: int('recebedorId'), dataRecebimento: datetime('dataRecebimento'), armazemSolicitanteId: int('armazemSolicitanteId').notNull() });
export const sinalvital = mysqlTable('sinalvital', { id: int('id').primaryKey().autoincrement(), internacaoId: int('internacaoId').notNull(), pressaoSistolica: int('pressaoSistolica'), pressaoDiastolica: int('pressaoDiastolica'), frequenciaCardiaca: int('frequenciaCardiaca'), frequenciaRespiratoria: int('frequenciaRespiratoria'), temperatura: float('temperatura'), saturacaoO2: int('saturacaoO2'), glicemia: float('glicemia'), peso: float('peso'), altura: float('altura'), dor: int('dor'), usuarioId: int('usuarioId'), dataHora: datetime('dataHora').notNull().default(new Date()) });
export const tipogrupoproduto = mysqlTable('tipogrupoproduto', { id: int('id').primaryKey().autoincrement(), nome: varchar('nome', { length: 255 }).notNull() });
export const unidademedida = mysqlTable('unidademedida', { id: int('id').primaryKey().autoincrement(), nome: varchar('nome', { length: 255 }).notNull(), sigla: varchar('sigla', { length: 255 }).notNull() });
export const usuario = mysqlTable('usuario', { id: int('id').primaryKey().autoincrement(), nome: varchar('nome', { length: 255 }).notNull(), apelido: varchar('apelido', { length: 255 }), cpf: varchar('cpf', { length: 255 }).notNull().unique('Usuario_cpf_key'), senha: varchar('senha', { length: 255 }).notNull(), rg: varchar('rg', { length: 255 }), cns: varchar('cns', { length: 255 }), dataNascimento: datetime('dataNascimento'), email: varchar('email', { length: 255 }), cep: varchar('cep', { length: 255 }), logradouro: varchar('logradouro', { length: 255 }), bairro: varchar('bairro', { length: 255 }), municipio: varchar('municipio', { length: 255 }), uf: varchar('uf', { length: 2 }), conselho: varchar('conselho', { length: 255 }), ocupacao: varchar('ocupacao', { length: 255 }), credenciadoSus: boolean('credenciadoSus').notNull().default(false), role: varchar('role', { length: 255 }).notNull().default('FARMACEUTICO'), armazemId: int('armazemId') });
export const estoquelocal = mysqlTable('estoquelocal', { id: int('id').primaryKey().autoincrement(), produtoId: int('produtoId').notNull(), armazemId: int('armazemId').notNull(), loteId: int('loteId'), quantidade: float('quantidade').notNull().default(0) }, (t) => ({ unq: unique('EstoqueUniqueId').on(t.armazemId, t.produtoId, t.loteId) }));
export const logauditoria = mysqlTable('logauditoria', { id: int('id').primaryKey().autoincrement(), dataHora: datetime('dataHora').notNull().default(new Date()), usuarioId: int('usuarioId'), acao: varchar('acao', { length: 255 }).notNull(), entidade: varchar('entidade', { length: 255 }).notNull(), entidadeId: varchar('entidadeId', { length: 255 }), detalhes: text('detalhes'), ip: varchar('ip', { length: 255 }) });

// RELATIONS =========================================
export const pacienteRelations = relations(paciente, ({ many }) => ({ internacoes: many(internacao) }));
export const internacaoRelations = relations(internacao, ({ one, many }) => ({ paciente: one(paciente, { fields: [internacao.pacienteId], references: [paciente.id] }), evolucoes: many(evolucaopaciente), sinaisVitais: many(sinalvital), prescricoes: many(prescricao) }));

export const evolucaoPacienteRelations = relations(evolucaopaciente, ({ one }) => ({
  internacao: one(internacao, { fields: [evolucaopaciente.internacaoId], references: [internacao.id] })
}));

export const sinalVitalRelations = relations(sinalvital, ({ one }) => ({
  internacao: one(internacao, { fields: [sinalvital.internacaoId], references: [internacao.id] })
}));

export const dispensacaoItemRelations = relations(dispensacaoitem, ({ one }) => ({
  itemPrescricao: one(itemprescricao, { fields: [dispensacaoitem.itemPrescricaoId], references: [itemprescricao.id] })
}));

export const prescricaoRelations = relations(prescricao, ({ one, many }) => ({ internacao: one(internacao, { fields: [prescricao.internacaoId], references: [internacao.id] }), itens: many(itemprescricao) }));
export const itemPrescricaoRelations = relations(itemprescricao, ({ one, many }) => ({ prescricao: one(prescricao, { fields: [itemprescricao.prescricaoId], references: [prescricao.id] }), produto: one(produto, { fields: [itemprescricao.produtoId], references: [produto.id] }), dispensacoes: many(dispensacaoitem) }));
export const usuarioRelations = relations(usuario, ({ one }) => ({ armazem: one(armazem, { fields: [usuario.armazemId], references: [armazem.id] }) }));

export const requisicaoRelations = relations(requisicao, ({ one, many }) => ({ armazemSolicitante: one(armazem, { fields: [requisicao.armazemSolicitanteId], references: [armazem.id] }), recebedor: one(usuario, { fields: [requisicao.recebedorId], references: [usuario.id] }), itens: many(itemrequisicao) }));
export const itemRequisicaoRelations = relations(itemrequisicao, ({ one, many }) => ({ 
  produto: one(produto, { fields: [itemrequisicao.produtoId], references: [produto.id] }),
  requisicao: one(requisicao, { fields: [itemrequisicao.requisicaoId], references: [requisicao.id] })
}));

export const produtoRelations = relations(produto, ({ one }) => ({ 
  grupoProduto: one(grupoproduto, { fields: [produto.grupoProdutoId], references: [grupoproduto.id] }) 
}));

export const movimentacaoRelations = relations(movimentacao, ({ one, many }) => ({
  armazemOrigem: one(armazem, { fields: [movimentacao.armazemOrigemId], references: [armazem.id], relationName: 'movimentacaoOrigem' }),
  armazemDestino: one(armazem, { fields: [movimentacao.armazemDestinoId], references: [armazem.id], relationName: 'movimentacaoDestino' }),
  paciente: one(paciente, { fields: [movimentacao.pacienteId], references: [paciente.id] }),
  usuario: one(usuario, { fields: [movimentacao.usuarioId], references: [usuario.id] }),
  itens: many(itemmovimentacao)
}));

export const itemMovimentacaoRelations = relations(itemmovimentacao, ({ one }) => ({
  movimentacao: one(movimentacao, { fields: [itemmovimentacao.movimentacaoId], references: [movimentacao.id] }),
  produto: one(produto, { fields: [itemmovimentacao.produtoId], references: [produto.id] }),
  lote: one(loteproduto, { fields: [itemmovimentacao.loteId], references: [loteproduto.id] })
}));

export const estoqueLocalRelations = relations(estoquelocal, ({ one }) => ({
  produto: one(produto, { fields: [estoquelocal.produtoId], references: [produto.id] }),
  armazem: one(armazem, { fields: [estoquelocal.armazemId], references: [armazem.id] }),
  lote: one(loteproduto, { fields: [estoquelocal.loteId], references: [loteproduto.id] })
}));

export const loteProdutoRelations = relations(loteproduto, ({ one, many }) => ({
  produto: one(produto, { fields: [loteproduto.produtoId], references: [produto.id] }),
  estoqueLocal: many(estoquelocal)
}));
