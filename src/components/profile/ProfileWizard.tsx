'use client';

import { useState, useEffect, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CATEGORIES_CATALOG,
  type ProfessionalProfileInput,
} from '@/lib/profile/schemas';
import {
  saveProfessionalProfile,
  togglePublishProfile,
  uploadAvatarAction,
  deleteOwnProfile,
} from '@/lib/profile/actions';
import { resendConfirmationEmail } from '@/lib/auth/actions';
import { validateClientImageFile } from '@/lib/storage/clientImage';
import { ImageCropperModal } from '@/components/ui/ImageCropperModal';
import {
  User,
  Sparkles,
  MapPin,
  Phone,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Camera,
  Eye,
  ArrowRight,
  ArrowLeft,
  Globe,
  HelpCircle,
  Edit3,
  ExternalLink,
  CheckCheck,
  Mail,
  MailCheck,
  Wrench,
  Images,
  Send,
  Copy,
  Check,
  Building,
} from 'lucide-react';

interface Props {
  initialProfile?: {
    id?: string;
    is_published?: boolean;
    display_name?: string;
    bio?: string;
    city?: string;
    state?: string;
    whatsapp?: string;
    is_whatsapp_public?: boolean;
    phone?: string;
    is_phone_public?: boolean;
    avatar_url?: string;
    slug?: string;
    profile_specialties?: { specialty_id: string }[];
    service_regions?: { neighborhoods?: string[] }[];
  } | null;
  userEmail?: string;
  isEmailConfirmed: boolean;
}

// Cidades populares do polo de Jundiaí para seleção em 1 clique
const QUICK_CITIES = [
  'Jundiaí',
const REGION_CITIES_NEIGHBORHOODS: Record<string, string[]> = {
  'Jundiaí': ['Toda a cidade', 'Centro', 'Vila Arens', 'Eloy Chaves', 'Retiro', 'Ponte São João', 'Medeiros', 'Anhangabaú', 'Vila Hortolândia', 'Vila Rami', 'Jardim Samambaia', 'Malota', 'Caxambu', 'Agapeama', 'Engordadouro', 'Fazenda Grande'],
  'Várzea Paulista': ['Toda a cidade', 'Centro', 'Jardim Paulista', 'Jardim Promeca', 'Vila Marajó', 'Jardim América', 'Jardim Buriti', 'Cidade Nova II'],
  'Campo Limpo Paulista': ['Toda a cidade', 'Centro', 'Botujuru', 'Jardim América', 'Vila Cardoso', 'São José', 'Jardim Marsola'],
  'Itupeva': ['Toda a cidade', 'Centro', 'Jardim Alegria', 'Parque das Laranjeiras', 'Monte Serrat', 'Cafezal', 'Chácaras'],
  'Louveira': ['Toda a cidade', 'Centro', 'Santo Antônio', 'Jardim Esmeralda', 'Burck', 'Monterrey'],
  'Vinhedo': ['Toda a cidade', 'Centro', 'Capela', 'Nova Vinhedo', 'Aquário', 'Marambaia', 'São Matheus'],
  'Valinhos': ['Toda a cidade', 'Centro', 'Vila Santana', 'Jardim Paraíso', 'Parque Portugal', 'Country Club'],
  'Cabreúva': ['Toda a cidade', 'Centro', 'Jacaré', 'Pinhal', 'Bonfim', 'Vilarejo'],
  'Itatiba': ['Toda a cidade', 'Centro', 'Jardim de Lucca', 'Vila Cassaro', 'San Francisco', 'Parque da Colina'],
  'Jarinu': ['Toda a cidade', 'Centro', 'Maracanã', 'Campo Largo', 'Primavera'],
  'Cajamar': ['Toda a cidade', 'Centro', 'Jordanésia', 'Polvilho'],
};

const REGION_CITY_LIST = Object.keys(REGION_CITIES_NEIGHBORHOODS);

// Subnichos e especialidades detalhadas do setor moveleiro
const EXTRA_SUBNICHES = [
  'Montagem de Móveis Novos',
  'Desmontagem e Remontagem (Mudança)',
  'Reparos e Consertos de Móveis',
  'Troca de Dobradiças e Corrediças',
  'Regulagem de Portas e Gavetas',
  'Instalação de Fita e Perfil de LED',
  'Instalação de Painel de TV e Suportes',
  'Cozinhas Planejadas e Moduladas',
  'Guarda-Roupas e Closets',
  'Móveis Corporativos / Escritório',
  'Móveis Sob Medida em MDF',
  'Restauração e Reforma de Móveis',
  'Cortes, Ajustes e Recortes para Cooktop/Pia',
  'Instalação de Puxadores e Fechaduras',
];

// Modelos prontos de apresentação para ajudar o profissional
const BIO_TEMPLATES = [
  {
    title: '🔨 Montador de Móveis Prático',
    text: 'Atuo com montagem e desmontagem de móveis planejados, modulados e convencionais em Jundiaí e região. Tenho ferramentas próprias de qualidade, prezo por pontualidade, cuidado com a sua casa e fino acabamento.',
  },
  {
    title: '🪚 Marcenaria Sob Medida',
    text: 'Marceneiro com ampla experiência em móveis sob medida, cozinhas, painéis e dormitórios. Trabalho com MDF e ferragens de primeira linha, garantindo durabilidade, projeto personalizado e entrega no prazo combinado.',
  },
  {
    title: '🔧 Reparos, Ajustes e Reformas',
    text: 'Especialista em manutenção de móveis, regulagem de portas, troca de corrediças, dobradiças, pistões e ajustes em geral. Atendimento ágil e cuidadoso com valores justos em toda a região.',
  },
];

export function ProfileWizard({ initialProfile, userEmail, isEmailConfirmed }: Props) {
  const hasExistingProfile = !!initialProfile?.id;
  const [isEditMode, setIsEditMode] = useState(!hasExistingProfile);
  const [currentStep, setCurrentStep] = useState(hasExistingProfile ? 5 : 1);
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState('');
  const [serverSuccess, setServerSuccess] = useState('');
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [resendEmailSuccess, setResendEmailSuccess] = useState('');

  // Form states
  const [profileId, setProfileId] = useState<string | undefined>(initialProfile?.id);
  const [isPublished, setIsPublished] = useState<boolean>(initialProfile?.is_published ?? false);
  const [displayName, setDisplayName] = useState<string>(initialProfile?.display_name ?? '');
  const [bio, setBio] = useState<string>(initialProfile?.bio ?? '');
  const [city, setCity] = useState<string>(initialProfile?.city ?? 'Jundiaí');
  const [state, setState] = useState<string>(initialProfile?.state ?? 'SP');
  const [neighborhoodsInput, setNeighborhoodsInput] = useState<string>(
    initialProfile?.service_regions?.[0]?.neighborhoods?.join(', ') ?? ''
  );
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>(
    initialProfile?.profile_specialties?.map((s) => s.specialty_id) ?? []
  );
  const [selectedSubniches, setSelectedSubniches] = useState<string[]>([]);
  const [customSubnicheInput, setCustomSubnicheInput] = useState<string>('');

  const toggleSubniche = (item: string) => {
    setSelectedSubniches((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const addCustomSubniche = () => {
    const val = customSubnicheInput.trim();
    if (!val) return;
    if (!selectedSubniches.includes(val)) {
      setSelectedSubniches((prev) => [...prev, val]);
    }
    setCustomSubnicheInput('');
  };

  const validateWhatsappNumber = (raw: string): string | null => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 11) {
      return 'Informe um WhatsApp válido com DDD (10 ou 11 dígitos). Ex: (11) 99999-9999';
    }
    if (/^(\d)\1+$/.test(digits)) {
      return 'Número de WhatsApp inválido (dígitos repetidos).';
    }
    const ddd = parseInt(digits.slice(0, 2), 10);
    if (ddd < 11 || ddd > 99) {
      return 'DDD inválido no número de WhatsApp.';
    }
    if (digits.length === 11 && digits[2] !== '9') {
      return 'Celular com 11 dígitos deve começar com 9 após o DDD.';
    }
    return null;
  };

  const validateCityNeighborhoods = (selectedCity: string, rawNeighborhoods: string): string | null => {
    if (!selectedCity.trim()) return 'Informe a sua cidade base.';
    const list = rawNeighborhoods
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (list.length === 0) return 'Informe pelo menos um bairro ou região atendida.';

    const generic = new Set(['toda a cidade', 'centro', 'cidades vizinhas']);
    const cityNorm = selectedCity.trim().toLowerCase();
    const matchedCityKey = REGION_CITY_LIST.find((c) => c.toLowerCase() === cityNorm);

    if (matchedCityKey) {
      const validForCity = new Set(
        REGION_CITIES_NEIGHBORHOODS[matchedCityKey].map((n) => n.toLowerCase())
      );
      for (const item of list) {
        const itemNorm = item.toLowerCase();
        if (generic.has(itemNorm) || validForCity.has(itemNorm)) continue;
        // Verificar se esse bairro pertence a outra cidade do catálogo
        const otherCity = REGION_CITY_LIST.find(
          (c) =>
            c !== matchedCityKey &&
            REGION_CITIES_NEIGHBORHOODS[c].some((n) => n.toLowerCase() === itemNorm)
        );
        if (otherCity) {
          return `O bairro "${item}" pertence a ${otherCity}, não a ${matchedCityKey}. Corrija a cidade ou remova esse bairro.`;
        }
      }
    }
    return null;
  };
  const [whatsapp, setWhatsapp] = useState<string>(initialProfile?.whatsapp ?? '');
  const isWhatsappPublic = true;
  const [phone, setPhone] = useState<string>(initialProfile?.phone ?? '');
  const [isPhonePublic, setIsPhonePublic] = useState<boolean>(initialProfile?.is_phone_public ?? false);
  const [avatarUrl, setAvatarUrl] = useState<string>(initialProfile?.avatar_url ?? '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [cropperRawSrc, setCropperRawSrc] = useState<string | null>(null);
  const [cropperFileName, setCropperFileName] = useState('avatar.webp');
  const [profileSlug, setProfileSlug] = useState<string>(initialProfile?.slug ?? '');
  const [copiedBioIndex, setCopiedBioIndex] = useState<number | null>(null);

  useEffect(() => {
    if (initialProfile?.avatar_url && !avatarUrl) {
      setAvatarUrl(initialProfile.avatar_url);
    }
  }, [initialProfile?.avatar_url, avatarUrl]);

  // 5 Etapas Intuitivas e Claras
  const steps = [
    { number: 1, title: 'O que você faz?', icon: Wrench, short: 'Atuação' },
    { number: 2, title: 'Sua foto e nome', icon: User, short: 'Identidade' },
    { number: 3, title: 'Onde você atende?', icon: MapPin, short: 'Região' },
    { number: 4, title: 'Seu WhatsApp', icon: Phone, short: 'Contato' },
    { number: 5, title: 'Fotos e Publicar', icon: Images, short: 'Publicar' },
  ];

  // Critérios para publicação
  const publishReady =
    !!avatarUrl &&
    displayName.trim().length >= 3 &&
    bio.trim().length >= 80 &&
    selectedSpecialties.length >= 1 &&
    city.trim().length >= 2 &&
    state.trim().length === 2 &&
    neighborhoodsInput.trim().length > 0 &&
    whatsapp.trim().length >= 10;

  // Imagem de Perfil
  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    e.target.value = '';
    setServerError('');
    setServerSuccess('');

    const validation = validateClientImageFile(rawFile, 15 * 1024 * 1024);
    if (!validation.valid) {
      setServerError(validation.error || 'Arquivo inválido.');
      return;
    }

    setCropperFileName(rawFile.name);
    const reader = new FileReader();
    reader.onload = () => {
      setCropperRawSrc(reader.result as string);
    };
    reader.readAsDataURL(rawFile);
  }

  async function handleConfirmCrop(croppedFile: File) {
    setCropperRawSrc(null);
    setUploadingAvatar(true);
    setServerError('');
    setServerSuccess('');
    try {
      const fd = new FormData();
      fd.append('file', croppedFile);
      const res = await uploadAvatarAction(fd);
      if ('error' in res) {
        setServerError(res.error);
      } else if (res.data?.publicUrl) {
        setAvatarUrl(res.data.publicUrl);
        setServerSuccess('✅ Foto atualizada com sucesso!');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao processar foto.';
      setServerError(msg);
    } finally {
      setUploadingAvatar(false);
    }
  }

  function toggleSpecialty(id: string) {
    setSelectedSpecialties((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function selectCategory(catId: string) {
    const category = CATEGORIES_CATALOG.find((c) => c.id === catId);
    if (!category) return;

    const catSpecIds = category.specialties.map((s) => s.id);
    const hasAnyFromCat = catSpecIds.some((id) => selectedSpecialties.includes(id));

    if (hasAnyFromCat) {
      setSelectedSpecialties((prev) => prev.filter((id) => !catSpecIds.includes(id)));
    } else {
      const toAdd = catSpecIds.slice(0, 3);
      setSelectedSpecialties((prev) => Array.from(new Set([...prev, ...toAdd])));
    }
  }

  function applyBioTemplate(text: string, index: number) {
    setBio(text);
    setCopiedBioIndex(index);
    setTimeout(() => setCopiedBioIndex(null), 2500);
  }

  function addQuickNeighborhood(name: string) {
    const current = neighborhoodsInput
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean);
    if (!current.includes(name)) {
      current.push(name);
      setNeighborhoodsInput(current.join(', '));
    }
  }

  async function doSave(): Promise<string | null> {
    const neighborhoods = neighborhoodsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: ProfessionalProfileInput = {
      id: profileId,
      displayName,
      bio,
      city,
      state: state.toUpperCase(),
      neighborhoods,
      specialtyIds: selectedSpecialties,
      whatsapp,
      isWhatsappPublic,
      phone,
      isPhonePublic,
      avatarUrl,
    };

    const res = await saveProfessionalProfile(payload);
    if ('error' in res) {
      setServerError(res.error);
      return null;
    }
    if (res.data?.id) {
      setProfileId(res.data.id);
      if (res.data.slug) setProfileSlug(res.data.slug);
      return res.data.id;
    }
    return profileId ?? null;
  }

  async function handleSendConfirmationEmail() {
    if (!userEmail) {
      setServerError('E-mail não identificado.');
      return;
    }
    setResendingEmail(true);
    setResendEmailSuccess('');
    try {
      const res = await resendConfirmationEmail(userEmail);
      if ('error' in res) {
        setServerError(res.error);
      } else {
        setResendEmailSuccess(res.message || 'Link enviado para o seu e-mail!');
      }
    } finally {
      setResendingEmail(false);
    }
  }

  function handleSaveDraft() {
    setServerError('');
    setServerSuccess('');
    startTransition(async () => {
      const id = await doSave();
      if (id) setServerSuccess('✅ Dados salvos com sucesso!');
    });
  }

  function handleTogglePublish(targetState: boolean) {
    setServerError('');
    setServerSuccess('');

    startTransition(async () => {
      if (targetState) {
        if (!avatarUrl) {
          setServerError('Adicione uma foto de perfil ou logotipo na Etapa 2.');
          setCurrentStep(2);
          return;
        }
        if (!displayName || displayName.trim().length < 3) {
          setServerError('Informe seu nome profissional com pelo menos 3 letras na Etapa 2.');
          setCurrentStep(2);
          return;
        }
        if (!bio || bio.trim().length < 80) {
          setServerError(`Sua apresentação precisa de pelo menos 80 caracteres (você tem ${bio.trim().length}). Você pode usar um dos modelos prontos na Etapa 2!`);
          setCurrentStep(2);
          return;
        }
        if (selectedSpecialties.length === 0) {
          setServerError('Selecione pelo menos um tipo de trabalho na Etapa 1.');
          setCurrentStep(1);
          return;
        }
        if (!city || !state || state.length !== 2) {
          setServerError('Informe sua cidade e estado na Etapa 3.');
          setCurrentStep(3);
          return;
        }
        const cityErr = validateCityNeighborhoods(city, neighborhoodsInput);
        if (cityErr) {
          setServerError(cityErr);
          setCurrentStep(3);
          return;
        }
        const whatsErr = validateWhatsappNumber(whatsapp);
        if (whatsErr) {
          setServerError(whatsErr);
          setCurrentStep(4);
          return;
        }
      }

      const savedId = await doSave();
      if (!savedId) return;

      const res = await togglePublishProfile(savedId, targetState, avatarUrl);
      if ('error' in res) {
        setServerError(res.error);
      } else {
        setIsPublished(targetState);
        if (targetState) {
          setIsEditMode(false);
          setServerSuccess('🎉 Parabéns! Seu perfil foi publicado e já está visível para os clientes de toda a região!');
        } else {
          setServerSuccess('Perfil pausado como rascunho. Ele não está mais visível no catálogo.');
        }
      }
    });
  }

  // ─── MODO VISUALIZAÇÃO: PERFIL JÁ EXISTE ─────────────────────────────────────
  if (hasExistingProfile && !isEditMode) {
    return (
      <div className="space-y-6">
        {/* Banner de Status Superior */}
        <div
          className={`rounded-3xl p-6 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl ${
            isPublished
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-amber-500/40 bg-amber-500/10'
          }`}
        >
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                isPublished ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
              }`}
            >
              {isPublished ? <CheckCheck className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
            </div>
            <div>
              <h3 className={`text-xl font-black ${isPublished ? 'text-emerald-300' : 'text-amber-300'}`}>
                {isPublished ? 'Seu Anúncio Está Ativo e Visível!' : 'Anúncio Salvo como Rascunho'}
              </h3>
              <p className="text-sm text-slate-200 mt-0.5">
                {isPublished
                  ? 'Clientes já podem encontrar seu perfil e falar direto no seu WhatsApp.'
                  : 'Seu perfil ainda não aparece nas buscas. Clique em "Editar" para publicar.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {isPublished && profileSlug && (
              <a
                href={`/profissionais/${profileSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-sky-500/20 text-sky-300 text-sm font-extrabold border border-sky-500/40 hover:bg-sky-500/30 transition min-h-[48px]"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Ver Como Visitante</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setIsEditMode(true);
                setServerError('');
                setServerSuccess('');
              }}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm font-black shadow-lg hover:brightness-110 transition min-h-[48px]"
            >
              <Edit3 className="w-4 h-4" />
              <span>Editar Meus Dados</span>
            </button>
          </div>
        </div>

        {/* Alertas */}
        {serverError && (
          <div className="p-5 rounded-2xl bg-red-500/15 border border-red-500/40 text-red-200 text-base font-medium flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-red-400 shrink-0" />
            <p>{serverError}</p>
          </div>
        )}
        {serverSuccess && (
          <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-base font-medium flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <p>{serverSuccess}</p>
          </div>
        )}

        {/* Resumo do Perfil Estilo Cartão Profissional */}
        <div className="rounded-3xl p-6 sm:p-8 bg-[#101622]/95 border border-white/15 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="text-xl font-black text-white">Como seu anúncio aparece na Vitrine:</h2>
            <span
              className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                isPublished
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
              }`}
            >
              {isPublished ? '● Publicado' : '○ Em Rascunho'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-6 rounded-2xl bg-black/40 border border-white/10">
            <div className="relative w-28 h-28 rounded-2xl overflow-hidden bg-white/10 border-2 border-amber-500/40 shrink-0 shadow-xl">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-amber-400 font-black text-3xl">
                  {displayName.charAt(0) || 'P'}
                </div>
              )}
            </div>

            <div className="space-y-2 text-center sm:text-left flex-1">
              <h3 className="text-2xl sm:text-3xl font-black text-white">{displayName || 'Nome Profissional'}</h3>
              <p className="text-base text-amber-400 font-bold flex items-center justify-center sm:justify-start gap-1.5">
                <MapPin className="w-5 h-5 shrink-0" />
                <span>{city} • {state}</span>
              </p>
              {whatsapp && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold text-sm border border-emerald-500/30">
                  <Globe className="w-4 h-4 text-emerald-400" />
                  <span>WhatsApp: {whatsapp}</span>
                </div>
              )}
            </div>
          </div>

          {bio && (
            <div className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-2">
              <p className="text-xs font-black uppercase tracking-wider text-amber-400">Sua Apresentação (Bio)</p>
              <p className="text-base text-slate-200 leading-relaxed whitespace-pre-wrap">{bio}</p>
            </div>
          )}

          {selectedSpecialties.length > 0 && (
            <div className="p-6 rounded-2xl bg-black/30 border border-white/10 space-y-3">
              <p className="text-xs font-black uppercase tracking-wider text-amber-400">
                Especialidades Atendidas ({selectedSpecialties.length})
              </p>
              <div className="flex flex-wrap gap-2.5">
                {CATEGORIES_CATALOG.flatMap((cat) => cat.specialties)
                  .filter((s) => selectedSpecialties.includes(s.id))
                  .map((s) => (
                    <span
                      key={s.id}
                      className="px-4 py-2 rounded-xl text-sm bg-amber-500/15 text-amber-200 border border-amber-500/30 font-bold"
                    >
                      ✓ {s.name}
                    </span>
                  ))}
              </div>
            </div>
          )}

          {/* Atalho para adicionar fotos reais */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-transparent border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-white text-base">Fotos de Apresentação</h4>
                <p className="text-sm text-slate-300">
                  Envie fotos reais dos seus serviços para os clientes verem a qualidade do seu trabalho.
                </p>
              </div>
            </div>
            <Link
              href="/painel/fotos"
              className="px-5 py-3 rounded-2xl bg-amber-500 text-black font-black text-sm hover:bg-amber-400 transition shrink-0 min-h-[46px] flex items-center"
            >
              Gerenciar Fotos
            </Link>
          </div>
        </div>

        {/* Rodapé de Ações */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              if (
                window.confirm(
                  'Tem certeza que deseja excluir seu anúncio definitivamente? Todos os dados, fotos e acessos serão removidos.'
                )
              ) {
                startTransition(async () => {
                  const res = await deleteOwnProfile();
                  if (res.success) {
                    window.location.reload();
                  } else {
                    setServerError(res.error || 'Erro ao excluir perfil.');
                  }
                });
              }
            }}
            className="px-5 py-3 rounded-2xl bg-red-600/15 text-red-400 border border-red-500/30 text-sm font-bold hover:bg-red-600/25 transition min-h-[48px]"
          >
            {isPending ? 'Processando...' : 'Excluir Meu Anúncio'}
          </button>

          {isPublished && (
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleTogglePublish(false)}
              className="px-6 py-3 rounded-2xl bg-amber-600/20 text-amber-300 border border-amber-500/30 text-sm font-bold hover:bg-amber-600/30 transition min-h-[48px]"
            >
              {isPending ? 'Atualizando...' : 'Pausar Anúncio (Despublicar)'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // ─── MODO EDIÇÃO / WIZARD GUIADO EM 5 ETAPAS ─────────────────────────────────
  return (
    <div className="space-y-8">
      {/* Stepper Superior Intuitivo com Números Grandes */}
      <div className="rounded-3xl p-6 sm:p-8 bg-[#101622]/95 border border-white/15 shadow-xl">
        {hasExistingProfile && (
          <button
            type="button"
            onClick={() => {
              setIsEditMode(false);
              setServerError('');
              setServerSuccess('');
            }}
            className="mb-5 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao resumo do perfil</span>
          </button>
        )}

        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2 scrollbar-none">
          {steps.map((st) => {
            const Icon = st.icon;
            const isActive = currentStep === st.number;
            const isPassed = currentStep > st.number;

            return (
              <button
                key={st.number}
                type="button"
                onClick={() => setCurrentStep(st.number)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition whitespace-nowrap min-h-[50px] ${
                  isActive
                    ? 'bg-amber-500/25 border-2 border-amber-500 text-white shadow-lg shadow-amber-500/20'
                    : isPassed
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                    : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black ${
                    isActive
                      ? 'bg-amber-500 text-black'
                      : isPassed
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {isPassed ? '✓' : st.number}
                </div>
                <div className="text-left">
                  <span className="block text-xs uppercase tracking-wider opacity-70">
                    Etapa {st.number}
                  </span>
                  <span className="block text-sm font-extrabold">{st.title}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Barra de Progresso Visual */}
        <div className="w-full bg-white/10 h-2.5 rounded-full mt-6 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 transition-all duration-300 rounded-full"
            style={{ width: `${(currentStep / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* Alertas */}
      {serverError && (
        <div className="p-5 rounded-2xl bg-red-500/15 border border-red-500/40 text-red-200 text-base font-semibold flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-red-400 shrink-0" />
          <p>{serverError}</p>
        </div>
      )}
      {serverSuccess && (
        <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-base font-semibold flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
          <p>{serverSuccess}</p>
        </div>
      )}

      {/* ETAPA 1: O QUE VOCÊ FAZ? */}
      {currentStep === 1 && (
        <div className="rounded-3xl p-6 sm:p-10 bg-[#101622]/95 border border-white/15 space-y-8 shadow-2xl">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Passo 1 de 5 • Obrigatório
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white mt-3">
              Qual é a sua profissão ou serviço principal?
            </h2>
            <p className="text-base text-slate-300 mt-2 leading-relaxed">
              Clique nos cards abaixo para selecionar o que você faz. Se você faz mais de uma coisa (ex: montagem e marcenaria), pode marcar várias!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CATEGORIES_CATALOG.map((cat) => {
              const catSpecIds = cat.specialties.map((s) => s.id);
              const isSelected = catSpecIds.some((id) => selectedSpecialties.includes(id));
              const selectedCount = catSpecIds.filter((id) => selectedSpecialties.includes(id)).length;

              return (
                <div
                  key={cat.id}
                  onClick={() => selectCategory(cat.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      selectCategory(cat.id);
                    }
                  }}
                  className={`p-6 rounded-3xl border-2 cursor-pointer transition-all duration-200 text-left space-y-3 ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500/15 shadow-[0_0_30px_rgba(245,158,11,0.25)] ring-2 ring-amber-500/40'
                      : 'border-white/10 hover:border-white/30 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-sm ${
                          isSelected ? 'bg-amber-500 text-black' : 'bg-white/10 text-transparent border border-white/20'
                        }`}
                      >
                        ✓
                      </div>
                      <h3 className="font-black text-white text-lg sm:text-xl">{cat.name}</h3>
                    </div>
                    {isSelected && (
                      <span className="px-3 py-1 rounded-xl bg-amber-500/30 text-amber-200 text-xs font-black">
                        {selectedCount} selecionada(s)
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">{cat.description}</p>
                </div>
              );
            })}
          </div>

          {/* Especialidades e Subnichos Detalhados + Campo Livre */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div>
              <h3 className="text-lg font-black text-white">
                Especialidades e Subnichos (Opcional)
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Marque os serviços específicos que você realiza (reparos, dobradiças, LED, etc.) ou adicione os seus abaixo:
              </p>
            </div>

            <div className="max-h-44 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EXTRA_SUBNICHES.map((sub) => {
                const active = selectedSubniches.includes(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleSubniche(sub)}
                    className={`px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-bold transition flex items-center gap-2 border ${
                      active
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] shrink-0 ${active ? 'bg-amber-500 text-black font-black' : 'bg-white/10 text-transparent'}`}>
                      ✓
                    </span>
                    <span className="truncate">{sub}</span>
                  </button>
                );
              })}
            </div>

            {/* Adicionar especialidade personalizada */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customSubnicheInput}
                onChange={(e) => setCustomSubnicheInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSubniche();
                  }
                }}
                placeholder="Outro serviço? Ex: Troca de pistão a gás, fita LED..."
                className="flex-1 bg-black/40 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400"
              />
              <button
                type="button"
                onClick={addCustomSubniche}
                className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs sm:text-sm font-black transition shrink-0"
              >
                + Adicionar
              </button>
            </div>

            {selectedSubniches.length > 0 && (
              <p className="text-xs text-emerald-400 font-semibold">
                ✓ {selectedSubniches.length} subnicho(s) selecionado(s): {selectedSubniches.join(', ')}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-white/10">
            <p className="text-sm font-semibold text-slate-400">
              {selectedSpecialties.length > 0 ? (
                <span className="text-emerald-400">
                  ✓ {selectedSpecialties.length} especialidade(s) marcada(s)
                </span>
              ) : (
                'Selecione pelo menos uma opção acima'
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                if (selectedSpecialties.length === 0) {
                  selectCategory(CATEGORIES_CATALOG[0].id);
                }
                setCurrentStep(2);
              }}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-base shadow-lg hover:brightness-110 transition flex items-center gap-2 min-h-[52px]"
            >
              <span>Avançar para Foto e Nome</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ETAPA 2: SUA FOTO E NOME */}
      {currentStep === 2 && (
        <div className="rounded-3xl p-6 sm:p-10 bg-[#101622]/95 border border-white/15 space-y-8 shadow-2xl">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Passo 2 de 5 • Identidade
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white mt-3">
              Sua Foto e Nome Profissional
            </h2>
            <p className="text-base text-slate-300 mt-2 leading-relaxed">
              Perfis com foto clara ou logotipo da sua marcenaria passam muito mais confiança para o cliente fechar serviço com você.
            </p>
          </div>

          {/* Upload de Foto */}
          <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-3xl bg-black/40 border border-white/15">
            <div className="relative w-32 h-32 rounded-3xl overflow-hidden bg-white/10 border-2 border-amber-500/40 flex items-center justify-center shrink-0 shadow-xl">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-14 h-14 text-slate-500" />
              )}
              {uploadingAvatar && (
                <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
                </div>
              )}
            </div>

            <div className="space-y-3 text-center sm:text-left flex-1">
              <label
                htmlFor="avatar-upload"
                className="cursor-pointer inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black text-base transition shadow-md min-h-[50px]"
              >
                <Camera className="w-5 h-5" />
                <span>{avatarUrl ? 'Trocar Minha Foto' : 'Tirar Foto ou Escolher da Galeria'}</span>
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/jpg"
                onChange={handleAvatarChange}
                disabled={uploadingAvatar}
                className="hidden"
              />
              <p className="text-sm text-slate-300">
                Pode ser sua foto segurando ferramentas ou o logo da sua empresa. Você poderá cortar e ajustar antes de salvar!
              </p>
            </div>
          </div>

          {/* Nome Profissional */}
          <div className="space-y-2">
            <label htmlFor="displayName" className="block text-base sm:text-lg font-black text-white">
              Nome do Profissional ou da Marcenaria <span className="text-amber-400">*</span>
            </label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ex: Carlos Montador de Móveis ou Marcenaria Silva"
              className="w-full bg-black/40 border-2 border-white/20 rounded-2xl px-5 py-4 text-white text-base sm:text-lg placeholder-slate-400 focus:outline-none focus:border-amber-500 min-h-[54px]"
            />
            <p className="text-xs sm:text-sm text-slate-400">
              Como você quer ser chamado pelos clientes nos orçamentos.
            </p>
          </div>

          {/* Bio com Modelos Prontos de 1 Clique */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label htmlFor="bio" className="block text-base sm:text-lg font-black text-white">
                Sua Apresentação (Bio) <span className="text-amber-400">*</span>
              </label>
              <span className={`text-sm font-bold ${bio.length >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {bio.length >= 80
                  ? '✅ Tamanho ideal atingido!'
                  : `Mínimo de 80 letras (faltam ${Math.max(0, 80 - bio.length)})`}
              </span>
            </div>

            {/* Caixa com Modelos Prontos */}
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
              <div className="flex items-center gap-2 text-amber-300 font-extrabold text-sm">
                <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
                <span>Sem ideia do que escrever? Clique em um modelo abaixo para preencher na hora:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {BIO_TEMPLATES.map((tmpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyBioTemplate(tmpl.text, idx)}
                    className="p-3 rounded-xl bg-white/5 hover:bg-amber-500/20 border border-white/10 hover:border-amber-500/40 text-left transition flex flex-col justify-between gap-2"
                  >
                    <span className="text-xs font-black text-white">{tmpl.title}</span>
                    <span className="text-[11px] text-amber-300 font-bold flex items-center gap-1">
                      {copiedBioIndex === idx ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Modelo Aplicado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Usar este texto</span>
                        </>
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Fale um pouco sobre sua experiência, cuidados e se tem ferramentas próprias..."
              className="w-full bg-black/40 border-2 border-white/20 rounded-2xl p-5 text-white text-base leading-relaxed placeholder-slate-400 focus:outline-none focus:border-amber-500 resize-none min-h-[120px]"
            />
          </div>

          {/* Especialidades e Subnichos Detalhados + Campo Livre */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div>
              <h3 className="text-lg font-black text-white">
                Especialidades e Subnichos (Opcional)
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Marque os serviços específicos que você realiza (reparos, dobradiças, LED, etc.) ou adicione os seus abaixo:
              </p>
            </div>

            <div className="max-h-44 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EXTRA_SUBNICHES.map((sub) => {
                const active = selectedSubniches.includes(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleSubniche(sub)}
                    className={`px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-bold transition flex items-center gap-2 border ${
                      active
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] shrink-0 ${active ? 'bg-amber-500 text-black font-black' : 'bg-white/10 text-transparent'}`}>
                      ✓
                    </span>
                    <span className="truncate">{sub}</span>
                  </button>
                );
              })}
            </div>

            {/* Adicionar especialidade personalizada */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customSubnicheInput}
                onChange={(e) => setCustomSubnicheInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSubniche();
                  }
                }}
                placeholder="Outro serviço? Ex: Troca de pistão a gás, fita LED..."
                className="flex-1 bg-black/40 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400"
              />
              <button
                type="button"
                onClick={addCustomSubniche}
                className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs sm:text-sm font-black transition shrink-0"
              >
                + Adicionar
              </button>
            </div>

            {selectedSubniches.length > 0 && (
              <p className="text-xs text-emerald-400 font-semibold">
                ✓ {selectedSubniches.length} subnicho(s) selecionado(s): {selectedSubniches.join(', ')}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-6 py-4 rounded-2xl border border-white/20 text-slate-300 text-base font-bold hover:bg-white/10 flex items-center gap-2 min-h-[52px]"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Voltar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                startTransition(async () => {
                  await doSave();
                  setCurrentStep(3);
                });
              }}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-base shadow-lg hover:brightness-110 transition flex items-center gap-2 min-h-[52px]"
            >
              {isPending && <Loader2 className="w-5 h-5 animate-spin" />}
              <span>Avançar para Onde Atende</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ETAPA 3: ONDE VOCÊ ATENDE? */}
      {currentStep === 3 && (
        <div className="rounded-3xl p-6 sm:p-10 bg-[#101622]/95 border border-white/15 space-y-8 shadow-2xl">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Passo 3 de 5 • Região
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white mt-3">
              Onde você presta serviços?
            </h2>
            <p className="text-base text-slate-300 mt-2 leading-relaxed">
              Informe a sua cidade base e os bairros ou cidades vizinhas onde você vai fazer orçamentos e atendimentos.
            </p>
          </div>

          {/* Seleção de Cidade Base: Lista rolável da região de Jundiaí + digitação livre */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-2">
                <label htmlFor="city-select" className="block text-sm font-bold text-slate-300">
                  Cidade Base (Região de Jundiaí):
                </label>
                <select
                  id="city-select"
                  value={REGION_CITY_LIST.includes(city) ? city : '__other__'}
                  onChange={(e) => {
                    if (e.target.value !== '__other__') {
                      setCity(e.target.value);
                    }
                  }}
                  className="w-full bg-black/60 border-2 border-white/20 rounded-2xl px-4 py-3.5 text-white text-base min-h-[50px]"
                >
                  {REGION_CITY_LIST.map((c) => (
                    <option key={c} value={c} className="bg-[#0b0f19] text-white">
                      {c}
                    </option>
                  ))}
                  <option value="__other__" className="bg-[#0b0f19] text-amber-300">
                    Outra cidade (digitar abaixo)...
                  </option>
                </select>
                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ou digite o nome da sua cidade..."
                  className="w-full bg-black/40 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="state" className="block text-sm font-bold text-slate-300">
                  Estado (UF):
                </label>
                <input
                  id="state"
                  type="text"
                  maxLength={2}
                  value={state}
                  onChange={(e) => setState(e.target.value.toUpperCase())}
                  className="w-full bg-black/40 border-2 border-white/20 rounded-2xl px-5 py-3.5 text-white text-base uppercase min-h-[50px]"
                />
              </div>
            </div>
          </div>

          {/* Bairros e Regiões Atendidas: Lista rolável da cidade + digitação livre */}
          <div className="space-y-3">
            <label htmlFor="neighborhoods" className="block text-base sm:text-lg font-black text-white">
              Bairros e Cidades Vizinhas que você atende:
            </label>
            <select
              aria-label="Selecionar bairro ou região"
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  addQuickNeighborhood(e.target.value);
                }
              }}
              className="w-full bg-black/60 border-2 border-white/20 rounded-2xl px-4 py-3 text-slate-200 text-sm min-h-[48px]"
            >
              <option value="" className="bg-[#0b0f19] text-slate-400">
                + Rolar e escolher bairro de {city || 'sua cidade'} (ou digite abaixo)...
              </option>
              {(REGION_CITIES_NEIGHBORHOODS[city] ?? ['Toda a cidade', 'Centro', 'Cidades vizinhas']).map((n) => (
                <option key={n} value={n} className="bg-[#0b0f19] text-white">
                  {n}
                </option>
              ))}
            </select>

            <input
              id="neighborhoods"
              type="text"
              value={neighborhoodsInput}
              onChange={(e) => setNeighborhoodsInput(e.target.value)}
              placeholder="Ex: Centro, Vila Arens, Eloy Chaves, Retiro, Itupeva..."
              className="w-full bg-black/40 border-2 border-white/20 rounded-2xl px-5 py-4 text-white text-base placeholder-slate-400 min-h-[52px]"
            />
          </div>

          {/* Especialidades e Subnichos Detalhados + Campo Livre */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div>
              <h3 className="text-lg font-black text-white">
                Especialidades e Subnichos (Opcional)
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Marque os serviços específicos que você realiza (reparos, dobradiças, LED, etc.) ou adicione os seus abaixo:
              </p>
            </div>

            <div className="max-h-44 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EXTRA_SUBNICHES.map((sub) => {
                const active = selectedSubniches.includes(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleSubniche(sub)}
                    className={`px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-bold transition flex items-center gap-2 border ${
                      active
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] shrink-0 ${active ? 'bg-amber-500 text-black font-black' : 'bg-white/10 text-transparent'}`}>
                      ✓
                    </span>
                    <span className="truncate">{sub}</span>
                  </button>
                );
              })}
            </div>

            {/* Adicionar especialidade personalizada */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customSubnicheInput}
                onChange={(e) => setCustomSubnicheInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSubniche();
                  }
                }}
                placeholder="Outro serviço? Ex: Troca de pistão a gás, fita LED..."
                className="flex-1 bg-black/40 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400"
              />
              <button
                type="button"
                onClick={addCustomSubniche}
                className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs sm:text-sm font-black transition shrink-0"
              >
                + Adicionar
              </button>
            </div>

            {selectedSubniches.length > 0 && (
              <p className="text-xs text-emerald-400 font-semibold">
                ✓ {selectedSubniches.length} subnicho(s) selecionado(s): {selectedSubniches.join(', ')}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="px-6 py-4 rounded-2xl border border-white/20 text-slate-300 text-base font-bold hover:bg-white/10 flex items-center gap-2 min-h-[52px]"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Voltar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                startTransition(async () => {
                  await doSave();
                  setCurrentStep(4);
                });
              }}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-base shadow-lg hover:brightness-110 transition flex items-center gap-2 min-h-[52px]"
            >
              {isPending && <Loader2 className="w-5 h-5 animate-spin" />}
              <span>Avançar para WhatsApp</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ETAPA 4: SEU WHATSAPP */}
      {currentStep === 4 && (
        <div className="rounded-3xl p-6 sm:p-10 bg-[#101622]/95 border border-white/15 space-y-8 shadow-2xl">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Passo 4 de 5 • Contato Direto
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white mt-3">
              Qual é o seu WhatsApp para orçamentos?
            </h2>
            <p className="text-base text-slate-300 mt-2 leading-relaxed">
              Os clientes vão clicar no seu perfil e falar diretamente com você pelo WhatsApp, sem nenhum intermediário.
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-black/40 border-2 border-emerald-500/30 space-y-4">
            <label htmlFor="whatsapp" className="block text-base sm:text-lg font-black text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-400" />
              <span>Número do seu WhatsApp (com DDD):</span>
            </label>

            <div className="flex gap-3">
              <div className="w-24 px-4 py-4 rounded-2xl bg-white/10 border border-white/20 text-white font-black text-base flex items-center justify-center shrink-0">
                🇧🇷 +55
              </div>
              <input
                id="whatsapp"
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ex: 11 99999-8888 ou 11999998888"
                className="flex-1 bg-black/50 border-2 border-white/20 rounded-2xl px-5 py-4 text-white text-lg sm:text-xl font-bold placeholder-slate-500 focus:outline-none focus:border-emerald-500 min-h-[56px]"
              />
            </div>

            {whatsapp.trim().length >= 10 && (
              <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
                <span>Número válido! Os clientes serão direcionados para: +55 {whatsapp}</span>
              </div>
            )}
          </div>

          {/* Especialidades e Subnichos Detalhados + Campo Livre */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div>
              <h3 className="text-lg font-black text-white">
                Especialidades e Subnichos (Opcional)
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Marque os serviços específicos que você realiza (reparos, dobradiças, LED, etc.) ou adicione os seus abaixo:
              </p>
            </div>

            <div className="max-h-44 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EXTRA_SUBNICHES.map((sub) => {
                const active = selectedSubniches.includes(sub);
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => toggleSubniche(sub)}
                    className={`px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-bold transition flex items-center gap-2 border ${
                      active
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] shrink-0 ${active ? 'bg-amber-500 text-black font-black' : 'bg-white/10 text-transparent'}`}>
                      ✓
                    </span>
                    <span className="truncate">{sub}</span>
                  </button>
                );
              })}
            </div>

            {/* Adicionar especialidade personalizada */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customSubnicheInput}
                onChange={(e) => setCustomSubnicheInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomSubniche();
                  }
                }}
                placeholder="Outro serviço? Ex: Troca de pistão a gás, fita LED..."
                className="flex-1 bg-black/40 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-400"
              />
              <button
                type="button"
                onClick={addCustomSubniche}
                className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs sm:text-sm font-black transition shrink-0"
              >
                + Adicionar
              </button>
            </div>

            {selectedSubniches.length > 0 && (
              <p className="text-xs text-emerald-400 font-semibold">
                ✓ {selectedSubniches.length} subnicho(s) selecionado(s): {selectedSubniches.join(', ')}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="px-6 py-4 rounded-2xl border border-white/20 text-slate-300 text-base font-bold hover:bg-white/10 flex items-center gap-2 min-h-[52px]"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Voltar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                startTransition(async () => {
                  await doSave();
                  setCurrentStep(5);
                });
              }}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-base shadow-lg hover:brightness-110 transition flex items-center gap-2 min-h-[52px]"
            >
              {isPending && <Loader2 className="w-5 h-5 animate-spin" />}
              <span>Avançar para Fotos & Publicação</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* ETAPA 5: FOTOS DOS SEUS TRABALHOS & PUBLICAÇÃO (NOVA ETAPA INTEGRADA!) */}
      {currentStep === 5 && (
        <div className="rounded-3xl p-6 sm:p-10 bg-[#101622]/95 border border-white/15 space-y-8 shadow-2xl">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Passo 5 de 5 • Conclusão
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white mt-3">
              Fotos dos seus Trabalhos e Publicação
            </h2>
            <p className="text-base text-slate-300 mt-2 leading-relaxed">
              Tudo pronto! Você pode adicionar fotos reais de serviços agora ou publicar imediatamente para já começar a ser visto.
            </p>
          </div>

          {/* Card Especial de Fotos */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-black/40 border-2 border-amber-500/40 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500 text-black flex items-center justify-center font-black shrink-0 shadow-lg">
                <Camera className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Fotos Aumentam em até 5x suas Vendas!
                </h3>
                <p className="text-sm sm:text-base text-slate-200 mt-1">
                  Clientes preferem profissionais que mostram móveis montados, armários e cozinhas prontas.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/painel/fotos"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-white text-black font-black text-sm hover:bg-slate-200 transition shadow-md min-h-[48px]"
              >
                <Camera className="w-4 h-4" />
                <span>Adicionar Fotos de Trabalhos Realizados</span>
              </Link>
            </div>
          </div>

          {/* Checklist Completo de Requisitos */}
          <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-3">
            <h4 className="text-base font-black text-white">Resumo dos seus dados:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              <div className={`flex items-center gap-2 font-bold ${avatarUrl ? 'text-emerald-400' : 'text-slate-400'}`}>
                {avatarUrl ? '✓ Foto de Perfil OK' : '○ Foto de Perfil Pendente'}
              </div>
              <div className={`flex items-center gap-2 font-bold ${displayName.length >= 3 ? 'text-emerald-400' : 'text-slate-400'}`}>
                {displayName.length >= 3 ? `✓ Nome: ${displayName}` : '○ Nome Pendente'}
              </div>
              <div className={`flex items-center gap-2 font-bold ${bio.length >= 80 ? 'text-emerald-400' : 'text-slate-400'}`}>
                {bio.length >= 80 ? `✓ Apresentação OK (${bio.length} letras)` : '○ Apresentação Curta'}
              </div>
              <div className={`flex items-center gap-2 font-bold ${selectedSpecialties.length >= 1 ? 'text-emerald-400' : 'text-slate-400'}`}>
                {selectedSpecialties.length >= 1 ? `✓ ${selectedSpecialties.length} especialidades` : '○ Especialidades Pendentes'}
              </div>
              <div className={`flex items-center gap-2 font-bold ${city ? 'text-emerald-400' : 'text-slate-400'}`}>
                {city ? `✓ Cidade: ${city}/${state}` : '○ Cidade Pendente'}
              </div>
              <div className={`flex items-center gap-2 font-bold ${whatsapp.length >= 10 ? 'text-emerald-400' : 'text-slate-400'}`}>
                {whatsapp.length >= 10 ? `✓ WhatsApp: ${whatsapp}` : '○ WhatsApp Pendente'}
              </div>
            </div>
          </div>

          {/* Botões de Ação Principal */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/10">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="px-6 py-4 rounded-2xl border border-white/20 text-slate-300 text-base font-bold hover:bg-white/10 flex items-center gap-2 min-h-[52px]"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Voltar</span>
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSaveDraft}
                className="px-6 py-4 rounded-2xl border border-white/20 text-white text-base font-bold hover:bg-white/10 transition min-h-[52px]"
              >
                Salvar Rascunho
              </button>
            </div>

            <div className="w-full sm:w-auto">
              {isPublished ? (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleTogglePublish(false)}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-amber-600 text-white font-black text-base hover:bg-amber-500 transition min-h-[52px]"
                >
                  Pausar Anúncio (Despublicar)
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isPending || !publishReady}
                  onClick={() => handleTogglePublish(true)}
                  className={`w-full sm:w-auto px-10 py-5 rounded-2xl text-lg font-black transition-all shadow-[0_10px_35px_rgba(245,158,11,0.5)] flex items-center justify-center gap-3 min-h-[56px] ${
                    publishReady
                      ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white hover:brightness-110 active:scale-95'
                      : 'bg-slate-700 text-slate-400 cursor-not-allowed border border-white/10'
                  }`}
                >
                  {isPending ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <Globe className="w-6 h-6" />
                  )}
                  <span>
                    {isPending ? 'Publicando...' : publishReady ? 'PUBLICAR MEU ANÚNCIO AGORA' : 'Complete os campos para publicar'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Recorte da Foto */}
      {cropperRawSrc && (
        <ImageCropperModal
          imageSrc={cropperRawSrc}
          fileName={cropperFileName}
          title="Ajustar Foto do Perfil"
          onCancel={() => setCropperRawSrc(null)}
          onConfirm={handleConfirmCrop}
        />
      )}
    </div>
  );
}
