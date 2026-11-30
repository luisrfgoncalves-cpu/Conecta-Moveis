'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  RotateCcw,
  User,
  Wrench,
  Search,
  MessageCircle,
  ShieldCheck,
  Check,
  Copy,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Olá! Sou o **Robô da Vitrine**, a inteligência artificial oficial da plataforma 🤖✨\n\nConheço tudo sobre o catálogo de móveis, cadastro de profissionais, dicas para fotos, como receber clientes no WhatsApp e como contratar com segurança em Jundiaí e região.\n\n**Como posso ajudar você hoje?** Você pode me perguntar qualquer coisa ou pedir ajuda para montar seu perfil!',
};

const SUGGESTED_QUESTIONS = [
  '✍️ Me ajude a criar o texto da minha Bio',
  '💰 Quanto custa e como recebo clientes?',
  '📸 Quais fotos devo colocar no anúncio?',
  '🔍 Como contratar um profissional com segurança?',
];

export function VirtualAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll para a última mensagem
  useEffect(() => {
    if (isOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  // Foco no input ao abrir
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Enviar histórico completo para a API Gemini
      const apiHistory = newMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiHistory }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content:
              data.error ||
              'Ops, tive uma pequena instabilidade momentânea. Por favor, tente enviar sua pergunta novamente!',
          },
        ]);
      } else if (data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: data.reply,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content:
            'Não consegui me conectar no momento. Verifique sua conexão com a internet e tente novamente.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput('');
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Renderizador simples de Markdown para deixar negritos, quebras de linha e tópicos bonitos
  const renderFormattedText = (content: string) => {
    const lines = content.split('\n');

    return (
      <div className="space-y-2 text-sm sm:text-base leading-relaxed">
        {lines.map((line, lIdx) => {
          if (!line.trim()) {
            return <div key={lIdx} className="h-1.5" />;
          }

          // Se for tópico (bullet)
          const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');
          const lineText = isBullet ? line.trim().substring(2) : line;

          // Processar negritos (**texto**)
          const parts = lineText.split(/(\*\*.*?\*\*)/g);

          const formattedLine = parts.map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={pIdx} className="font-extrabold text-amber-200">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return part;
          });

          if (isBullet) {
            return (
              <div key={lIdx} className="flex items-start gap-2 pl-2">
                <span className="text-amber-400 font-bold shrink-0 mt-0.5">•</span>
                <span className="flex-1">{formattedLine}</span>
              </div>
            );
          }

          return <p key={lIdx}>{formattedLine}</p>;
        })}
      </div>
    );
  };

  return (
    <>
      {/* Botão Flutuante Convidativo do Robô */}
      {!isOpen && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[999]">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Conversar com o Robô de IA da Vitrine"
            className="group relative flex items-center gap-3 px-4 py-3 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white font-extrabold shadow-[0_10px_35px_rgba(245,158,11,0.5)] hover:shadow-[0_12px_45px_rgba(245,158,11,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 border border-amber-300/40"
          >
            <div className="relative w-10 h-10 rounded-full bg-black/30 flex items-center justify-center shrink-0 border border-white/20">
              <Bot className="w-6 h-6 text-amber-200 group-hover:scale-110 transition-transform" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-[#090d16] animate-pulse" />
            </div>

            <div className="text-left hidden sm:block">
              <div className="text-[11px] font-black tracking-wider uppercase text-amber-100 flex items-center gap-1">
                <span>IA da Vitrine</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              </div>
              <div className="text-sm font-black text-white leading-tight">
                Robô Assistente
              </div>
            </div>

            <div className="sm:hidden text-xs font-black tracking-wide text-white">
              Robô IA
            </div>
          </button>
        </div>
      )}

      {/* Janela de Chat da Inteligência Artificial */}
      {isOpen && (
        <div className="fixed inset-x-2 bottom-20 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:w-[460px] max-h-[85vh] h-[640px] z-[999] flex flex-col bg-[#0b0f19] rounded-3xl border-2 border-amber-500/30 shadow-[0_20px_70px_rgba(0,0,0,0.95)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          
          {/* Cabeçalho do Robô */}
          <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-600/25 via-orange-600/15 to-black/40 border-b border-white/10 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg border border-amber-300/40 shrink-0">
                <Bot className="w-6 h-6 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-[#0b0f19]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-white text-base sm:text-lg leading-tight">
                    Robô da Vitrine
                  </h3>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    IA Conectada
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Tire dúvidas, peça dicas ou crie sua bio
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetChat}
                title="Reiniciar conversa"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition"
                aria-label="Reiniciar conversa"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition"
                aria-label="Fechar assistente"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Área de Mensagens do Chat */}
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-black/40 scrollbar-thin">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div className="flex items-end gap-2 max-w-[90%]">
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0 mb-1">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`p-4 rounded-3xl text-sm sm:text-base leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-br-none shadow-md'
                        : 'bg-[#131926] border border-white/15 text-slate-100 rounded-bl-none shadow-lg'
                    }`}
                  >
                    {renderFormattedText(msg.content)}

                    {/* Botão de copiar resposta da IA */}
                    {msg.role === 'assistant' && msg.id !== 'welcome' && (
                      <div className="mt-2.5 pt-2 border-t border-white/10 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleCopyText(msg.id, msg.content)}
                          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-300 font-semibold transition"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400">Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copiar texto</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Animação de "Pensando..." com bolinhas pulsantes */}
            {isLoading && (
              <div className="flex items-end gap-2 max-w-[90%]">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0 mb-1">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-3xl bg-[#131926] border border-white/15 rounded-bl-none shadow-md flex items-center gap-2">
                  <span className="text-sm font-semibold text-amber-300">
                    Robô da Vitrine pensando
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}

            {/* Sugestões de Perguntas Rápidas (Apenas quando no início da conversa) */}
            {messages.length === 1 && !isLoading && (
              <div className="pt-2 space-y-2">
                <p className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Perguntas Frequentes (Toque para perguntar):
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {SUGGESTED_QUESTIONS.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSend(q.replace(/^[^\s]+\s/, ''))}
                      className="text-left px-3.5 py-2.5 rounded-2xl bg-white/5 hover:bg-amber-500/15 border border-white/10 hover:border-amber-500/30 text-xs sm:text-sm font-semibold text-slate-200 hover:text-amber-200 transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Campo de Entrada de Texto Estilo ChatGPT */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 sm:p-4 bg-[#0e131f] border-t border-white/15 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Pergunte qualquer coisa sobre o app ou peça ajuda..."
              className="flex-1 bg-black/50 border border-white/20 rounded-2xl px-4 py-3 text-sm sm:text-base text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 min-h-[48px] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="w-12 h-12 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 disabled:opacity-30 hover:brightness-110 active:scale-95 transition shadow-lg min-h-[48px]"
              aria-label="Enviar mensagem"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>

        </div>
      )}
    </>
  );
}
