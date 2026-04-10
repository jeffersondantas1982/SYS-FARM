import { getArmazens } from '@/actions/armazem';
import { ArmazemGrid } from '@/components/ArmazemGrid';

export const dynamic = 'force-dynamic';

export default async function LocaisPage() {
  const armazens = await getArmazens();

  return (
    <div>
      <h1 className="page-title">Locais de Armazenagem</h1>
      <p className="page-subtitle">Gerencie as Unidades de Saúde (UBS), Hospitais e a Central de Abastecimento (CAF).</p>
      
      <ArmazemGrid armazens={armazens} />
    </div>
  );
}
