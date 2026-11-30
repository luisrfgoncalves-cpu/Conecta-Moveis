'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/brand/BrandLogo';
import {
  Sparkles,
  Compass,
  FileText,
  Menu,
  X,
  Search,
  Briefcase,
  Wrench,
} from 'lucide-react';
import { UserNavDropdown } from './UserNavDropdown';
import { SmoothMobileDrawer } from '@/components/ui/MotionPrimitives';
import { MobileBottomNav } from './MobileBottomNav';

interface HeaderClientProps {
  currentUser: {
    id: string;
    email?: string | null;
    fullName?: string | null;
    avatarUrl?: string | null;
    isAdminOrMod?: boolean;
  } | null;
}

export function HeaderClient({ currentUser }: HeaderClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-[#090d16]/90 backdrop-blur-2xl border-b border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* LOGO (já direciona para o Início /) */}
          <BrandLogo href="/" size="md" />

          {/* Navegação Desktop Principal (4 itens diretos e sem redundância) */}
          <nav aria-label="Menu principal" className="hidden lg:flex items-center gap-1 bg-white/[0.04] p-1.5 rounded-2xl border border-white/10 backdrop-blur-md">
            <Link
              href="/encontrar-profissionais"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold text-slate-200 hover:text-white hover:bg-white/10 transition"
            >
              <Search className="w-4 h-4 text-emerald-400" />
              Profissionais
            </Link>
            <Link
              href="/categorias"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold text-slate-200 hover:text-white hover:bg-white/10 transition"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              Categorias
            </Link>
            <Link
              href="/para-profissionais"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold text-slate-200 hover:text-amber-300 hover:bg-white/10 transition"
            >
              <Briefcase className="w-4 h-4 text-orange-400" />
              Para Profissionais
            </Link>
            <Link
              href="/como-funciona"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold text-slate-200 hover:text-white hover:bg-white/10 transition"
            >
              <Compass className="w-4 h-4 text-sky-400" />
              Como Funciona
            </Link>
          </nav>

          {/* Ações e Identificação */}
          <div className="flex items-center gap-2 shrink-0">
            <UserNavDropdown user={currentUser} />

            {/* Menu Mobile Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/15 text-slate-200 hover:text-white hover:bg-white/10 shrink-0 min-w-[42px] min-h-[42px] flex items-center justify-center transition active:scale-95"
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Menu Mobile Gaveta Animada */}
        <SmoothMobileDrawer isOpen={mobileMenuOpen}>
          <div className="px-5 py-5 space-y-1">
            <Link
              href="/encontrar-profissionais"
              className="flex items-center gap-3.5 py-3.5 text-slate-100 hover:text-amber-300 font-bold border-b border-white/10 text-base transition"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Search className="w-5 h-5 text-emerald-400 shrink-0" />
              Buscar Profissionais
            </Link>
            <Link
              href="/categorias"
              className="flex items-center gap-3.5 py-3.5 text-slate-100 hover:text-amber-300 font-bold border-b border-white/10 text-base transition"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              Categorias
            </Link>
            <Link
              href="/para-profissionais"
              className="flex items-center gap-3.5 py-3.5 text-slate-100 hover:text-amber-300 font-bold border-b border-white/10 text-base transition"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Briefcase className="w-5 h-5 text-orange-400 shrink-0" />
              Para Profissionais
            </Link>
            <Link
              href="/como-funciona"
              className="flex items-center gap-3.5 py-3.5 text-slate-100 hover:text-amber-300 font-bold border-b border-white/10 text-base transition"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Compass className="w-5 h-5 text-sky-400 shrink-0" />
              Como Funciona
            </Link>
            <Link
              href="/termos"
              className="flex items-center gap-3.5 py-3.5 text-slate-200 hover:text-white font-bold border-b border-white/10 text-base transition"
              onClick={() => setMobileMenuOpen(false)}
            >
              <FileText className="w-5 h-5 text-slate-400 shrink-0" />
              Termos de Uso
            </Link>

            {/* Escolha clara no Menu Mobile para quem não está logado */}
            {!currentUser && (
              <div className="pt-4 grid grid-cols-1 gap-2.5">
                <Link
                  href="/criar-conta?tipo=profissional"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white text-base font-extrabold flex items-center justify-center gap-2 shadow-lg min-h-[48px]"
                >
                  <Wrench className="w-5 h-5 shrink-0" />
                  <span>Sou Profissional (Cadastrar)</span>
                </Link>
                <Link
                  href="/criar-conta?tipo=cliente"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3.5 px-4 rounded-2xl bg-white/10 border border-white/20 text-white text-base font-bold flex items-center justify-center gap-2 min-h-[48px]"
                >
                  <Search className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Buscar Serviços (Criar Conta)</span>
                </Link>
              </div>
            )}
          </div>
        </SmoothMobileDrawer>
      </header>

      {/* Barra Inferior estilo App para Celular e Tablet */}
      <MobileBottomNav isLoggedIn={Boolean(currentUser)} />
    </>
  );
}
