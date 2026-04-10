# MANUAL DO USUÁRIO - SYS-FARM

Bem-vindo ao **SYS-FARM**, o Sistema de Gestão Logística e Clínica de Saúde Municipal. Este manual detalha todas as funcionalidades do sistema para auxiliar usuários no dia a dia.

---

## 1. Acesso ao Sistema e Menus

### 1.1. Login
Para acessar o sistema, você precisará informar o seu **CPF** e **Senha**. O acesso é restrito e todas as ações ficam vinculadas à sua conta de usuário (nível de acesso), o que garante transparência por meio de trilhas de auditoria.

### 1.2. Organização do Menu (Sidebar)
O menu lateral é inteligente e se adapta automaticamente à sua profissão (Role). 
Ele é dividido em 4 Categorias Principais:

#### 📋 GERAL
* **Início (Dashboard):** Tela principal com atalhos rápidos e alertas para você.
* **Minha Carga (Motoristas):** Permite aos motoristas visualizarem as ordens de transporte pendentes e confirmarem recebimentos nas unidades de destino.

#### ⚙️ OPERACIONAL (Focado na Farmácia e Almoxarifado)
* **Suprimentos (CAF):** Módulo para registros de entradas e compras no Almoxarifado Central (CAF). Permite anexar ordens de compra e validar lotes por código de barras.
* **Nova Distribuição / Transferência:** Função para que o CAF envie insumos para Centros de Saúde e Postos ou transfira medicações entre Unidades.
* **Dispensação:** Local de dispensação de medicamentos para Pacientes Físicos (cidadãos) a partir da receita médica. O sistema faz a dedução automática priorizando lotes que vão vencer mais cedo (FEFO).
* **Inventário:** Módulo para conferência técnica de estoque físico vs estoque computado e possibilidade de ajustes contábeis acompanhados de justificativas.
* **Histórico (Movimentações):** Consulta de todas as saídas, entradas, perdas e transferências.

#### 🩺 CLÍNICO / ASSISTÊNCIA (Focado em Médicos, Recepcionistas e Enfermeiros)
* **Prontuário:** Coração do módulo clínico. Permite visualizar e alterar dados pessoais do paciente e todo seu histórico na unidade.
  * *Nova Admissão / Triagem:* Abre uma internação ou atendimento ambulatorial para o paciente.
  * *Sinais Vitais:* Aba para evolução de pulso, PA, e peso aferidos pela enfermagem.
  * *Evolução Clínica:* Espaço do prontuário para o médico ou enfermeiro redigir as anotações do quadro.
  * *Prescrições e Dispensar:* Local para gerar prescrição. Médicos prescrevem; Farmácia clica em "Dispensar" ao repassar a dose à beira do leito ou postinho.
* **Fazer Solicitação (Pedidos de Setor):** Enfermeiros/médicos podem criar rapidamente pedidos de consumo interno ou solicitar farmácia.

#### 📊 INTELIGÊNCIA & GESTÃO (Focado na Gestão de Saúde e Coordenação)
* **Relatórios (CMM - Consumo Médio Mensal):** Permite extrair os relatórios de consumo por período e gerar PDFs e planilhas oficiais (TCE) da contabilidade. Exibe alertas críticos de ruptura de estoque.
* **Rastreabilidade:** Módulo de busca pesada para localizar onde cada caixa de lote específico foi parar (perfeito para *Recalls* da ANVISA).
* **Configurações / Cadastros:** Administração Base (Cadastro de Lotes, Unidades de Saúde, Produtos, fornecedores).
* **Gerir Contas:** Exclusivo para administradores: Criar senhas para recepcionistas, enfermeiros e médicos.

---

## 2. Instruções de Fluxos Críticos

### Fluxo de Prontuário Médico & Dispensação
1. **Recepção/Triagem:** Cria ou busca o Paciente e abre um *Atendimento/Admissão*.
2. **Médico/Enfermeiro:** Entra no Prontuário e registra os *Sinais Vitais* e a *Evolução*.
3. **Médico:** Gera uma *Prescrição Médica*, configurando dose, frequência e dias.
4. **Almoxarifado/Farmácia da Unidade:** Entra no mesmo prontuário, vai na aba de Prescrições e clica no botão azul **"Dispensar"**. Isso descontará o item do estoque automaticamente usando a inteligência de FEFO (Venceu Primeiro, Sai Primeiro).

### Fluxo de Suprimentos
Sempre que o município receber uma carreta/lote de compras da Distribuidora:
1. Acesse **Suprimentos (CAF)**.
2. Gere um registro com o Fornecedor e o Número da Nota.
3. Insira e bipe os produtos, especificando Data de Validade e Número de Lote (Essencial para não travar saídas futuras).

---
*Em caso de comportamentos atípicos ou erros, notifique o Administrador Local ou abra um ticket para o Setor de T.I. da Saúde Municipal.*
