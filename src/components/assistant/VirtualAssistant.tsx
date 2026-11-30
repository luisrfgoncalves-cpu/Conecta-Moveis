'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  HelpCircle,
  MessageCircle,
  CheckCircle2,
  Wrench,
  Search,
  ShieldCheck,
  PhoneCall,
  Camera,
  FileText,
  DollarSign,
  Lock,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';

interface FAQItem {
  id: string;
  category: 'profissional' | 'cliente' | 'geral';
  question: string;
  answer: string;
  keywords: string[];
  actionLink?: {
    href: string;
    text: string;
  };
}

const KNOWLEDGE_BASE: FAQItem[] = [
  {
    id: 'o-que-e',
    category: 'geral',
    question: 'O que é a Vitrine Moveleira?',
    answer: 'A Vitrine Moveleira é um catálogo regional feito para aproximar você dos melhores montadores, marceneiros e lojas de móveis de Jundiaí e cidades vizinhas. Quem precisa de serviço encontra os profissionais e conversa direto no WhatsApp, sem intermediários.',
    keywords: ['plataforma', 'site', 'o que é', 'como funciona', 'sobre', 'quem somos'],
    actionLink: { href: '/como-funciona', text: 'Conhecer como funciona' },
  },
  {
    id: 'gratuito',
    category: 'profissional',
    question: 'Quanto custa para o profissional se cadastrar?',
    answer: 'O cadastro e a divulgação do seu anúncio são 100% gratuitos durante o período de lançamento! Você cria seu perfil com fotos e WhatsApp sem pagar nada por isso. Caso surjam planos futuros, você sempre será avisado com antecedência.',
    keywords: ['custo', 'preço', 'valor', 'gratuito', 'pago', 'taxa', 'mensalidade', 'cobrança'],
    actionLink: { href: '/criar-conta?tipo=profissional', text: 'Criar anúncio grátis' },
  },
  {
    id: 'comissao',
    category: 'geral',
    question: 'A plataforma cobra comissão sobre meus serviços?',
    answer: 'NÃO! Zero comissão. O valor que você combinar com o seu cliente é 100% seu. Nós não intermediamos pagamentos nem ficamos com porcentagem do seu suor e trabalho.',
    keywords: ['comissao', 'porcentagem', 'taxa de serviço', 'desconto', 'pagamento'],
  },
  {
    id: 'como-recebo-clientes',
    category: 'profissional',
    question: 'Como os clientes entram em contato comigo?',
    answer: 'Os clientes veem suas fotos e especialidades no catálogo e clicam no botão verde "Conversar no WhatsApp". Eles caem direto no seu WhatsApp pessoal, sem enrolação!',
    keywords: ['whatsapp', 'cliente', 'contato', 'receber serviço', 'chamada', 'mensagem'],
  },
  {
    id: 'fotos-servico',
    category: 'profissional',
    question: 'Como e quais fotos devo colocar no meu anúncio?',
    answer: 'Coloque fotos reais de trabalhos que você mesmo fez: móveis montados, armários sob medida, cozinhas, etc. Profissionais com fotos bem iluminadas recebem até 5x mais orçamentos! Evite fotos com placas de carros ou rostos de clientes sem permissão.',
    keywords: ['foto', 'fotos', 'imagens', 'portfolio', 'trabalho', 'galeria'],
    actionLink: { href: '/painel/fotos', text: 'Ir para Fotos de Apresentação' },
  },
  {
    id: 'o-que-escrever-bio',
    category: 'profissional',
    question: 'Não sei o que escrever na minha apresentação (Bio), me ajuda?',
    answer: 'É muito simples! Diga há quantos anos você trabalha com isso, se tem ferramentas próprias, suas qualidades (ex: pontualidade, cuidado, limpeza) e quais cidades atende. Dentro do seu painel, nós já deixamos 3 modelos prontos para você escolher com 1 clique!',
    keywords: ['bio', 'apresentacao', 'texto', 'escrever', 'descricao', 'perfil'],
    actionLink: { href: '/painel/perfil', text: 'Editar minha apresentação' },
  },
  {
    id: 'como-publicar',
    category: 'profissional',
    question: 'Como faço para meu anúncio aparecer para todo mundo?',
    answer: 'Você só precisa preencher 4 coisas básicas no seu painel: sua foto/logo, seu nome, suas especialidades e seu WhatsApp. Depois é só clicar no botão verde "Publicar no Catálogo" e seu perfil já fica visível na hora.',
    keywords: ['publicar', 'aparecer', 'vitrine', 'ativar', 'anúncio'],
    actionLink: { href: '/painel/perfil', text: 'Acessar cadastro do perfil' },
  },
  {
    id: 'cidades-atendidas',
    category: 'geral',
    question: 'Quais cidades a plataforma atende?',
    answer: 'Nosso foco principal é o polo de Jundiaí e região: Jundiaí, Várzea Paulista, Campo Limpo Paulista, Itupeva, Louveira, Vinhedo, Valinhos e cidades próximas.',
    keywords: ['cidade', 'cidades', 'regiao', 'jundiai', 'itupeva', 'varzea', 'vinhedo', 'onde atende'],
  },
  {
    id: 'precisa-confirmar-email',
    category: 'geral',
    question: 'Preciso confirmar e-mail para usar?',
    answer: 'Não! O cadastro foi simplificado para facilitar a entrada. Você se cadastra com seu e-mail e senha e já entra direto no seu painel ou busca.',
    keywords: ['email', 'confirmacao', 'link', 'ativacao', 'bloqueado'],
  },
  {
    id: 'esqueci-senha',
    category: 'geral',
    question: 'Esqueci minha senha, como recuperar?',
    answer: 'Basta ir na tela de Entrar e clicar em "Esqueci minha senha". Digite seu e-mail cadastrado e você receberá um link seguro para criar uma nova senha.',
    keywords: ['senha', 'esqueci', 'recuperar', 'redefinir', 'login'],
    actionLink: { href: '/recuperar-senha', text: 'Recuperar minha senha' },
  },
  {
    id: 'seguranca-cliente',
    category: 'cliente',
    question: 'Como contratar um profissional com segurança?',
    answer: 'Dicas importantes: 1) Veja as fotos reais de serviços no perfil dele; 2) Converse por mensagem e peça orçamento detalhado; 3) Combine prazos e forma de pagamento com clareza; 4) Só efetue o pagamento integral após verificar o serviço concluído.',
    keywords: ['seguranca', 'golpe', 'contratar', 'confianca', 'garantia'],
    actionLink: { href: '/contrate-com-seguranca', text: 'Dicas de segurança' },
  },
  {
    id: 'denuncia',
    category: 'geral',
    question: 'Como denunciar um perfil ou anúncio indevido?',
    answer: 'Temos um canal exclusivo de denúncias para analisar perfis falsos, uso indevido de fotos de terceiros ou má conduta. Nossa moderação analisa em até 24 horas.',
    keywords: ['denuncia', 'denunciar', 'falso', 'foto roubada', 'problema', 'fraude'],
    actionLink: { href: '/denunciar', text: 'Fazer uma denúncia' },
  },
];

export function VirtualAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<
    Array<{ sender: 'bot' | 'user'; text: string; actionLink?: { href: string; text: string } }>
  >([
    {
      sender: 'bot',
      text: 'Olá! Sou o Assistente Virtual da Vitrine Moveleira 🤖. Estou aqui para tirar qualquer dúvida sobre a plataforma, seu cadastro, fotos e como funciona. Como posso te ajudar hoje?',
    },
  ]);
  const [selectedCategory, setSelectedCategory] = useState<'todos' | 'profissional' | 'cliente'>('todos');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Rolagem suave para o fim da conversa
  useEffect(() => {
    if (isOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Busca inteligente nas respostas
  const handleAsk = (userQuestion: string) => {
    if (!userQuestion.trim()) return;

    const lowerQuery = userQuestion.toLowerCase().trim();

    // 1. Mensagem do usuário no chat
    const newMessages = [...messages, { sender: 'user' as const, text: userQuestion }];
    setMessages(newMessages);
    setQuery('');

    // 2. Busca na base de conhecimento por palavras-chave ou texto
    let bestMatch: FAQItem | null = null;
    let maxScore = 0;

    for (const item of KNOWLEDGE_BASE) {
      let score = 0;
      if (item.question.toLowerCase().includes(lowerQuery)) score += 5;
      if (lowerQuery.includes(item.question.toLowerCase())) score += 5;

      for (const kw of item.keywords) {
        if (lowerQuery.includes(kw)) score += 3;
      }

      if (item.answer.toLowerCase().includes(lowerQuery)) score += 1;

      if (score > maxScore) {
        maxScore = score;
        bestMatch = item;
      }
    }

    // 3. Resposta do Robô
    setTimeout(() => {
      if (bestMatch && maxScore > 1) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: bestMatch!.answer,
            actionLink: bestMatch!.actionLink,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: 'Não encontrei uma resposta exata para isso, mas você pode escolher um dos assuntos rápidos abaixo ou falar diretamente com nosso suporte!',
            actionLink: { href: '/contato', text: 'Falar com suporte humano' },
          },
        ]);
      }
    }, 400);
  };

  const handleSelectFaq = (item: FAQItem) => {
    handleAsk(item.question);
  };

  return (
    <>
      {/* Botão Flutuante (Robô) com Destaque e Pulso Suave */}
      {!isOpen && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[999]">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Abrir Assistente Virtual da Vitrine"
            className="group relative flex items-center gap-3 px-4 py-3 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white font-extrabold shadow-[0_10px_35px_rgba(245,158,11,0.45)] hover:shadow-[0_12px_45px_rgba(245,158,11,0.65)] hover:scale-105 active:scale-95 transition-all duration-300 border border-amber-300/40"
          >
            <div className="relative w-9 h-9 rounded-full bg-black/25 flex items-center justify-center shrink-0 border border-white/20">
              <Bot className="w-5 h-5 text-amber-200" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#090d16] animate-pulse" />
            </div>

            <div className="text-left hidden sm:block">
              <div className="text-xs font-black tracking-wide uppercase text-amber-100 flex items-center gap-1">
                <span>Dúvidas ou Ajuda?</span>
                <Sparkles className="w-3 h-3 text-amber-200" />
              </div>
              <div className="text-sm font-black text-white leading-none">
                Assistente Virtual
              </div>
            </div>

            <div className="sm:hidden text-xs font-black tracking-wide text-white">
              Ajuda
            </div>
          </button>
        </div>
      )}

      {/* Janela do Chat Interativo */}
      {isOpen && (
        <div className="fixed inset-x-2 bottom-20 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:w-[420px] max-h-[85vh] h-[600px] z-[999] flex flex-col bg-[#0c1017] rounded-3xl border border-white/20 shadow-[0_20px_60px_rgba(0,0,0,0.95)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          
          {/* Cabeçalho do Robô */}
          <div className="p-4 bg-gradient-to-r from-amber-600/30 via-orange-600/20 to-transparent border-b border-white/10 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg border border-amber-400/30 shrink-0">
                <Bot className="w-6 h-6 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#0c1017]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-extrabold text-white text-base leading-tight">
                    Robô da Vitrine
                  </h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Online
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Tire dúvidas sobre cadastro, fotos e regras
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition"
              aria-label="Fechar assistente"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Abas Rápidas de Tópicos */}
          <div className="px-3 py-2 bg-white/[0.02] border-b border-white/10 flex items-center gap-1.5 overflow-x-auto shrink-0 scrollbar-none text-xs">
            <button
              type="button"
              onClick={() => setSelectedCategory('todos')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
                selectedCategory === 'todos'
                  ? 'bg-amber-500 text-black'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              ⭐ Mais Buscados
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('profissional')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
                selectedCategory === 'profissional'
                  ? 'bg-amber-500 text-black'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              🔨 Sou Profissional
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('cliente')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
                selectedCategory === 'cliente'
                  ? 'bg-amber-500 text-black'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              🔍 Quero Contratar
            </button>
          </div>

          {/* Área de Mensagens (Estilo Chat) */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-black/40">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-br-none shadow-md'
                      : 'bg-[#151c28] border border-white/15 text-slate-100 rounded-bl-none shadow-md'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* Botão de Ação Rápida sugerido na resposta */}
                  {msg.actionLink && (
                    <div className="mt-2.5 pt-2 border-t border-white/15">
                      <Link
                        href={msg.actionLink.href}
                        onClick={() => setIsOpen(false)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 hover:text-white border border-amber-500/30 text-xs font-bold transition"
                      >
                        <span>{msg.actionLink.text}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Sugestões de Perguntas Clicáveis */}
            <div className="pt-2">
              <p className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
                Perguntas Frequentes — Toque para saber:
              </p>
              <div className="flex flex-col gap-1.5">
                {KNOWLEDGE_BASE.filter(
                  (item) => selectedCategory === 'todos' || item.category === selectedCategory || item.category === 'geral'
                )
                  .slice(0, 4)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectFaq(item)}
                      className="text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 hover:text-amber-300 transition flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{item.question}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  ))}
              </div>
            </div>

            <div ref={chatBottomRef} />
          </div>

          {/* Formulário de Pergunta Livre */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(query);
            }}
            className="p-3 bg-[#0f141d] border-t border-white/10 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Digite sua dúvida (ex: comissão, fotos, cadastro)..."
              className="flex-1 bg-black/40 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
            <button
              type="submit"
              disabled={!query.trim()}
              className="w-10 h-10 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 disabled:opacity-40 transition hover:brightness-110 active:scale-95 shadow-md"
              aria-label="Enviar pergunta"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </>
  );
}
