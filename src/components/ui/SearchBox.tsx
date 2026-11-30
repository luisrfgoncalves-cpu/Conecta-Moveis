'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, SlidersHorizontal, Wrench, Sparkles, Ruler, Lightbulb, Box } from 'lucide-react';
import { sounds } from '@/lib/sound';
import { BorderBeam } from './MotionPrimitives';

const quickCategories = [
  { label: 'Montadores', slug: 'montador-de-moveis', icon: Wrench, color: 'text-amber-400' },
  { label: 'Marcenaria', slug: 'marceneiro', icon: Sparkles, color: 'text-orange-400' },
  { label: 'Projetistas 3D', slug: 'projetista', icon: Ruler, color: 'text-sky-400' },
  { label: 'LED & Iluminação', slug: 'parceiros-complementares', icon: Lightbulb, color: 'text-yellow-400' },
  { label: 'Planejados', slug: 'loja-de-planejados', icon: Box, color: 'text-emerald-400' },
];

export function SearchBox() {
  const router = useRouter();
  const [term, setTerm] = useState('');
  const [city, setCity] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playClick();
    const params = new URLSearchParams();

    const cleanTerm = term.trim();
    let cleanCity = city.trim();

    const termNorm = cleanTerm.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const knownCities = ['jundiai', 'varzea paulista', 'varzea', 'itupeva', 'louveira', 'vinhedo', 'cabreuva', 'campo limpo paulista', 'campo limpo'];
    
    if (knownCities.includes(termNorm) && !cleanCity) {
      cleanCity = cleanTerm;
    }

    if (cleanTerm && cleanCity !== cleanTerm) params.set('termo', cleanTerm);
    if (cleanCity) params.set('cidade', cleanCity);

    router.push(`/encontrar-profissionais?${params.toString()}`);
  };

  const handleCategoryClick = (slug: string) => {
    sounds.playClick();
    router.push(`/encontrar-profissionais?categoria=${slug}`);
  };

  return (
    <div className="w-full rounded-3xl p-5 sm:p-7 bg-gradient-to-b from-[#131926]/95 to-[#0b0f19]/95 border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-2xl relative overflow-hidden">
      {/* Feixe de Luz Dinâmico Magic UI no Contorno */}
      <BorderBeam size={240} duration={10} colorFrom="#f59e0b" colorTo="#ea580c" />

      <form onSubmit={handleSearch} className="relative z-10 flex flex-col md:flex-row items-stretch gap-4">
        {/* Campo de Termo */}
        <div className="flex-1 relative">
          <label
            htmlFor="search-term"
            className="block text-sm font-extrabold text-slate-200 mb-2 flex items-center gap-2"
          >
            <Search className="w-4 h-4 text-amber-400" />
            O que você procura?
          </label>
          <input
            id="search-term"
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Ex: Montador de guarda-roupa, marceneiro..."
            className="w-full px-4 py-3.5 sm:py-4 rounded-2xl bg-black/45 border border-white/15 text-white placeholder:text-slate-400 text-base focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition font-medium min-h-[50px]"
          />
        </div>

        {/* Campo de Região */}
        <div className="w-full md:w-72 relative">
          <label
            htmlFor="search-city"
            className="block text-sm font-extrabold text-slate-200 mb-2 flex items-center gap-2"
          >
            <MapPin className="w-4 h-4 text-sky-400" />
            Cidade ou bairro
          </label>
          <input
            id="search-city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ex: Jundiaí, Itupeva..."
            className="w-full px-4 py-3.5 sm:py-4 rounded-2xl bg-black/45 border border-white/15 text-white placeholder:text-slate-400 text-base focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 focus:outline-none transition font-medium min-h-[50px]"
          />
        </div>

        {/* Botão de Disparo */}
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full md:w-auto px-8 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white text-base font-black uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-pointer shadow-lg shadow-amber-950/40 border border-amber-400/40 hover:brightness-110 active:scale-[0.98] transition min-h-[50px]"
          >
            <SlidersHorizontal className="w-5 h-5 shrink-0" />
            <span>Buscar</span>
          </button>
        </div>
      </form>

      {/* Pílulas de Atalho Rápido de Categorias com toque confortável no mobile */}
      <div className="relative z-10 mt-5 pt-4 border-t border-white/10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-400 mr-1 w-full sm:w-auto mb-1 sm:mb-0">
            Categorias Rápidas:
          </span>
          {quickCategories.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleCategoryClick(cat.slug)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold text-slate-100 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-400/50 hover:text-white transition cursor-pointer active:scale-95 min-h-[40px]"
              >
                <Icon className={`w-4 h-4 ${cat.color} shrink-0`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
