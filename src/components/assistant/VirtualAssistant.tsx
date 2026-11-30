'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  Bot,
  Check,
  Copy,
  MessageSquare,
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
    'Olá! Sou o seu **Assistente da Vitrine Moveleira** ✨\n\nEstou aqui para tirar qualquer dúvida sobre o app, seu cadastro, fotos e como funciona o contato no WhatsApp.\n\nComo posso te ajudar agora?',
};

export function VirtualAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Rolagem suave para a última mensagem
  useEffect(() => {
    if (isOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  // Foco no campo ao abrir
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

      if (data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: data.reply,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content:
              'Como posso te orientar sobre seu cadastro, fotos ou busca de profissionais na Vitrine Moveleira?',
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
            'A Vitrine Moveleira é o catálogo oficial de montadores e marceneiros de Jundiaí e região. O cadastro é gratuito e os contatos são diretos no seu WhatsApp! Como posso te ajudar?',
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

  // Renderizador limpo de texto com negritos e marcadores
  const renderFormattedText = (content: string) => {
    const lines = content.split('\n');

    return (
      <div className="space-y-1.5 text-sm sm:text-base leading-relaxed">
        {lines.map((line, lIdx) => {
          if (!line.trim()) {
            return <div key={lIdx} className="h-1" />;
          }

          const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');
          const lineText = isBullet ? line.trim().substring(2) : line;

          const parts = lineText.split(/(\*\*.*?\*\*)/g);

          const formattedLine = parts.map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={pIdx} className="font-black text-amber-200">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            return part;
          });

          if (isBullet) {
            return (
              <div key={lIdx} className="flex items-start gap-2 pl-1.5">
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
      {/* Botão Flutuante com Ícone Desconstruído e Efeito de Movimento (Pulse / Float) */}
      {!isOpen && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[999]">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Abrir Assistente da Vitrine"
            className="group relative flex items-center gap-2.5 px-4 sm:px-5 py-3 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white font-black shadow-[0_10px_35px_rgba(245,158,11,0.5)] hover:shadow-[0_14px_45px_rgba(245,158,11,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 border border-amber-300/40"
          >
            {/* Ícone Desconstruído com Animação Flutuante */}
            <div className="relative w-8 h-8 rounded-full bg-black/30 flex items-center justify-center shrink-0 border border-white/25 shadow-inner">
              <Sparkles className="w-4 h-4 text-amber-200 animate-spin [animation-duration:8s]" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#090d16] animate-ping opacity-75" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#090d16]" />
            </div>

            <span className="text-sm font-black tracking-wide text-white">
              Assistente
            </span>
          </button>
        </div>
      )}

      {/* Janela do Chat Limpa, Sem Poluição Visual */}
      {isOpen && (
        <div className="fixed inset-x-2 bottom-20 lg:inset-x-auto lg:bottom-6 lg:right-6 lg:w-[420px] max-h-[82vh] h-[580px] z-[999] flex flex-col bg-[#0b0f19] rounded-3xl border-2 border-amber-500/30 shadow-[0_20px_70px_rgba(0,0,0,0.95)] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          
          {/* Barra Superior Limpa e Organizada */}
          <div className="px-5 py-4 bg-[#111724] border-b border-white/10 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
                <Sparkles className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="font-black text-white text-base leading-tight">
                  Assistente
                </h3>
                <p className="text-xs text-slate-300">
                  Tire suas dúvidas
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetChat}
                title="Limpar conversa"
                className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition"
                aria-label="Reiniciar conversa"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center transition"
                aria-label="Fechar assistente"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Área Central de Conversa Fluida */}
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3.5 bg-black/40 scrollbar-thin">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] p-3.5 sm:p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-br-none shadow-md'
                      : 'bg-[#141b29] border border-white/10 text-slate-100 rounded-bl-none shadow-md'
                  }`}
                >
                  {renderFormattedText(msg.content)}

                  {msg.role === 'assistant' && msg.id !== 'welcome' && (
                    <div className="mt-2 pt-1.5 border-t border-white/10 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCopyText(msg.id, msg.content)}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-amber-300 font-semibold transition"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Animação de Pensando com Bolinhas */}
            {isLoading && (
              <div className="flex items-start">
                <div className="p-3.5 rounded-2xl bg-[#141b29] border border-white/10 rounded-bl-none shadow-md flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-300">
                    Digitando
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Campo de Entrada de Texto Direto e Limpo */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-[#0d121c] border-t border-white/10 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Digite sua dúvida sobre o app..."
              className="flex-1 bg-black/40 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 min-h-[44px] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="w-11 h-11 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 disabled:opacity-30 hover:brightness-110 active:scale-95 transition shadow-md min-h-[44px]"
              aria-label="Enviar mensagem"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </>
  );
}
