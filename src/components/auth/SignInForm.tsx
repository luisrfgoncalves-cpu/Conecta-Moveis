'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useTransition, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { signIn, resendConfirmationEmail } from '@/lib/auth/actions';
import { signInSchema, type SignInInput } from '@/lib/auth/schemas';
import { Eye, EyeOff, Loader2, MailCheck, AlertTriangle, UserCheck, Wrench, Search } from 'lucide-react';
import { BorderBeam } from '@/components/ui/MotionPrimitives';

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get('redirect') ?? searchParams.get('next') ?? '/painel';
  // Validação anti open-redirect: aceita apenas caminhos internos (sem protocolo, sem //)
  const nextUrl = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/painel';
  const hasConfirmationError = searchParams.get('erro') === 'confirmacao';

  const [serverError, setServerError] = useState('');
  const [resendSuccess, setResendSuccess] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [savedEmail, setSavedEmail] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('vm_last_email');
      if (stored) {
        setSavedEmail(stored);
        setValue('email', stored);
      }
    }
  }, [setValue]);

  const emailValue = watch('email');
  const isUnconfirmedEmailError = serverError.toLowerCase().includes('ainda não foi confirmado');

  function handleForgetSavedEmail() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('vm_last_email');
    }
    setSavedEmail(null);
    setValue('email', '');
  }

  async function handleResendEmail() {
    if (!emailValue || !emailValue.includes('@')) {
      setServerError('Preencha seu e-mail no formulário abaixo para receber um novo link.');
      return;
    }
    setIsResending(true);
    setResendSuccess('');
    try {
      const res = await resendConfirmationEmail(emailValue);
      if ('error' in res) {
        setServerError(res.error);
      } else {
        setResendSuccess(res.message || 'Link reenviado com sucesso! Confira sua caixa de entrada.');
      }
    } finally {
      setIsResending(false);
    }
  }

  function onSubmit(data: SignInInput) {
    setServerError('');
    setResendSuccess('');
    startTransition(async () => {
      if (typeof window !== 'undefined' && data.email) {
        localStorage.setItem('vm_last_email', data.email.toLowerCase().trim());
      }
      const result = await signIn(data);
      if ('error' in result) {
        setServerError(result.error);
      } else if (result.redirectTo) {
        router.push(nextUrl);
      }
    });
  }

  return (
    <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 w-full max-w-md mx-auto bg-gradient-to-b from-[#131926]/95 to-[#0b0f19]/98 border border-white/15 shadow-2xl backdrop-blur-2xl">
      <BorderBeam size={200} duration={10} colorFrom="#f59e0b" colorTo="#ea580c" />
      <h1 className="text-2xl sm:text-3xl font-black text-white mb-2">Entrar na conta</h1>
      <p className="text-sm sm:text-base text-slate-300 mb-6">
        Já tem cadastro? Entre com seu e-mail e senha abaixo.
      </p>

      {/* Atalho claro de escolha para novos usuários */}
      <div className="mb-6 p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
        <p className="text-xs sm:text-sm font-bold text-slate-200">
          Primeira vez aqui? Crie sua conta gratuita:
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/criar-conta?tipo=profissional"
            className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-white transition text-center min-h-[76px]"
          >
            <Wrench className="w-5 h-5 text-amber-400" />
            <span className="text-xs sm:text-sm font-bold leading-tight">Sou Profissional</span>
          </Link>
          <Link
            href="/criar-conta?tipo=cliente"
            className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-white transition text-center min-h-[76px]"
          >
            <Search className="w-5 h-5 text-emerald-400" />
            <span className="text-xs sm:text-sm font-bold leading-tight">Buscar Serviços</span>
          </Link>
        </div>
      </div>

      {hasConfirmationError && (
        <div role="alert" className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
          <span>Link de confirmação inválido ou expirado. Digite seu e-mail abaixo e clique em reenviar link.</span>
        </div>
      )}

      {resendSuccess && (
        <div role="status" className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-start gap-2.5">
          <MailCheck className="w-5 h-5 flex-shrink-0 text-emerald-400 mt-0.5" />
          <span>{resendSuccess}</span>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className={`mb-4 p-3.5 rounded-xl border text-sm flex flex-col gap-2 ${
            isUnconfirmedEmailError
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isUnconfirmedEmailError ? 'text-amber-400' : 'text-red-400'}`} />
            <p className="flex-1 leading-relaxed">{serverError}</p>
          </div>

          {isUnconfirmedEmailError && (
            <div className="mt-2 pt-2 border-t border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <span className="text-xs text-amber-200/80">Não localizou a mensagem de ativação?</span>
              <button
                type="button"
                onClick={handleResendEmail}
                disabled={isResending}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-bold transition border border-amber-500/40 disabled:opacity-50"
              >
                {isResending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Reenviando…
                  </>
                ) : (
                  <>
                    <MailCheck className="w-3.5 h-3.5" />
                    Reenviar e-mail de ativação
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="email" className="block text-sm font-semibold text-slate-300">
              E-mail
            </label>
            {savedEmail && (
              <button
                type="button"
                onClick={handleForgetSavedEmail}
                className="text-xs text-slate-400 hover:text-orange-400 transition inline-flex items-center gap-1"
                title="Trocar conta ou esquecer este e-mail"
              >
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Lembrado neste aparelho (Trocar)</span>
              </button>
            )}
          </div>
          <input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            className="w-full bg-black/40 border border-white/20 rounded-2xl px-4 py-3.5 text-base text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-400 transition aria-[invalid=true]:border-red-500/50 min-h-[48px]"
            placeholder="seu@email.com"
            {...register('email')}
          />
          {errors.email && (
            <p id="email-error" role="alert" className="mt-1 text-xs text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="password" className="block text-sm font-semibold text-slate-300">
              Senha
            </label>
            <Link href="/recuperar-senha" className="text-xs text-orange-400 hover:text-orange-300 transition">
              Esqueci minha senha
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'password-error' : undefined}
              className="w-full bg-black/40 border border-white/20 rounded-2xl px-4 py-3.5 pr-12 text-base text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-400 transition aria-[invalid=true]:border-red-500/50 min-h-[48px]"
              placeholder="••••••••"
              {...register('password')}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && (
            <p id="password-error" role="alert" className="mt-1 text-xs text-red-400">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-white text-base font-extrabold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-amber-950/40 border border-amber-400/40 active:scale-[0.98] transition disabled:opacity-60 disabled:cursor-not-allowed min-h-[50px]"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Entrando…
            </>
          ) : (
            'Entrar'
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Ainda não tem conta?{' '}
        <Link href="/criar-conta" className="text-orange-400 font-semibold hover:text-orange-300 transition">
          Criar conta grátis
        </Link>
      </p>
    </div>
  );
}

