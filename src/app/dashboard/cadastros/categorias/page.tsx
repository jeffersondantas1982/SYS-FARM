import { getCategorias } from '@/actions/categoria';
import { CategoriaGrid } from '@/components/CategoriaGrid';

export const dynamic = 'force-dynamic';

export default async function CategoriasPage() {
  const categorias = await getCategorias();

  return (
    <div>
      <h1 className="page-title">Categorias de Insumos</h1>
      <p className="page-subtitle">Organize os materiais em grupos (ex: Antibióticos, Injetáveis, Materiais de Curativo).</p>
      
      <CategoriaGrid categorias={categorias} />
    </div>
  );
}
