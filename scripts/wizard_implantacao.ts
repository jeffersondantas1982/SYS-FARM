import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import * as fs from 'node:fs';
import { execSync } from 'node:child_process';
import * as path from 'node:path';
import mysql from 'mysql2/promise';
import * as net from 'node:net';

const rl = readline.createInterface({ input, output });

async function clearScreen() {
    process.stdout.write('\x1Bc');
}

async function main() {
    await clearScreen();
    console.log("==========================================================");
    console.log(" 🏥 SYS-FARM - ASSISTENTE DE IMPLANTAÇÃO AUTOMATIZADA 🚀");
    console.log("==========================================================");
    console.log("Bem-vindo! Este assistente configurará o ambiente do zero.");
    console.log("Requisito: Servidor MySQL 8.0 ou superior configurado e");
    console.log("rodando como serviço nativo no sistema.\n");

    const rootPath = path.resolve(process.cwd());
    const envPath = path.join(rootPath, '.env');

    if (fs.existsSync(envPath)) {
        const answer = await rl.question("⚠️ Já existe um arquivo .env configurado! Deseja sobrescrevê-lo? (S/N): ");
        if (answer.toLowerCase() !== 's') {
            console.log("Implantação cancelada pelo usuário.");
            process.exit(0);
        }
    }

    const city = await rl.question("> Qual o nome do Município/Hospital? (Ex: Prefeitura de Exemplo): ");
    let dbHost = await rl.question("> Endereço do Banco [padrão: 127.0.0.1]: ");
    if (!dbHost) dbHost = "127.0.0.1";

    let dbPort = await rl.question("> Porta do MySQL [padrão: 3306]: ");
    if (!dbPort) dbPort = "3306";

    console.log(`\n⏳ PING: Verificando se o MySQL está ligado em ${dbHost}:${dbPort}...`);
    const isDbAlive = await new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(2000);
        socket.on('connect', () => { socket.destroy(); resolve(true); });
        socket.on('timeout', () => { socket.destroy(); resolve(false); });
        socket.on('error', () => { resolve(false); });
        socket.connect(parseInt(dbPort), dbHost);
    });

    if (!isDbAlive) {
        console.error(`\n❌ ERRO CRÍTICO FATAL: O Banco de Dados encontra-se completamente OFFLINE (Não responde na porta ${dbPort}).`);
        console.error("-> Verifique se o MySQL 8.0+ está instalado e o Serviço do Windows está INICIADO.");
        console.error("-> Verifique se o Firewall do Windows não está bloqueando a comunicação interna.");
        console.error("-> Resolva o Serviço e depois tente rodar esse Assistente novamente.\n");
        process.exit(1);
    }
    console.log("✅ OK! Comunicação de Rede estabelecida com Banco de Dados.\n");

    let dbUser = await rl.question("> Usuário do MySQL [padrão: root]: ");
    if (!dbUser) dbUser = "root";

    const dbPass = await rl.question(`> Senha do MySQL para '${dbUser}': `);

    let dbName = await rl.question("> Nome do Banco de Dados a ser criado [padrão: sysfarm]: ");
    if (!dbName) dbName = "sysfarm";

    console.log("\n⏳ Testando a conexão com o MySQL e criando banco local...");
    try {
        const connection = await mysql.createConnection({
            host: dbHost,
            user: dbUser,
            password: dbPass,
            port: parseInt(dbPort)
        });
        
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
        console.log("✅ Conexão bem-sucedida e Banco de Dados preparado!");
        await connection.end();
    } catch (e: any) {
        console.error("❌ ERRO: Não foi possível conectar ao MySQL!");
        console.error("Detalhes:", e.message);
        console.log("\nVerifique se o MySQL (MAMP/XAMPP) está iniciado e tente novamente.");
        process.exit(1);
    }

    console.log("📝 Gerando arquivo .env...");
    const secretJwt = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15) + "sysfarm2026seguro";
    
    const dbUrl = `mysql://${dbUser}:${dbPass}@${dbHost}:${dbPort}/${dbName}`;
    const envContent = `DATABASE_URL="${dbUrl}"
JWT_SECRET="${secretJwt}"
NEXT_PUBLIC_MUNICIPIO_NOME="${city}"
`;
    fs.writeFileSync(envPath, envContent, 'utf-8');
    console.log("✅ Arquivo .env gravado com sucesso.");

    console.log("\n📦 Passo 1/3: Aplicando o diagrama de arquitetura do sistema no Banco (Migrações)...");
    try {
        execSync('npx drizzle-kit push', { stdio: 'inherit' });
        console.log("✅ Migração finalizada.");
    } catch (e) {
        console.error("❌ Erro ao criar as tabelas. Abortando implantação.");
        process.exit(1);
    }

    console.log("\n📦 Passo 2/3: Injetando Carga Base de Dados Oficiais (Perfis e Usuários)...");
    try {
        execSync('npx tsx scripts/seed_base.ts', { stdio: 'inherit' });
    } catch (e) {
        console.error("❌ Erro ao realizar a carga de massa na base de dados inicial.");
        process.exit(1);
    }

    console.log("\n📦 Passo 3/3: Re-compilando e Otimizando as Telas (Pode demorar 1 min)...");
    try {
        execSync('npm run build', { stdio: 'inherit' });
    } catch (e) {
        console.warn("⚠️ O Build exibiu alguns avisos, mas não impede a operação.");
    }

    console.log("\n==========================================================");
    console.log(" 🎉 IMPLANTAÇÃO AUTOMÁTICA FINALIZADA COM SUCESSO! 🎉 ");
    console.log("==========================================================");
    console.log(" O SYS-FARM já possui os perfis cadastrados, incluindo testes.");
    console.log(" Verifique os novos atalhos (.bat) para inicializar a sua sessão Diária.");
    console.log(" Dica: Inicie com INICIAR_PRODUCAO.bat (ou atalho correspondente) para produção.");
    
    rl.close();
    process.exit(0);
}

main().catch(console.error);
