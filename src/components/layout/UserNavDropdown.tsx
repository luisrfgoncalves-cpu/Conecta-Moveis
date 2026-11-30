'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { User, ShieldAlert, LogOut, LayoutDashboard, ChevronDown, Images, CreditCard, Wrench, Search, UserPlus } from 'lucide-react';
import { signOut } from '@/lib/auth/actions';
import { sounds } from '@/lib/sound';

interface UserNavDropdownProps {
  user: {
    id: string;
    email?: string | null;
    fullName?: string | null;
    avatarUrl?: string | null;
    isAdminOrMod?: boolean;
  } | null;
}

export function UserNavDropdown({ user }: UserNavDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const registerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
      if (registerRef.current && !registerRef.current.contains(event.target as Node)) {
        setRegisterOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) {
    return (
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <Link
          href="/entrar"
          onClick={() => sounds.playClick()}
          className="px-3 sm:px-4 py-2 rounded-xl text-sm font-bold text-slate-100 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 shrink-0 min-h-[42px] flex items-center"
        >
          Entrar
        </Link>

        {/* Botão Cadastrar com dropdown Profissional / Cliente */}
        <div className="relative shrink-0" ref={registerRef}>
          <button
            type="button"
            onClick={() => { sounds.playClick(); setRegisterOpen(!registerOpen); }}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 transition-all shadow-md shadow-amber-950/30 border border-amber-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 shrink-0 min-h-[42px]"
            aria-expanded={registerOpen}
            aria-haspopup="true"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Cadastrar</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${registerOpen ? 'rotate-180' : ''}`} />
          </button>

          {registerOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-[#101622]/98 backdrop-blur-2xl rounded-2xl border border-white/20 p-2.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
              <p className="px-3 py-1.5 text-xs font-black uppercase tracking-wider text-slate-400 mb-1">
                Quero me cadastrar como…
              </p>
              <Link
                href="/criar-conta?tipo=profissional"
                onClick={() => { sounds.playClick(); setRegisterOpen(false); }}
                className="flex items-center gap-3 px-3 py-3 rounded-xl text-white bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 transition-colors mb-1.5"
              >
                <Wrench className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <div className="text-sm font-extrabold">Sou Profissional</div>
                  <div className="text-xs text-slate-300">Montador, marceneiro, lojista…</div>
                </div>
              </Link>
              <Link
                href="/criar-conta?tipo=cliente"
                onClick={() => { sounds.playClick(); setRegisterOpen(false); }}
                className="flex items-center gap-3 px-3 py-3 rounded-xl text-white bg-white/5 hover:bg-white/10 border border-white/15 transition-colors"
              >
                <Search className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-sm font-extrabold">Quero Contratar</div>
                  <div className="text-xs text-slate-300">Encontrar profissionais e orçar</div>
                </div>
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  const initial = (user.fullName || user.email || 'U').charAt(0).toUpperCase();

  async function handleSignOut() {
    sounds.playClick();
    await signOut();
    window.location.href = '/';
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => {
          sounds.playClick();
          setIsOpen(!isOpen);
        }}
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-white/5 border border-white/15 hover:border-amber-500/50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 min-h-[44px]"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 font-black text-sm shrink-0 shadow-inner">
          {initial}
        </div>
        <div className="hidden sm:block text-left max-w-[140px] truncate">
          <p className="text-sm font-bold text-white truncate">
            {user.fullName || 'Minha Conta'}
          </p>
          <p className="text-xs text-slate-400 truncate">
            {user.isAdminOrMod ? 'Administrador' : 'Minha Conta'}
          </p>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-[#101622]/98 backdrop-blur-2xl rounded-2xl border border-white/20 p-2.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-2.5 border-b border-white/10 mb-1.5">
            <p className="text-sm font-bold text-white truncate">{user.fullName || 'Usuário'}</p>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>

          <div className="space-y-1 text-sm font-semibold text-slate-200">
            {user.isAdminOrMod && (
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 transition-colors font-bold mb-1"
              >
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                Painel Administrativo
              </Link>
            )}

            <Link
              href="/painel"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:text-white hover:bg-white/10 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 text-sky-400 shrink-0" />
              Meu Painel
            </Link>

            <Link
              href="/painel/perfil"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:text-white hover:bg-white/10 transition-colors"
            >
              <User className="w-4 h-4 text-emerald-400 shrink-0" />
              Meu Perfil
            </Link>

            <Link
              href="/painel/fotos"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:text-white hover:bg-white/10 transition-colors"
            >
              <Images className="w-4 h-4 text-amber-400 shrink-0" />
              Fotos de Apresentação
            </Link>

            <Link
              href="/painel/assinatura"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:text-white hover:bg-white/10 transition-colors"
            >
              <CreditCard className="w-4 h-4 text-purple-400 shrink-0" />
              Planos e Assinatura
            </Link>
          </div>

          <div className="pt-2 mt-1.5 border-t border-white/10">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              Sair da conta
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
