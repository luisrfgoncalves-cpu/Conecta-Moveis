import { Hero } from '@/components/ui/Hero';
import { SearchBox } from '@/components/ui/SearchBox';
import { FaqSection } from '@/components/ui/FaqSection';
import { ProCtaSection } from '@/components/ui/ProCtaSection';
import { Sparkles, Layers, ShieldCheck, ArrowRight, Users, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { getShowcaseData } from '@/lib/search/actions';
import { getSystemSettingValue } from '@/lib/config/actions';
import { ProfessionalCard } from '@/components/search/ProfessionalCard';
import { BlurFade } from '@/components/ui/MotionPrimitives';
import { GlowButton } from '@/components/ui/GlowButton';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [{ totalCount, profiles }, showPublicCounter, minPublicCounter] = await Promise.all([
    getShowcaseData(),
    getSystemSettingValue<boolean>('show_public_counter'),
    getSystemSettingValue<number>('min_public_counter'),
  ]);

  const shouldShowCounter = Boolean(
    showPublicCounter && totalCount >= (minPublicCounter ?? 20)
  );

  return (
    <div className="w-full space-y-12 sm:space-y-16 pb-24">
      {/* Hero Principal */}
      <Hero />

      {/* Caixa de Busca Imediata */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14 relative z-20">
        <SearchBox />
      </div>

      {/* Barra de Métricas — só exibe se tiver profissionais cadastrados */}
      {shouldShowCounter && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BlurFade>
            <div className="rounded-3xl p-5 sm:p-7 bg-[#101622]/90 backdrop-blur-xl flex flex-wrap items-center justify-center sm:justify-start gap-6 border border-white/15 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl font-black text-white">{totalCount}</div>
                  <div className="text-xs text-slate-300 font-medium">Profissionais cadastrados</div>
                </div>
              </div>
            </div>
          </BlurFade>
        </div>
      )}

      {/* Vitrine em Destaque */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-amber-400 mb-1.5">
              <Sparkles className="w-4 h-4" />
              Vitrine em Destaque
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Profissionais em destaque
            </h2>
          </div>

          <Link
            href="/encontrar-profissionais"
            className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-wider text-amber-400 hover:text-amber-300 transition py-2"
          >
            <span>Explorar catálogo completo</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Grade de Perfis Reais ou Estado Vazio */}
        {profiles.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {profiles.map((prof, idx) => (
              <BlurFade key={prof.id} delay={idx * 0.05}>
                <ProfessionalCard professional={prof} />
              </BlurFade>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl p-10 sm:p-14 bg-[#101622]/90 border border-white/10 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-2xl font-bold text-white">
                Os primeiros perfis estão chegando
              </h3>
              <p className="text-base text-slate-300 leading-relaxed">
                Seja um dos primeiros a publicar o seu perfil e divulgar seu trabalho em Jundiaí e região.
              </p>
            </div>
            <div className="pt-2">
              <GlowButton href="/criar-conta" variant="primary" className="text-base">
                <PlusCircle className="w-5 h-5" />
                <span>Publicar Meu Perfil</span>
              </GlowButton>
            </div>
          </div>
        )}
      </section>

      {/* Seção CTA para Atrair Novos Profissionais */}
      <ProCtaSection />

      {/* Faixa de Pilares da Plataforma */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <BlurFade>
          <div className="rounded-3xl p-7 sm:p-12 relative overflow-hidden bg-gradient-to-br from-[#131926]/95 to-[#0b0f19]/98 border border-white/15 shadow-2xl">
            <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <Layers className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-white text-xl">Regras públicas</h3>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
                  Fotos publicadas pelos anunciantes e analisadas quanto às regras da plataforma.
                </p>
              </div>

              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-white text-xl">Direto no WhatsApp</h3>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
                  Contato rápido e direto entre quem procura e os profissionais para orçamentos independentes.
                </p>
              </div>

              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-white text-xl">Livre de Comissões</h3>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
                  A plataforma não recebe pagamento pelos serviços e não cobra comissão sobre eles.
                </p>
              </div>
            </div>
          </div>
        </BlurFade>
      </section>

      {/* Seção Interativa de Perguntas Frequentes (FAQ) */}
      <FaqSection />
    </div>
  );
}
