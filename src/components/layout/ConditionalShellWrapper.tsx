'use client';

import { usePathname } from 'next/navigation';

export function ConditionalShellWrapper({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboardOrAdmin = 
    pathname?.startsWith('/painel') || 
    pathname?.startsWith('/admin') || 
    pathname?.startsWith('/entrar') || 
    pathname?.startsWith('/criar-conta') || 
    pathname?.startsWith('/apresentacao');

  return (
    <>
      {!isDashboardOrAdmin && header}
      {/* pb-20 no mobile garante que a MobileBottomNav fixa não cubra o conteúdo */}
      <main className={`flex-1 w-full relative z-10 flex flex-col${!isDashboardOrAdmin ? ' pb-20 lg:pb-0' : ''}`}>{children}</main>
      {!isDashboardOrAdmin && footer}
    </>
  );
}

