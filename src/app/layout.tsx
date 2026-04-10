import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SYS-FARM-APP Nova Versão',
  description: 'Sistema Moderno de Gestão de Farmácia e Almoxarifado',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
