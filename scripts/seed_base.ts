import 'dotenv/config';
import { db } from '../src/lib/db';
import { usuario, armazem } from '../src/db/schema';
import bcrypt from 'bcryptjs';

async function seed() {
    console.log('--- Iniciando Seed Automático ---');
    
    try {
        // Criar CAF (Almoxarifado Primário)
        console.log('1. Criando local Almoxarifado Central (CAF)...');
        await db.insert(armazem).ignore().values({
            descricao: 'Almoxarifado Central (CAF)',
            tipo: 'CAF'
        });

        // O 'armazem' criado será ID 1 se a base for virgem.
        const cafId = 1;

        // Hashing password standard
        const password = await bcrypt.hash('123456', 10);
        
        console.log('2. Injetando Contas de Acesso Oficiais (Senha base: 123456)...');
        await db.insert(usuario).ignore().values([
            { nome: 'Administrador TI', cpf: '00000000000', senha: password, role: 'ADMIN', armazemId: cafId },
            { nome: 'Farmacêutico Chefe', cpf: '11111111111', senha: password, role: 'FARMACEUTICO', armazemId: cafId },
            { nome: 'Enfermeira Padrão', cpf: '22222222222', senha: password, role: 'ENFERMEIRO', armazemId: cafId },
            { nome: 'Médico Plantonista', cpf: '33333333333', senha: password, role: 'MEDICO', armazemId: cafId },
            { nome: 'Recepcionista Triagem', cpf: '44444444444', senha: password, role: 'RECEPCAO', armazemId: cafId },
            { nome: 'Motorista Logística', cpf: '55555555555', senha: password, role: 'MOTORISTA', armazemId: cafId }
        ]);

        console.log('--- Seed Concluído Corretamente ---');
    } catch (e: any) {
        console.error('Erro Crítico no módulo de carga nativo:', e.message);
        process.exit(1);
    }
    process.exit(0);
}

seed();
