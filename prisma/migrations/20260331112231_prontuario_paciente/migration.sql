-- CreateTable
CREATE TABLE `Usuario` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,
    `apelido` VARCHAR(191) NULL,
    `cpf` VARCHAR(191) NOT NULL,
    `senha` VARCHAR(191) NOT NULL,
    `rg` VARCHAR(191) NULL,
    `cns` VARCHAR(191) NULL,
    `dataNascimento` DATETIME(3) NULL,
    `email` VARCHAR(191) NULL,
    `cep` VARCHAR(191) NULL,
    `logradouro` VARCHAR(191) NULL,
    `bairro` VARCHAR(191) NULL,
    `municipio` VARCHAR(191) NULL,
    `uf` VARCHAR(191) NULL,
    `conselho` VARCHAR(191) NULL,
    `ocupacao` VARCHAR(191) NULL,
    `credenciadoSus` BOOLEAN NOT NULL DEFAULT false,
    `role` VARCHAR(191) NOT NULL DEFAULT 'FARMACEUTICO',
    `armazemId` INTEGER NULL,

    UNIQUE INDEX `Usuario_cpf_key`(`cpf`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Armazem` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `descricao` VARCHAR(191) NOT NULL,
    `tipo` VARCHAR(191) NOT NULL,
    `unidadeSaudeId` INTEGER NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TipoGrupoProduto` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GrupoProduto` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,
    `tipoGrupoId` INTEGER NULL,
    `isPsicotropico` BOOLEAN NOT NULL DEFAULT false,
    `isAntibiotico` BOOLEAN NOT NULL DEFAULT false,
    `isFarmaciaBasica` BOOLEAN NOT NULL DEFAULT false,
    `isEspecializado` BOOLEAN NOT NULL DEFAULT false,
    `isEstrategico` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UnidadeMedida` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,
    `sigla` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Produto` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `descricao` VARCHAR(191) NOT NULL,
    `unidadeMedidaId` INTEGER NULL,
    `grupoProdutoId` INTEGER NULL,
    `tipo` VARCHAR(191) NOT NULL,
    `precoUnitario` DOUBLE NULL,
    `quantidadeAtual` DOUBLE NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LoteProduto` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `numeroLote` VARCHAR(191) NOT NULL,
    `dataValidade` DATETIME(3) NOT NULL,
    `produtoId` INTEGER NOT NULL,

    UNIQUE INDEX `LoteProduto_produtoId_numeroLote_key`(`produtoId`, `numeroLote`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EstoqueLocal` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `produtoId` INTEGER NOT NULL,
    `armazemId` INTEGER NOT NULL,
    `loteId` INTEGER NULL,
    `quantidade` DOUBLE NOT NULL DEFAULT 0,

    UNIQUE INDEX `EstoqueLocal_produtoId_armazemId_loteId_key`(`produtoId`, `armazemId`, `loteId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CentroCusto` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Paciente` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(191) NOT NULL,
    `cpf` VARCHAR(191) NULL,
    `cns` VARCHAR(191) NULL,
    `prontuario` VARCHAR(191) NULL,
    `dataNascimento` DATETIME(3) NULL,
    `sexo` VARCHAR(191) NULL,
    `nomeMae` VARCHAR(191) NULL,
    `nomePai` VARCHAR(191) NULL,
    `telefone` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `cep` VARCHAR(191) NULL,
    `logradouro` VARCHAR(191) NULL,
    `numero` VARCHAR(191) NULL,
    `complemento` VARCHAR(191) NULL,
    `bairro` VARCHAR(191) NULL,
    `municipio` VARCHAR(191) NULL,
    `uf` VARCHAR(191) NULL,
    `tipoSanguineo` VARCHAR(191) NULL,
    `alergias` VARCHAR(191) NULL,
    `condicoesCronicas` VARCHAR(191) NULL,
    `convenio` VARCHAR(191) NULL DEFAULT 'SUS',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Paciente_cpf_key`(`cpf`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Internacao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `pacienteId` INTEGER NOT NULL,
    `tipo` VARCHAR(191) NOT NULL DEFAULT 'AMBULATORIO',
    `motivoAtendimento` VARCHAR(191) NULL,
    `hipoteseDiagnostica` VARCHAR(191) NULL,
    `cid10` VARCHAR(191) NULL,
    `armazemId` INTEGER NULL,
    `usuarioAdmissaoId` INTEGER NULL,
    `dataEntrada` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `dataSaida` DATETIME(3) NULL,
    `statusAlta` VARCHAR(191) NULL,
    `observacoesAlta` VARCHAR(191) NULL,
    `ativa` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EvolucaoPaciente` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `internacaoId` INTEGER NOT NULL,
    `tipo` VARCHAR(191) NOT NULL,
    `texto` TEXT NOT NULL,
    `usuarioId` INTEGER NULL,
    `dataHora` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SinalVital` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `internacaoId` INTEGER NOT NULL,
    `pressaoSistolica` INTEGER NULL,
    `pressaoDiastolica` INTEGER NULL,
    `frequenciaCardiaca` INTEGER NULL,
    `frequenciaRespiratoria` INTEGER NULL,
    `temperatura` DOUBLE NULL,
    `saturacaoO2` INTEGER NULL,
    `glicemia` DOUBLE NULL,
    `peso` DOUBLE NULL,
    `altura` DOUBLE NULL,
    `dor` INTEGER NULL,
    `usuarioId` INTEGER NULL,
    `dataHora` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Prescricao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `internacaoId` INTEGER NOT NULL,
    `medicoId` INTEGER NULL,
    `observacoes` TEXT NULL,
    `dataHora` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `ativa` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ItemPrescricao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `prescricaoId` INTEGER NOT NULL,
    `produtoId` INTEGER NOT NULL,
    `dose` VARCHAR(191) NULL,
    `via` VARCHAR(191) NULL,
    `frequencia` VARCHAR(191) NULL,
    `duracaoDias` INTEGER NULL,
    `quantidadeTotal` DOUBLE NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DispensacaoItem` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `itemPrescricaoId` INTEGER NOT NULL,
    `movimentacaoId` INTEGER NULL,
    `quantidade` DOUBLE NOT NULL,
    `farmaceuticoId` INTEGER NULL,
    `observacao` VARCHAR(191) NULL,
    `dataHora` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Movimentacao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tipo` VARCHAR(191) NOT NULL,
    `dataHora` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `armazemOrigemId` INTEGER NULL,
    `armazemDestinoId` INTEGER NULL,
    `pacienteId` INTEGER NULL,
    `medicoPrescritorId` INTEGER NULL,
    `usuarioId` INTEGER NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ItemMovimentacao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `movimentacaoId` INTEGER NOT NULL,
    `produtoId` INTEGER NOT NULL,
    `loteId` INTEGER NULL,
    `quantidade` DOUBLE NOT NULL,
    `quantidadeDose` DOUBLE NULL,
    `frequencia` VARCHAR(191) NULL,
    `duracaoDias` INTEGER NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Requisicao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `dataHora` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `status` VARCHAR(191) NOT NULL DEFAULT 'PENDENTE',
    `recebedorId` INTEGER NULL,
    `dataRecebimento` DATETIME(3) NULL,
    `armazemSolicitanteId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ItemRequisicao` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `quantidade` INTEGER NOT NULL,
    `produtoId` INTEGER NOT NULL,
    `requisicaoId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Configuracao` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `municipioNome` VARCHAR(191) NOT NULL DEFAULT 'ANAJATUBA',
    `municipioEstado` VARCHAR(191) NOT NULL DEFAULT 'MA',
    `nomeSistema` VARCHAR(191) NOT NULL DEFAULT 'SYS-FARM-APP',
    `logotipoUrl` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Usuario` ADD CONSTRAINT `Usuario_armazemId_fkey` FOREIGN KEY (`armazemId`) REFERENCES `Armazem`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GrupoProduto` ADD CONSTRAINT `GrupoProduto_tipoGrupoId_fkey` FOREIGN KEY (`tipoGrupoId`) REFERENCES `TipoGrupoProduto`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Produto` ADD CONSTRAINT `Produto_unidadeMedidaId_fkey` FOREIGN KEY (`unidadeMedidaId`) REFERENCES `UnidadeMedida`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Produto` ADD CONSTRAINT `Produto_grupoProdutoId_fkey` FOREIGN KEY (`grupoProdutoId`) REFERENCES `GrupoProduto`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LoteProduto` ADD CONSTRAINT `LoteProduto_produtoId_fkey` FOREIGN KEY (`produtoId`) REFERENCES `Produto`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EstoqueLocal` ADD CONSTRAINT `EstoqueLocal_produtoId_fkey` FOREIGN KEY (`produtoId`) REFERENCES `Produto`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EstoqueLocal` ADD CONSTRAINT `EstoqueLocal_armazemId_fkey` FOREIGN KEY (`armazemId`) REFERENCES `Armazem`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EstoqueLocal` ADD CONSTRAINT `EstoqueLocal_loteId_fkey` FOREIGN KEY (`loteId`) REFERENCES `LoteProduto`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Internacao` ADD CONSTRAINT `Internacao_pacienteId_fkey` FOREIGN KEY (`pacienteId`) REFERENCES `Paciente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Internacao` ADD CONSTRAINT `Internacao_armazemId_fkey` FOREIGN KEY (`armazemId`) REFERENCES `Armazem`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EvolucaoPaciente` ADD CONSTRAINT `EvolucaoPaciente_internacaoId_fkey` FOREIGN KEY (`internacaoId`) REFERENCES `Internacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SinalVital` ADD CONSTRAINT `SinalVital_internacaoId_fkey` FOREIGN KEY (`internacaoId`) REFERENCES `Internacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Prescricao` ADD CONSTRAINT `Prescricao_internacaoId_fkey` FOREIGN KEY (`internacaoId`) REFERENCES `Internacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ItemPrescricao` ADD CONSTRAINT `ItemPrescricao_prescricaoId_fkey` FOREIGN KEY (`prescricaoId`) REFERENCES `Prescricao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ItemPrescricao` ADD CONSTRAINT `ItemPrescricao_produtoId_fkey` FOREIGN KEY (`produtoId`) REFERENCES `Produto`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DispensacaoItem` ADD CONSTRAINT `DispensacaoItem_itemPrescricaoId_fkey` FOREIGN KEY (`itemPrescricaoId`) REFERENCES `ItemPrescricao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Movimentacao` ADD CONSTRAINT `Movimentacao_armazemOrigemId_fkey` FOREIGN KEY (`armazemOrigemId`) REFERENCES `Armazem`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Movimentacao` ADD CONSTRAINT `Movimentacao_armazemDestinoId_fkey` FOREIGN KEY (`armazemDestinoId`) REFERENCES `Armazem`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Movimentacao` ADD CONSTRAINT `Movimentacao_pacienteId_fkey` FOREIGN KEY (`pacienteId`) REFERENCES `Paciente`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Movimentacao` ADD CONSTRAINT `Movimentacao_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `Usuario`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ItemMovimentacao` ADD CONSTRAINT `ItemMovimentacao_movimentacaoId_fkey` FOREIGN KEY (`movimentacaoId`) REFERENCES `Movimentacao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ItemMovimentacao` ADD CONSTRAINT `ItemMovimentacao_produtoId_fkey` FOREIGN KEY (`produtoId`) REFERENCES `Produto`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ItemMovimentacao` ADD CONSTRAINT `ItemMovimentacao_loteId_fkey` FOREIGN KEY (`loteId`) REFERENCES `LoteProduto`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Requisicao` ADD CONSTRAINT `Requisicao_recebedorId_fkey` FOREIGN KEY (`recebedorId`) REFERENCES `Usuario`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Requisicao` ADD CONSTRAINT `Requisicao_armazemSolicitanteId_fkey` FOREIGN KEY (`armazemSolicitanteId`) REFERENCES `Armazem`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ItemRequisicao` ADD CONSTRAINT `ItemRequisicao_produtoId_fkey` FOREIGN KEY (`produtoId`) REFERENCES `Produto`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ItemRequisicao` ADD CONSTRAINT `ItemRequisicao_requisicaoId_fkey` FOREIGN KEY (`requisicaoId`) REFERENCES `Requisicao`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
