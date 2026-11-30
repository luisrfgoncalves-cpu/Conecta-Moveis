import Link from 'next/link';
import { Sparkles, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { getSystemSettingValue } from '@/lib/config/actions';
import { BorderBeam, BlurFade } from '@/components/ui/MotionPrimitives';
import { GlowButton } from '@/components/ui/GlowButton';

export async function ProCtaSection() {
  const launchFreeText =
    (await getSystemSettingValue<string>('launch_free_text')) ||
    'Cadastro gratuito no período de lançamento. Mudanças de planos e preços serão comunicadas com antecedência.';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <BlurFade>
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#161e2e]/95 via-[#101622]/95 to-[#0b0f19]/98 p-6 sm:p-12 md:p-14 border border-amber-500/25 shadow-2xl">
          <BorderBeam size={260} duration={11} colorFrom="#f59e0b" colorTo="#ea580c" />

          {/* Glow Tridimensional de Fundo */}
          <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-gradient-to-bl from-amber-500/20 via-orange-600/10 to-transparent blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-sky-600/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-5 sm:space-y-6">
            
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black uppercase tracking-wider bg-amber-500/15 border border-amber-500/35 text-amber-200">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Para Montadores, Marceneiros e Lojistas</span>
            </div>

            <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-[1.18]">
              Você trabalha com móveis em Jundiaí e região?
            </h2>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-normal">
              Divulgue seus serviços de montagem ou fabricação de móveis. Os clientes encontram o seu perfil e falam direto no seu WhatsApp. {launchFreeText}
            </p>

            {/* Vantagens Claras com Tipografia Ampliada */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 text-sm sm:text-base font-semibold text-slate-100">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Exponha fotos dos serviços que você já realizou</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Receba contatos de clientes diretamente no seu WhatsApp</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Divulgue seu trabalho e especialidades na sua cidade</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Sem comissão sobre serviços: o pagamento é 100% seu</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <GlowButton
                href="/criar-conta"
                variant="primary"
                className="w-full sm:w-auto text-base"
              >
                <span>Criar anúncio gratuito</span>
                <ArrowRight className="w-5 h-5 shrink-0" />
              </GlowButton>
              <div className="flex items-center justify-center sm:justify-start gap-2 text-sm text-slate-300 font-medium">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>Sem cobrança inicial • Período de lançamento</span>
              </div>
            </div>

          </div>
        </div>
      </BlurFade>
    </section>
  );
}
