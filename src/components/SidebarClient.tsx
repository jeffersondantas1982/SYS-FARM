'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  BarChart3, 
  ClipboardList,
  History,
  LayoutDashboard,
  LogOut,
  PackageSearch,
  Pill,
  Settings,
  Users,
  Truck,
  Box,
  Stethoscope,
  Activity,
  FileDigit,
  PackagePlus,
  SendToBack
} from 'lucide-react';
import { logoutAction } from '@/actions/auth';

export function SidebarClient({ nomeSistema, userRole }: { nomeSistema: string, userRole: string }) {
  const pathname = usePathname();

  // Definição de grupos do Menu
  const menuGroups = [
    {
      title: "Geral",
      roles: ['ADMIN', 'FARMACEUTICO', 'ENFERMEIRO', 'MEDICO', 'RECEPCAO', 'MOTORISTA'],
      items: [
        { label: 'Início', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
        ...(userRole === 'MOTORISTA' || userRole === 'ADMIN' ? [{ label: 'Minha Carga', path: '/dashboard/minha-carga', icon: <Truck size={18} /> }] : []),
      ]
    },
    {
      title: "Operacional",
      roles: ['ADMIN', 'FARMACEUTICO'],
      items: [
        { label: 'Suprimentos (CAF)', path: '/dashboard/suprimento', icon: <PackagePlus size={18} /> },
        { label: 'Nova Distribuição', path: '/dashboard/distribuicao', icon: <SendToBack size={18} /> },
        { label: 'Dispensação', path: '/dashboard/dispensacao', icon: <Pill size={18} /> },
        { label: 'Inventário', path: '/dashboard/inventario', icon: <Box size={18} /> },
        { label: 'Histórico', path: '/dashboard/movimentacoes', icon: <History size={18} /> },
      ]
    },
    {
      title: "Clínico (Assistência)",
      roles: ['ADMIN', 'FARMACEUTICO', 'ENFERMEIRO', 'MEDICO', 'RECEPCAO'],
      items: [
        { label: 'Prontuário', path: '/dashboard/prontuario', icon: <ClipboardList size={18} /> },
        { label: 'Triagem / Entrada', path: '/dashboard/triagem', icon: <Activity size={18} /> },
        { label: 'Fazer Solicitação', path: '/dashboard/solicitacao', icon: <FileDigit size={18} /> },
      ]
    },
    {
      title: "Inteligência & Gestão",
      roles: ['ADMIN', 'FARMACEUTICO'],
      items: [
        { label: 'Relatórios / CMM', path: '/dashboard/relatorios', icon: <BarChart3 size={18} /> },
        { label: 'Rastreabilidade', path: '/dashboard/rastreabilidade', icon: <PackageSearch size={18} /> },
        ...(userRole === 'ADMIN' ? [
          { label: 'Cadastros Base', path: '/dashboard/cadastros', icon: <Box size={18} /> },
          { label: 'Gerir Contas', path: '/dashboard/gerir-contas', icon: <Users size={18} /> },
          { label: 'Configurações', path: '/dashboard/configuracoes', icon: <Settings size={18} /> }
        ] : []),
      ]
    }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header" style={{ cursor: 'default' }}>
        <div style={{ padding: '8px', background: 'hsl(var(--primary))', borderRadius: '12px', color: 'white', display: 'flex' }}>
          <Pill size={24} /> 
        </div>
        <span style={{ fontSize: '1.25rem' }}>{nomeSistema}</span>
      </div>
      
      <nav className="sidebar-nav" style={{ flex: 1, overflowY: 'auto', paddingRight: '0.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {menuGroups.map((group) => {
          if (!group.roles.includes(userRole)) return null;
          
          return (
            <div key={group.title} className="sidebar-group">
              <h4 style={{ 
                fontSize: '0.75rem', 
                fontWeight: 700, 
                color: 'var(--text-muted)', 
                textTransform: 'uppercase', 
                letterSpacing: '0.05em', 
                marginBottom: '0.5rem',
                paddingLeft: '0.5rem'
              }}>
                {group.title}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {group.items.map((item) => {
                  const isActive = pathname === item.path || (pathname.startsWith(item.path) && item.path !== '/dashboard');
                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      className={`sidebar-link ${isActive ? 'active' : ''}`}
                    >
                      <span className="icon-container" style={{ display: 'flex', opacity: isActive ? 1 : 0.7 }}>
                        {item.icon}
                      </span>
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid hsl(var(--border))' }}>
        <button 
          onClick={() => logoutAction()} 
          className="sidebar-link" 
          style={{ 
            color: 'var(--danger-color)', 
            width: '100%', 
            background: 'hsla(var(--destructive), 0.05)', 
            border: 'none', 
            textAlign: 'left', 
            cursor: 'pointer', 
            fontFamily: 'inherit', 
            display: 'flex', 
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 600
          }}
        >
          <LogOut size={18} strokeWidth={2.5} />
          Encerrar Sessão
        </button>
      </div>
    </aside>
  );
}
