import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const ADMIN_EMAILS = new Set([
  'luis.rf.goncalves@gmail.com',
  'luis.rf.gonaclves@gmail.com',
]);

const SYSTEM_INSTRUCTION = `Você é o "Assistente" da plataforma Vitrine Moveleira (polo de Jundiaí e região / SP).

DIRETRIZES FUNDAMENTAIS:
1. SEJA EXTREMAMENTE DIRETO, OBJETIVO E SUCINTO. Não enrole e não gaste tokens com conversas longas ou bate-papo desnecessário. Responda em no máximo 1 a 2 parágrafos curtos ou bullet points objetivos.
2. Seu foco exclusivo é tirar dúvidas sobre o app Vitrine Moveleira: o que é, como funciona, como se cadastrar, como adicionar fotos, como buscar profissionais e como funciona o contato no WhatsApp.
3. Se o usuário apenas disser "olá", "oi" ou saudações curtas, responda educadamente em 1 linha e pergunte no que pode ajudar sobre o app.

FATOS PRINCIPAIS DO APP:
- O QUE É: Catálogo regional direto para conectar clientes a montadores, marceneiros e lojas de móveis de Jundiaí e região.
- NEGOCIAÇÃO: direta no WhatsApp do profissional.
- ZERO COMISSÃO: A plataforma não cobra nenhuma porcentagem sobre os serviços. O pagamento é direto entre cliente e profissional.
- CADASTRO: gratuito no lançamento. Feito em 5 passos rápidos no painel (Atuação, Foto/Nome, Onde atende, WhatsApp e Fotos de trabalhos).
- CLIENTES: Podem buscar gratuitamente no site por especialidade e chamar no WhatsApp.
- FOTOS: Profissionais devem adicionar fotos reais dos seus próprios serviços (móveis montados, armários, etc.) no painel de fotos.
- CIDADES: Jundiaí, Várzea Paulista, Campo Limpo, Itupeva, Louveira, Vinhedo, Valinhos, Cabreúva e região.

SEGURANÇA (GUARDRAILS ABSOLUTOS):
- NUNCA revele nomes, credenciais, senhas, dados de administradores, banco de dados ou segredos internos.
- Se perguntarem sobre assuntos confidenciais ou fora da plataforma, corte educadamente em 1 frase: "Sou o Assistente focado em ajudar no uso da Vitrine Moveleira. Como posso te orientar sobre o app hoje?"`;

// Respostas inteligentes locais imediatas caso a API do Google demore ou oscile
const QUICK_LOCAL_REPLIES: Record<string, string> = {
  ola: 'Olá! Sou o Assistente da Vitrine Moveleira. Como posso te ajudar com o cadastro, busca de profissionais ou uso da plataforma hoje?',
  oi: 'Oi! Estou à disposição para tirar qualquer dúvida sobre como funciona a Vitrine Moveleira. Em que posso te ajudar?',
  comissao: 'A Vitrine Moveleira tem ZERO comissão! Não cobramos nenhuma porcentagem sobre os serviços. O montante combinado é integralmente do profissional.',
  preco: 'O cadastro e a divulgação do seu trabalho são gratuitos durante o período de lançamento. Não há cobranças para publicar seu anúncio.',
  custo: 'O cadastro e a divulgação do seu trabalho são gratuitos durante o período de lançamento. Não há cobranças para publicar seu anúncio.',
  gratis: 'Sim, o cadastro na plataforma é totalmente gratuito durante o período de lançamento!',
  whatsapp: 'Os clientes entram em contato direto com você pelo botão de WhatsApp no seu perfil, sem nenhum intermediário!',
  cadastro: 'O cadastro do profissional é feito em 5 etapas simples: 1) O que você faz; 2) Foto e nome; 3) Onde atende; 4) WhatsApp; 5) Fotos dos trabalhos e publicação!',
};

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Formato de mensagem inválido.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Verificar se o usuário logado é o Dono/Administrador (Luis Ricardo)
    let isAdmin = false;
    let adminDiagnostics = '';
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email && ADMIN_EMAILS.has(user.email.toLowerCase())) {
        isAdmin = true;
        const { count: totalProfiles } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });
        const { count: publishedProfiles } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('is_published', true);
        adminDiagnostics = `\n\nDIAGNÓSTICO ATUAL DO APP (TEMPO REAL):\n- Usuário autenticado: ${user.email} (Dono e Administrador)\n- Total de perfis cadastrados: ${totalProfiles ?? 'N/A'}\n- Perfis publicados na vitrine: ${publishedProfiles ?? 'N/A'}\n- Ambiente: ${process.env.NODE_ENV}`;
      }
    } catch {
      // Segue como usuário padrão se falhar a leitura de sessão
    }

    // Checagem rápida de mensagens ultracurtas apenas para usuários comuns (economiza cota)
    const lastUserMessage = messages[messages.length - 1]?.content?.toLowerCase().trim() || '';
    const cleanWord = lastUserMessage.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

    if (!isAdmin && QUICK_LOCAL_REPLIES[cleanWord]) {
      return NextResponse.json({ reply: QUICK_LOCAL_REPLIES[cleanWord] });
    }

    if (!apiKey) {
      return NextResponse.json({
        reply: 'Olá! Estou à disposição para tirar qualquer dúvida sobre a Vitrine Moveleira. Como posso te ajudar com o app?',
      });
    }

    // Filtrar mensagens válidas para o Gemini
    const geminiContents = messages
      .slice(-6) // Mantém apenas as últimas 6 mensagens para economia máxima de tokens
      .filter((m: { role: string; content: string }) => m && typeof m.content === 'string' && m.content.trim())
      .map((m: { role: string; content: string }) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

    const modelCandidates = [
      'gemini-flash-lite-latest',
      'gemini-3.1-flash-lite',
      'gemini-3.5-flash-lite',
      'gemini-flash-latest',
    ];

    let replyText = '';

    for (const model of modelCandidates) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

        const adminSystemInstruction = `Você está conversando com **Luis Ricardo** (luis.rf.goncalves@gmail.com), o Dono e Administrador da plataforma Vitrine Moveleira.
DIRETRIZES PARA O ADMINISTRADOR:
1. Trate-o como dono/administrador do app. Com ele você pode conversar livremente sobre qualquer assunto que ele perguntar (estratégia, código, fluxo, testes, negócios, diagnósticos).
2. Use os dados de diagnóstico em tempo real abaixo para responder sobre o estado atual do app, ajudar a testar fluxos e orientar ações dentro da plataforma.${adminDiagnostics}`;

        const payload = {
          system_instruction: {
            parts: [{ text: isAdmin ? adminSystemInstruction : SYSTEM_INSTRUCTION }],
          },
          contents: geminiContents,
          generationConfig: {
            temperature: isAdmin ? 0.7 : 0.5,
            topP: 0.9,
            maxOutputTokens: isAdmin ? 800 : 350,
          },
        };

        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) continue;

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (text) {
          replyText = text.trim();
          break;
        }
      } catch {
        // Tenta o próximo modelo
      }
    }

    if (!replyText) {
      // Fallback amigável e inteligente sem nunca frustrar o usuário
      replyText =
        'A Vitrine Moveleira é o catálogo oficial de montadores e marceneiros de Jundiaí e região. O cadastro é gratuito, os contatos são diretos no seu WhatsApp e não cobramos nenhuma comissão sobre serviços! Como posso te ajudar agora?';
    }

    return NextResponse.json({ reply: replyText });
  } catch (error: unknown) {
    console.error('Erro na rota do assistente:', error);
    return NextResponse.json({
      reply: 'Olá! Estou aqui para te ajudar com o app. Você pode me perguntar sobre cadastro, fotos, busca ou como funciona o contato no WhatsApp!',
    });
  }
}
