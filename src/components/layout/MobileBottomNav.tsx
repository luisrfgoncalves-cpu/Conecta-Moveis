'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Wrench, User } from 'lucide-react';

interface MobileBottomNavProps {
  isLoggedIn: boolean;
}

export function MobileBottomNav({ isLoggedIn }: MobileBottomNavProps) {
  const pathname = usePathname();

  // Não exibir barra inferior em rotas do painel admin
  if (pathname?.startsWith('/admin')) return null;

  const items = [
    {
      href: '/',
      label: 'Início',
      icon: Home,
      active: pathname === '/',
    },
    {
      href: '/encontrar-profissionais',
      label: 'Buscar',
      icon: Search,
      active: pathname?.startsWith('/encontrar-profissionais'),
    },
    {
      href: isLoggedIn ? '/painel/perfil' : '/criar-conta?tipo=profissional',
      label: 'Anunciar',
      icon: Wrench,
      active: pathname?.startsWith('/para-profissionais') || pathname?.startsWith('/painel/perfil'),
    },
    {
      href: isLoggedIn ? '/painel' : '/entrar',
      label: isLoggedIn ? 'Painel' : 'Entrar',
      icon: User,
      active: pathname === '/entrar' || pathname === '/criar-conta' || pathname === '/painel',
    },
  ];

  return (
    <nav
      aria-label="Navegação rápida mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[#090d16]/95 backdrop-blur-2xl border-t border-white/15 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(0,0,0,0.6)]"
    >
      <div className="grid grid-cols-4 h-16">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                item.active
                  ? 'text-amber-400 font-bold'
                  : 'text-slate-400 hover:text-slate-100 font-medium'
              }`}
            >
              <Icon className={`w-5 h-5 ${item.active ? 'text-amber-400' : ''}`} />
              <span className="text-xs leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
