'use server';

import db from '@/lib/db';
import { configuracao } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function getConfiguracao() {
  try {
    let [config] = await db.select().from(configuracao).where(eq(configuracao.id, 1));
    
    if (!config) {
      await db.insert(configuracao).values({
        id: 1,
        municipioNome: "ANAJATUBA",
        municipioEstado: "MA",
        nomeSistema: "SYS-FARM-APP"
      });
      [config] = await db.select().from(configuracao).where(eq(configuracao.id, 1));
    }
    
    return config;
  } catch (error) {
    console.error("Erro ao buscar configurações:", error);
    return null;
  }
}

export async function salvarConfiguracao(formData: FormData) {
  try {
    const municipioNome = formData.get('municipioNome') as string;
    const municipioEstado = formData.get('municipioEstado') as string;
    const nomeSistema = formData.get('nomeSistema') as string;

    const [existing] = await db.select().from(configuracao).where(eq(configuracao.id, 1));

    if (existing) {
      await db.update(configuracao).set({
        municipioNome: municipioNome.toUpperCase(),
        municipioEstado: municipioEstado.toUpperCase(),
        nomeSistema
      }).where(eq(configuracao.id, 1));
    } else {
      await db.insert(configuracao).values({
        id: 1,
        municipioNome: municipioNome.toUpperCase(),
        municipioEstado: municipioEstado.toUpperCase(),
        nomeSistema
      });
    }

    revalidatePath('/dashboard/(.*)', 'layout');
    return { success: true };
  } catch (error) {
    console.error("Erro ao salvar configurações:", error);
    return { error: "Falha ao atualizar as configurações do sistema." };
  }
}
