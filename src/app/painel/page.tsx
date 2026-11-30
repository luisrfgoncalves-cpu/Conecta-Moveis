import { createClient } from '@/lib/supabase/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  User,
  Images,
  MessageSquare,
  Star,
  ShieldCheck,
  ArrowRight,
  PlusCircle,
  Heart,
  Search,
  Wrench,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Painel — Vitrine Moveleira',
};

export default async function PainelPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/entrar');

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  const firstName = profile?.full_name?.split(' ')[0] ?? 'usuário';

  // Verificar se o usuário possui perfil profissional cadastrado
  const adminClient = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  const { data: profRow } = await adminClient
    .from('professional_profiles')
    .select('slug, published')
    .eq('user_id', user.id)
    .maybeSingle();

  const hasProfessionalProfile = !!profRow;

  const quickLinks = hasProfessionalProfile
    ? [
      { href: '/painel/perfil', label: 'Meu Anúncio Profissional', icon: User, desc: 'Edite sua bio, especialidades e regiões de atendimento' },
      { href: '/painel/fotos', label: 'Fotos de Apresentação', icon: Images, desc: 'Envie fotos de trabalhos realizados para o seu perfil público' },
      { href: '/painel/solicitacoes', label: 'Contatos Recebidos', icon: MessageSquare, desc: 'Mensagens enviadas por clientes interessados nos seus serviços' },
      { href: '/painel/avaliacoes', label: 'Minhas Avaliações', icon: Star, desc: 'Visualize e responda mensagens e notas de clientes' },
      { href: '/painel/assinatura', label: 'Meu Plano', icon: Wrench, desc: 'Gerencie seu plano de visibilidade no período de lançamento' },
      { href: '/painel/seguranca', label: 'Segurança da Conta', icon: ShieldCheck, desc: 'Altere sua senha ou baixe seus dados cadastrais' },
    ]
    : [
      { href: '/encontrar-profissionais', label: 'Buscar Profissionais', icon: Search, desc: 'Encontre montadores, marceneiros e lojas em Jundiaí e região' },
      { href: '/painel/favoritos', label: 'Profissionais Favoritos', icon: Heart, desc: 'Acesse rapidamente os perfis que você salvou' },
      { href: '/painel/solicitacoes', label: 'Pedidos de Contato Enviados', icon: MessageSquare, desc: 'Histórico de solicitações enviadas a profissionais' },
      { href: '/painel/perfil', label: 'Quero Divulgar Meu Trabalho', icon: PlusCircle, desc: 'Crie seu perfil profissional e comece a anunciar na plataforma' },
      { href: '/painel/configuracoes', label: 'Minha Conta e Privacidade', icon: User, desc: 'Atualize seus dados pessoais e preferências' },
      { href: '/painel/seguranca', label: 'Segurança da Conta', icon: ShieldCheck, desc: 'Gerencie sua senha e sessões ativas' },
    ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">
            Olá, {firstName}!
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            {hasProfessionalProfile
              ? 'Gerencie seu anúncio, fotos de apresentação e contatos recebidos.'
              : 'Encontre profissionais ou comece a divulgar seus próprios serviços.'}
          </p>
        </div>

        {!hasProfessionalProfile && (
          <Link
            href="/painel/perfil"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs uppercase tracking-wider transition shadow-lg self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Divulgar meu trabalho</span>
          </Link>
        )}
      </div>

      {/* Banner explicativo para quem ainda não tem perfil profissional */}
      {!hasProfessionalProfile && (
        <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#161e2e]/95 to-[#0b0f19]/98 border border-amber-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-xl">
          <div className="space-y-2">
            <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2.5">
              <Wrench className="w-5 h-5 text-amber-400" />
              Você presta serviços moveleiros?
            </h3>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
              Crie seu perfil profissional no catálogo. É gratuito no período de lançamento e permite que você receba contatos diretos no WhatsApp.
            </p>
          </div>
          <Link
            href="/painel/perfil"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-sm font-black uppercase tracking-wider text-white transition shrink-0 text-center min-h-[48px] flex items-center justify-center shadow-lg"
          >
            Criar meu anúncio
          </Link>
        </div>
      )}

      {/* Atalhos rápidos contextuais */}
      <section aria-labelledby="quick-links-title">
        <h2 id="quick-links-title" className="text-sm sm:text-base font-black uppercase tracking-wider text-slate-300 mb-4">
          Acesso rápido
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickLinks.map(({ href, label, icon: Icon, desc }) => (
            <Link
              key={href}
              href={href}
              className="rounded-3xl p-5 sm:p-6 bg-[#101622]/90 border border-white/15 hover:border-amber-500/45 flex items-start gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 transition-all shadow-lg"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400 flex-shrink-0 group-hover:bg-amber-500/25 transition">
                <Icon className="w-6 h-6" aria-hidden />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base sm:text-lg font-bold text-white group-hover:text-amber-300 transition flex items-center gap-1.5">
                  {label}
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition" aria-hidden />
                </p>
                <p className="text-sm text-slate-300 mt-1 leading-relaxed">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Aviso legal */}
      <p className="text-sm text-slate-400 leading-relaxed border-t border-white/10 pt-6">
        Este painel é pessoal e intransferível. A plataforma não participa de orçamentos, contratos ou pagamentos e não garante a qualidade ou o resultado dos serviços anunciados.
      </p>
    </div>
  );
}
