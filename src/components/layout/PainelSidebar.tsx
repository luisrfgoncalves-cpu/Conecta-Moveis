'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/brand/BrandLogo';
import {
  LayoutDashboard,
  User,
  Camera,
  MessageSquare,
  Star,
  CreditCard,
  Settings,
  ShieldCheck,
  Building2,
  LogOut,
  ShieldAlert,
  Globe,
  Eye,
  PlusCircle,
  Search,
  Heart,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';

interface PainelSidebarProps {
  user: {
    email?: string | null;
  };
  profile: {
    full_name?: string | null;
    avatar_url?: string | null;
  } | null;
  isAdminOrMod: boolean;
  hasProfessionalProfile: boolean;
  profSlug?: string | null;
  onSignOut: () => Promise<void>;
}

export function PainelSidebar({
  user,
  profile,
  isAdminOrMod,
  hasProfessionalProfile,
  profSlug,
  onSignOut,
}: PainelSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const navItems = hasProfessionalProfile
    ? [
        { href: '/painel', label: 'Painel Geral', icon: LayoutDashboard, badge: null },
        { href: '/painel/perfil', label: 'Meu Anúncio (Cadastro)', icon: User, badge: 'Principal' },
        { href: '/painel/fotos', label: 'Fotos de Trabalhos', icon: Camera, badge: null },
        { href: '/painel/solicitacoes', label: 'Contatos Recebidos', icon: MessageSquare, badge: null },
        { href: '/painel/avaliacoes', label: 'Avaliações', icon: Star, badge: null },
        { href: '/painel/assinatura', label: 'Meu Plano', icon: CreditCard, badge: null },
        { href: '/painel/configuracoes', label: 'Minha Conta', icon: Settings, badge: null },
        { href: '/painel/seguranca', label: 'Segurança & Senha', icon: ShieldCheck, badge: null },
      ]
    : [
        { href: '/painel', label: 'Início', icon: LayoutDashboard, badge: null },
        { href: '/encontrar-profissionais', label: 'Buscar Profissionais', icon: Search, badge: null },
        { href: '/painel/favoritos', label: 'Meus Favoritos', icon: Heart, badge: null },
        { href: '/painel/solicitacoes', label: 'Pedidos Enviados', icon: MessageSquare, badge: null },
        { href: '/painel/configuracoes', label: 'Minha Conta', icon: Settings, badge: null },
        { href: '/painel/seguranca', label: 'Segurança & Senha', icon: ShieldCheck, badge: null },
      ];

  const initial = profile?.full_name?.charAt(0)?.toUpperCase() ?? user.email?.charAt(0)?.toUpperCase() ?? 'U';

  return (
    <>
      {/* Barra de Topo no Mobile com botão de abrir menu */}
      <div className="lg:hidden w-full bg-[#090d16]/95 backdrop-blur-xl border-b border-white/10 p-4 flex items-center justify-between sticky top-0 z-40">
        <BrandLogo href="/" size="sm" />
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-white font-bold text-sm min-h-[44px]"
        >
          {mobileOpen ? <X className="w-5 h-5 text-amber-400" /> : <Menu className="w-5 h-5 text-amber-400" />}
          <span>{mobileOpen ? 'Fechar Menu' : 'Menu do Painel'}</span>
        </button>
      </div>

      {/* Sidebar Principal (Visível no desktop e gaveta no mobile) */}
      <aside
        className={`w-full lg:w-72 bg-[#0a0e17]/98 lg:bg-[#0a0e17]/80 backdrop-blur-2xl border-r border-white/10 flex-shrink-0 flex flex-col justify-between transition-all duration-300 z-50 ${
          mobileOpen ? 'block fixed inset-0 top-16 overflow-y-auto pb-24' : 'hidden lg:flex'
        }`}
      >
        <div>
          {/* Logo no Desktop */}
          <div className="p-6 border-b border-white/10 hidden lg:block">
            <BrandLogo href="/" size="sm" />
          </div>

          {/* Cartão de Identificação do Usuário */}
          <div className="p-5 border-b border-white/10 bg-white/[0.02]">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white font-black text-lg shrink-0 shadow-lg border border-amber-400/30">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="text-base font-extrabold text-white truncate">
                  {profile?.full_name || 'Profissional'}
                </p>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-bold text-emerald-400">
                    {hasProfessionalProfile ? 'Perfil Publicado' : 'Conta Pessoal'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Botão de Destaque caso não tenha perfil profissional ainda */}
          {!hasProfessionalProfile && (
            <div className="p-4 border-b border-white/10">
              <Link
                href="/painel/perfil"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl text-sm font-black text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 transition shadow-lg border border-amber-400/40 min-h-[48px]"
              >
                <PlusCircle className="w-5 h-5 shrink-0" />
                <span>Divulgar Meu Trabalho Grátis</span>
              </Link>
            </div>
          )}

          {/* Lista de Navegação Principal */}
          <nav aria-label="Menu do painel" className="p-4 space-y-1.5">
            {isAdminOrMod && (
              <div className="mb-3 pb-3 border-b border-white/10">
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 transition min-h-[48px]"
                >
                  <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
                  <span>Painel Administrativo</span>
                </Link>
              </div>
            )}

            {navItems.map(({ href, label, icon: Icon, badge }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-4 py-3.5 rounded-2xl text-base font-bold transition-all min-h-[48px] ${
                    isActive
                      ? 'bg-amber-500/20 text-white border border-amber-500/40 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/8'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                    <span>{label}</span>
                  </div>

                  {badge && (
                    <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-extrabold border border-amber-500/30">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Rodapé da Sidebar */}
        <div className="p-4 border-t border-white/10 space-y-2 bg-black/20">
          {profSlug && (
            <Link
              href={`/profissionais/${profSlug}`}
              target="_blank"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 transition"
            >
              <Eye className="w-4 h-4 shrink-0 text-amber-400" />
              <span>Ver como o cliente me vê</span>
            </Link>
          )}

          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-sky-300 hover:text-sky-200 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/25 transition"
          >
            <Globe className="w-4 h-4 shrink-0 text-sky-400" />
            <span>Ir para o Site Público</span>
          </Link>

          <button
            type="button"
            onClick={async () => {
              setMobileOpen(false);
              await onSignOut();
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sair da Conta</span>
          </button>
        </div>
      </aside>
    </>
  );
}
