import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from '../db/schema';

// Cria a conexão (pool) usando a DATABASE_URL do .env
const poolConnection = mysql.createPool(process.env.DATABASE_URL as string);

// Instancia o db com o schema mapeado
export const db = drizzle(poolConnection, { schema, mode: 'default' });

export default db;
