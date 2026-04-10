import db from "@/lib/db";
import { armazem, estoquelocal } from "@/db/schema";
import { asc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { InventarioForm } from "@/components/InventarioForm";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function InventarioPage() {
  const user = await getCurrentUser();

  // Proteção de Rota Server-Side: Apenas ADMIN
  if (!user || user.role !== 'ADMIN') {
    redirect('/dashboard');
  }

  const armazens = await db.query.armazem.findMany({
    orderBy: [asc(armazem.descricao)]
  });

  const estoqueDisponivel = await db.query.estoquelocal.findMany({
    with: {
      produto: {
        with: {
          grupoProduto: true
        }
      },
      lote: true
    }
  });

  return (
    <div className="animate-in fade-in duration-500">
      <h1 className="page-title">Super Usuário: Inventário e Ajustes</h1>
      <p className="page-subtitle">Correção manual de discrepâncias físicas de estoque. Cada alteração é auditada.</p>

      <InventarioForm 
        armazens={armazens} 
        estoqueDisponivel={estoqueDisponivel} 
      />
    </div>
  );
}
