# PLANO E MANUAL TÉCNICO DE IMPLANTAÇÃO - SYS-FARM

Este documento destina-se aos **Técnicos de TI e Coordenadores de Implantação** responsáveis por instalar e fazer o *onboarding* (rodada inicial) do sistema SYS-FARM na rede hospitalar e de atenção básica do município.

---

## 1. Requisitos Técnicos
O sistema já encontra-se encapsulado na pasta `SYS-FARM` do servidor central.
- **Ecossistema:** Node.js (v24 LTS nativo).
- **Banco de Dados:** MySQL 8.0 ou superior (Serviço nativo).
- **Porta do Sistema:** `3000` (Certifique-se que o Firewall do Windows Server está liberado para o IP da rede local na porta tcp/3000).

---

## 2. Scripts de Manutenção e Vida (Esteira 1-2-3)
Dentro da pasta `SYS-FARM`, utilize os scripts enumerados para evitar erros:
1. **`1-ASSISTENTE_IMPLANTACAO.bat`**: **Uso Único.** Assistente interativo que cria o banco, testa conexão, gera chaves de segurança e faz a carga base de dados (Seed).
2. **`2-INICIAR_PRODUCAO.bat`**: **Uso Diário.** O botão principal para ligar o servidor para uso da rede hospitalar.
3. **`3-ATUALIZAR_SISTEMA.bat`**: **Manutenção.** Recompila o código fonte em caso de atualizações de versão enviadas pela engenharia.

---

## 3. Senhas Padrões e Usuários (Seed Automático)

O Assistente de Implantação já carrega a base de dados com os seguintes perfis prontos para treinamento (Senha padrão: **`123456`**). 
*Lembre-se: No login, digite apenas os números do CPF.*

| Perfil (Role) | Função Principal | CPF (Login) | Senha Padrão |
| --- | --- | --- | --- |
| **ADMIN** | Gestão de TI e Relatórios Globais | `00000000000` | `123456` |
| **FARMACEUTICO** | Almoxarife Chefe (CAF Central) | `11111111111` | `123456` |
| **ENFERMEIRO** | Gestão de Leitos e Triagem | `22222222222` | `123456` |
| **MEDICO** | Prontuário, Prescrição e CIDs | `33333333333` | `123456` |
| **RECEPCAO** | Cadastro de Pacientes / Boletim | `44444444444` | `123456` |
| **MOTORISTA** | Rotas e Cargas (Suprimentos) | `55555555555` | `123456` |

---

## 4. Roteiro Passo a Passo de Implantação

### Passo 1: Infraestrutura e Assistente (Obrigatório)
1. **Verificação:** Certifique-se que o **MySQL 8.0 ou superior** está ligado como serviço e o Node.js v24 instalado.
2. **Execução:** Dê dois cliques no **`1-ASSISTENTE_IMPLANTACAO.bat`**.
3. **Interação no Terminal:**
   - **Nome do Município:** Digite o nome oficial (Ex: Prefeitura de Anajatuba).
   - **Dados de Rede:** Pressione [ENTER] para aceitar os padrões (127.0.0.1:3306).
   - **Senha do MySQL:** Digite a senha do seu usuário 'root'.
4. **Carga Base:** O sistema criará o banco `sysfarm`, todas as tabelas e injetará os usuários de teste automaticamente.
5. **Aguarde:** O processo termina com a mensagem de "Sucesso".

### Passo 2: Ligando o Sistema Diariamente
1. Execute o **`2-INICIAR_PRODUCAO.bat`**.
2. Acesse no navegador: `http://localhost:3000`.

### Passo 3: Primeiras Configurações de Gestão
1. Logue como **ADMIN** (`00000000000` / `123456`).
2. Vá em **Configurações** e suba o logotipo oficial da prefeitura.
3. Em **Gerir Contas**, cadastre o nome real dos médicos e enfermeiros, substituindo os acessos genéricos.

---

### Termo de Garantia e Logs:
*Nota Técnica:* Todas as operações são auditadas por UUID. O sistema gera automaticamente relatórios de CMM (Consumo Médio Mensal) baseados na rastreabilidade dos lotes. Nenhuma manipulação direta de banco de dados deve ser feita para não invalidar a trilha de auditoria contábil.
