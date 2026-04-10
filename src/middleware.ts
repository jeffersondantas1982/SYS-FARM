import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/jwt';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('sysfarm_token')?.value;

  // Verificação de rota pública (Login)
  if (request.nextUrl.pathname.startsWith('/login')) {
    if (token) {
      const payload = await verifyToken(token);
      if (payload) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
    return NextResponse.next();
  }

  // Proteção da Aplicação Interna (/dashboard)
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const payload = await verifyToken(token);
    if (!payload) {
      // Cookie expurgado, expirado ou forjado
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('sysfarm_token');
      return response;
    }

    // Role-Based Access Control (RBAC)
    const isAdmin = payload.role === 'ADMIN';
    const CLINICAL_ROLES = ['ADMIN', 'RECEPCAO', 'MEDICO', 'ENFERMEIRO', 'FARMACEUTICO'];
    const isClinical = CLINICAL_ROLES.includes(payload.role as string);

    // Rotas exclusivas de ADMIN
    const restrictedPaths = [
      '/dashboard/cadastros',
      '/dashboard/relatorios',
      '/dashboard/suprimento',
      '/dashboard/triagem',
      '/dashboard/distribuicao',
      '/dashboard/inventario',
      '/dashboard/gerir-contas',
      '/dashboard/configuracoes'
    ];

    if (!isAdmin) {
      const isTryingToAccessRestricted = restrictedPaths.some(p => request.nextUrl.pathname.startsWith(p));
      if (isTryingToAccessRestricted) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }

    // Prontuário — acessível apenas para roles clínicos
    if (request.nextUrl.pathname.startsWith('/dashboard/prontuario') && !isClinical) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Role Inject (opcional: header for server components if needed)
    // request.headers.set('x-user-role', payload.role as string);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
};
