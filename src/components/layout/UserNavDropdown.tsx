'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  User, ShieldAlert, LogOut, LayoutDashboard, ChevronDown,
  Images, CreditCard, Wrench, Search, UserPlus, X,
} from 'lucide-react';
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

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setRegisterOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fechar ao pressionar Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { setIsOpen(false); setRegisterOpen(false); }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  /* ───────────── usuário NÃO logado ───────────── */
  if (!user) {
    return (
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" ref={dropdownRef}>
        <Link
          href="/entrar"
          onClick={() => sounds.playClick()}
          className="px-3 sm:px-4 py-2 rounded-xl text-sm font-bold text-slate-100 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 transition-colors min-h-[42px] flex items-center"
        >
          Entrar
        </Link>

        {/* Botão Cadastrar */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => { sounds.playClick(); setRegisterOpen(v => !v); }}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 transition-all shadow-md border border-amber-400/40 min-h-[42px]"
            aria-expanded={registerOpen}
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Cadastrar</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${registerOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* ── Overlay escuro clicável (fecha o menu ao tocar fora no mobile) ── */}
          {registerOpen && (
            <div
              className="fixed inset-0 z-[290]"
              aria-hidden="true"
              onClick={() => setRegisterOpen(false)}
            />
          )}

          {/* ── Dropdown com fundo 100% sólido ── */}
          {registerOpen && (
            <div
              className="absolute right-0 top-full mt-2 w-72 z-[300] rounded-2xl border border-white/20 overflow-hidden shadow-[0_12px_48px_rgba(0,0,0,0.9)]"
              style={{ background: '#0d1117' }}
            >
              {/* Cabeçalho do menu */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Quero me cadastrar como…
                </span>
                <button
                  type="button"
                  onClick={() => setRegisterOpen(false)}
                  className="text-slate-500 hover:text-white transition"
                  aria-label="Fechar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-2.5 space-y-1.5">
                <Link
                  href="/criar-conta?tipo=profissional"
                  onClick={() => { sounds.playClick(); setRegisterOpen(false); }}
                  className="flex items-center gap-3 px-3.5 py-3.5 rounded-xl border border-amber-500/40 transition-colors hover:border-amber-400"
                  style={{ background: 'rgba(245,158,11,0.12)' }}
                >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(245,158,11,0.2)' }}>
                    <Wrench className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-white">Sou Profissional</div>
                    <div className="text-xs text-slate-300 mt-0.5">Montador, marceneiro, lojista…</div>
                  </div>
                </Link>

                <Link
                  href="/criar-conta?tipo=cliente"
                  onClick={() => { sounds.playClick(); setRegisterOpen(false); }}
                  className="flex items-center gap-3 px-3.5 py-3.5 rounded-xl border border-white/15 transition-colors hover:border-emerald-500/40"
                  style={{ background: 'rgba(255,255,255,0.05)' }}
                >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(52,211,153,0.15)' }}>
                    <Search className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-white">Buscar Profissionais</div>
                    <div className="text-xs text-slate-300 mt-0.5">Encontrar profissionais e contatar</div>
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ───────────── usuário LOGADO ───────────── */
  const initial = (user.fullName || user.email || 'U').charAt(0).toUpperCase();

  async function handleSignOut() {
    sounds.playClick();
    await signOut();
    window.location.href = '/';
  }

  return (
    <div className="relative shrink-0" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => { sounds.playClick(); setIsOpen(v => !v); }}
        className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-white/5 border border-white/15 hover:border-amber-500/50 transition-all min-h-[44px]"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 font-black text-sm shrink-0">
          {initial}
        </div>
        <div className="hidden sm:block text-left max-w-[130px]">
          <p className="text-sm font-bold text-white truncate">{user.fullName || 'Minha Conta'}</p>
          <p className="text-xs text-slate-400">{user.isAdminOrMod ? 'Administrador' : 'Conta'}</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-[290]" aria-hidden="true" onClick={() => setIsOpen(false)} />
          <div
            className="absolute right-0 top-full mt-2 w-64 z-[300] rounded-2xl border border-white/20 overflow-hidden shadow-[0_12px_48px_rgba(0,0,0,0.9)]"
            style={{ background: '#0d1117' }}
          >
            <div className="px-4 py-3 border-b border-white/10">
              <p className="text-sm font-bold text-white truncate">{user.fullName || 'Usuário'}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            </div>

            <div className="p-2 space-y-0.5">
              {user.isAdminOrMod && (
                <Link
                  href="/admin"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-amber-300 font-bold transition-colors hover:bg-white/5"
                >
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                  Painel Admin
                </Link>
              )}
              <Link href="/painel" onClick={() => setIsOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-200 hover:text-white hover:bg-white/5 transition-colors text-sm font-semibold">
                <LayoutDashboard className="w-4 h-4 text-sky-400 shrink-0" />
                Meu Painel
              </Link>
              <Link href="/painel/perfil" onClick={() => setIsOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-200 hover:text-white hover:bg-white/5 transition-colors text-sm font-semibold">
                <User className="w-4 h-4 text-emerald-400 shrink-0" />
                Meu Perfil
              </Link>
              <Link href="/painel/fotos" onClick={() => setIsOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-200 hover:text-white hover:bg-white/5 transition-colors text-sm font-semibold">
                <Images className="w-4 h-4 text-amber-400 shrink-0" />
                Fotos de Apresentação
              </Link>
              <Link href="/painel/assinatura" onClick={() => setIsOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-200 hover:text-white hover:bg-white/5 transition-colors text-sm font-semibold">
                <CreditCard className="w-4 h-4 text-purple-400 shrink-0" />
                Planos e Assinatura
              </Link>
            </div>

            <div className="p-2 border-t border-white/10">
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
        </>
      )}
    </div>
  );
}
