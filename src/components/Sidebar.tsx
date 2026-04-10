import { getConfiguracao } from '@/actions/configuracao';
import { SidebarClient } from './SidebarClient';
import { getCurrentUser } from '@/lib/auth';

export async function Sidebar() {
  const config = await getConfiguracao();
  const user = await getCurrentUser();
  
  return (
    <SidebarClient 
      nomeSistema={config?.nomeSistema || "SYS-FARM"} 
      userRole={user?.role || 'FARMACEUTICO'}
    />
  );
}
