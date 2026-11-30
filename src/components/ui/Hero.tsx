import { ArrowRight, Flame, Shield, MapPin, Search, Wrench } from 'lucide-react';
import { GlowButton } from './GlowButton';
import { BlurFade, AnimatedShinyText } from './MotionPrimitives';

export function Hero() {
  return (
    <section className="relative w-full pt-8 pb-16 sm:pt-14 sm:pb-24 md:pt-20 md:pb-28 overflow-hidden">
      {/* Luz ambiente de estúdio com degradê de madeira e calor dourado */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[650px] h-[300px] sm:h-[450px] bg-gradient-to-tr from-amber-600/25 via-orange-600/20 to-transparent blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute top-10 right-10 w-[200px] h-[200px] bg-sky-600/10 blur-[90px] pointer-events-none rounded-full" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center space-y-6 sm:space-y-8 max-w-3xl mx-auto">

          {/* Badge LED estilo Capsule com Shimmer */}
          <BlurFade delay={0.05}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-black uppercase tracking-wider bg-amber-500/15 border border-amber-400/40 shadow-xl backdrop-blur-xl max-w-full">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
              <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
              <AnimatedShinyText className="truncate">
                Jundiaí e Região Moveleira / SP
              </AnimatedShinyText>
            </div>
          </BlurFade>

          {/* Título com escala responsiva e leitura perfeita em telas pequenas */}
          <BlurFade delay={0.12}>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.2] sm:leading-[1.12] text-white drop-shadow-xl text-balance">
              Encontre montadores e marceneiros em{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-200">
                Jundiaí e região
              </span>
            </h1>
          </BlurFade>

          {/* Subtítulo com contraste alto e fontes confortáveis no celular */}
          <BlurFade delay={0.2}>
            <p className="text-base sm:text-xl text-slate-200 leading-relaxed font-normal max-w-2xl text-balance">
              Catálogo direto para conectar você aos melhores <strong className="text-white font-bold">profissionais moveleiros</strong> da região. Veja fotos de projetos reais e fale direto pelo WhatsApp — <span className="text-amber-300 font-bold">sem comissão e sem intermediários</span>.
            </p>
          </BlurFade>

          {/* Botões de Ação Mobile-First (organizados e com toque confortável) */}
          <BlurFade delay={0.28} className="w-full sm:w-auto">
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4 w-full sm:w-auto">
              <GlowButton
                href="/encontrar-profissionais"
                variant="primary"
                className="w-full sm:w-auto min-w-[240px] text-base"
              >
                <Search className="w-5 h-5 shrink-0" />
                <span>Buscar Profissionais</span>
              </GlowButton>

              <GlowButton
                href="/para-profissionais"
                variant="secondary"
                className="w-full sm:w-auto min-w-[240px] text-base"
              >
                <Wrench className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Divulgar Meu Trabalho</span>
                <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
              </GlowButton>
            </div>
          </BlurFade>

          {/* Indicadores de confiança rápidos - linha compacta sem repetir o que a página já explica */}
          <BlurFade delay={0.35} className="w-full max-w-2xl">
            <div className="pt-5 mt-2 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-300">
              <span className="flex items-center gap-1.5 font-semibold">
                <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                Negociação direta
              </span>
              <span className="flex items-center gap-1.5 font-semibold">
                <Shield className="w-4 h-4 text-sky-400 shrink-0" />
                Zero comissão
              </span>
              <span className="flex items-center gap-1.5 font-semibold">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                Região de Jundiaí / SP
              </span>
            </div>
          </BlurFade>

        </div>
      </div>
    </section>
  );
}
