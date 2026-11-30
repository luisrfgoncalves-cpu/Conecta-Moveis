import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Building, ShieldCheck, Clock, ArrowRight } from 'lucide-react';
import { PublicProfessional } from '@/lib/search/actions';
import { SpotlightCard } from '@/components/ui/SpotlightCard';

interface ProfessionalCardProps {
  professional: PublicProfessional;
  isOwner?: boolean;
}

export function ProfessionalCard({ professional, isOwner }: ProfessionalCardProps) {
  const isNew = () => {
    const createdDate = new Date(professional.created_at);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return createdDate >= thirtyDaysAgo;
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join('');
  };

  return (
    <SpotlightCard
      className="flex flex-col justify-between group"
      spotlightColor="rgba(245, 158, 11, 0.18)"
    >
      <div className="space-y-4">
        {/* Topo do Card: Avatar + Informações Básicas com Tipografia Nítida */}
        <div className="flex items-start gap-4">
          <div
            title={`Foto de perfil ou logotipo de ${professional.display_name}`}
            className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-900 border border-white/20 overflow-hidden flex items-center justify-center shrink-0 shadow-md group-hover:border-amber-400/60 transition"
          >
            {professional.avatar_url ? (
              <Image
                src={professional.avatar_url}
                alt={professional.display_name}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 56px, 64px"
              />
            ) : (
              <span className="text-base sm:text-lg font-black text-amber-300">
                {getInitials(professional.display_name)}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={`/profissionais/${professional.slug}`}
                className="text-base sm:text-lg font-black text-white hover:text-amber-400 transition truncate max-w-full block"
              >
                {professional.display_name}
              </Link>
              {isOwner && (
                <span
                  title="Este anúncio pertence à sua conta."
                  className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40"
                >
                  Seu anúncio
                </span>
              )}
              {professional.is_featured && (
                <span
                  title="Destaque patrocinado por plano comercial"
                  className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-500/40"
                >
                  Destaque
                </span>
              )}
            </div>

            {professional.company_name && (
              <p className="text-xs sm:text-sm text-slate-300 flex items-center gap-1.5 mt-0.5 truncate font-medium">
                <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{professional.company_name}</span>
              </p>
            )}

            <p className="text-xs sm:text-sm text-slate-200 flex items-center gap-1.5 mt-1 font-semibold">
              <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>
                {professional.city} - {professional.state}
              </span>
            </p>
          </div>
        </div>

        {/* Selos de Verificação & Status */}
        <div className="flex flex-wrap gap-2 pt-0.5">
          <span
            title="E-mail verificado pela plataforma"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Ativo na plataforma
          </span>
          {isNew() && (
            <span
              title="Perfil cadastrado recentemente"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs sm:text-sm font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20"
            >
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Perfil novo
            </span>
          )}
        </div>

        {/* Bio Curta com proteção anti-estouro */}
        {professional.bio && (
          <p className="text-sm sm:text-base text-slate-200 line-clamp-3 leading-relaxed text-safe-wrap font-normal">
            {professional.bio}
          </p>
        )}

        {/* Tags de Especialidades Elegantes */}
        {professional.specialties && professional.specialties.length > 0 && (
          <div className="pt-2 flex flex-wrap gap-2">
            {professional.specialties.slice(0, 3).map((spec) => (
              <span
                key={spec.id}
                className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-white/5 text-slate-100 border border-white/10 group-hover:border-amber-400/30 transition"
              >
                {spec.name}
              </span>
            ))}
            {professional.specialties.length > 3 && (
              <span className="px-3 py-1.5 rounded-xl text-xs sm:text-sm text-amber-300 font-bold bg-amber-500/15 border border-amber-500/30">
                +{professional.specialties.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Ação Inferior: Botão tátil e limpo */}
      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
        <span className="text-xs sm:text-sm text-slate-400 font-medium">Anúncio Verificado</span>
        <Link
          href={`/profissionais/${professional.slug}`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-white border border-amber-500/30 text-sm font-black uppercase tracking-wider transition-all duration-150 shadow-sm group-hover:border-amber-400/60 active:scale-95 min-h-[44px]"
        >
          <span>Ver perfil</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </SpotlightCard>
  );
}
