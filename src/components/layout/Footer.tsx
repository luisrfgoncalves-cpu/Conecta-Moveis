import Link from 'next/link';
import { PlatformNotice } from '@/components/legal/PlatformNotice';
import { getOperatorSettings } from '@/lib/config/operator';
import { getBrandConfig } from '@/lib/config/brand';
import { BrandLogo } from '@/components/brand/BrandLogo';

export function Footer() {
  const op = getOperatorSettings();
  const brand = getBrandConfig();

  return (
    <footer className="border-t border-white/10 bg-[#070a11]/95 backdrop-blur-xl pt-14 pb-28 lg:pb-14 text-sm relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Aviso Curto Fixo da Plataforma */}
        <PlatformNotice />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10">
          <div className="space-y-4">
            <BrandLogo href="/" size="sm" />
            <p className="text-sm text-slate-300 leading-relaxed">
              O polo moveleiro de {brand.focusRegion} em um só lugar.
            </p>
          </div>

          <div>
            <h4 className="font-extrabold text-white mb-4 text-base tracking-wide">Navegação</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Início
                </Link>
              </li>
              <li>
                <Link href="/como-funciona" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Como Funciona
                </Link>
              </li>
              <li>
                <Link href="/categorias" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Categorias
                </Link>
              </li>
              <li>
                <Link href="/encontrar-profissionais" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Buscar Profissionais
                </Link>
              </li>
              <li>
                <Link href="/para-profissionais" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Para Profissionais
                </Link>
              </li>
              <li>
                <Link href="/planos" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Planos e Visibilidade
                </Link>
              </li>
              <li>
                <Link href="/como-ordenamos-os-resultados" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Como Ordenamos os Resultados
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-white mb-4 text-base tracking-wide">Legal & Segurança</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/funcao-da-plataforma" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Função e Limites da Plataforma
                </Link>
              </li>
              <li>
                <Link href="/contrate-com-seguranca" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Dicas de segurança
                </Link>
              </li>
              <li>
                <Link href="/termos" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link href="/privacidade" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/denunciar" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Canal de Denúncias
                </Link>
              </li>
              <li>
                <Link href="/contato" className="text-slate-300 hover:text-amber-400 transition block py-0.5">
                  Canais de Contato & Titulares
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3.5">
            <h4 className="font-extrabold text-white mb-4 text-base tracking-wide">Atendimento</h4>
            <div className="pt-1">
              <Link
                href="/contato"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 hover:text-white border border-amber-500/30 text-sm font-bold transition min-h-[44px]"
              >
                <span>Fale com o Suporte</span>
              </Link>
            </div>
            {!op.isPending && (
              <>
                <p className="text-sm text-slate-400 leading-relaxed mt-2">
                  <strong>Razão Social:</strong> {op.razaoSocial}
                </p>
                <p className="text-sm text-slate-400 leading-relaxed">
                  <strong>CNPJ:</strong> {op.cnpj}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-sm text-slate-400 gap-4 text-center md:text-left">
          <p>© {new Date().getFullYear()} {brand.name}. Todos os direitos reservados.</p>
          <p className="text-slate-300">Desenvolvido com foco em alto desempenho, acessibilidade e isenção documental.</p>
        </div>
      </div>
    </footer>
  );
}
