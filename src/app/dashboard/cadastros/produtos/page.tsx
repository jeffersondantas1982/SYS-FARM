import { getProdutos } from '@/actions/produto';
import { getCategorias } from '@/actions/categoria';
import { ProdutoGrid } from '@/components/ProdutoGrid';

export const dynamic = 'force-dynamic';

export default async function ProdutosPage() {
  const produtos = await getProdutos();
  const categorias = await getCategorias();

  return (
    <div>
      <h1 className="page-title">Catálogo de Produtos</h1>
      <p className="page-subtitle">Gerencie o portfólio de medicamentos e materiais hospitalares da rede municipal.</p>
      
      <ProdutoGrid produtos={produtos} categorias={categorias} />
    </div>
  );
}
