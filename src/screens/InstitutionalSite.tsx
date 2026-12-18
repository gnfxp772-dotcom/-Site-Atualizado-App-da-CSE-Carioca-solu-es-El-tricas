import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { ASSETS, buildWhatsAppUrl } from '../types';

export const InstitutionalSite: React.FC = () => {
  const {
    services,
    gallery,
    reviews,
    availability,
    setView,
    setPreselectedService,
    addGalleryItem,
    updateGalleryTitle,
    removeGalleryItem,
    showToast,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [galleryEditorOpen, setGalleryEditorOpen] = useState(false);
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaCategory, setMediaCategory] = useState('Luminárias');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const activeServices = services.filter((s) => s.active);
  const approvedReviews = reviews.filter((r) => r.approved);

  const handleServiceAction = (
    serviceName: string,
    target: 'client-quote' | 'client-schedule'
  ) => {
    setPreselectedService(serviceName);
    setView(target);
  };

  const handleGallerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaFile) {
      showToast('Selecione uma foto ou vídeo para publicar.', 'error');
      return;
    }
    const isVideo = mediaFile.type.startsWith('video/');
    const mediaUrl = URL.createObjectURL(mediaFile);
    await addGalleryItem({
      title: mediaTitle.trim() || 'Serviço executado',
      category: mediaCategory,
      mediaType: isVideo ? 'video' : 'photo',
      mediaUrl,
    });
    setMediaTitle('');
    setMediaFile(null);
    setGalleryEditorOpen(false);
  };

  const benefits = [
    {
      icon: 'verified_user',
      title: 'Segurança',
      desc: 'Execução atenta à integridade das instalações e proteção de quem utiliza o espaço.',
    },
    {
      icon: 'support_agent',
      title: 'Atendimento personalizado',
      desc: 'Contato direto com o profissional responsável para avaliar sua necessidade real no local.',
    },
    {
      icon: 'visibility',
      title: 'Transparência',
      desc: 'Comunicação clara sobre o serviço necessário, orçamento informado e status do agendamento.',
    },
    {
      icon: 'schedule',
      title: 'Praticidade',
      desc: 'Solicite orçamento, consulte horários e acompanhe seu atendimento pelo site, app ou WhatsApp.',
    },
    {
      icon: 'checklist',
      title: 'Organização',
      desc: 'Agenda estruturada, histórico centralizado e cuidado com o ambiente durante o atendimento.',
    },
    {
      icon: 'workspace_premium',
      title: 'Qualidade',
      desc: 'Acabamento limpo e soluções confiáveis para residências e comércios em Cascavel.',
    },
  ];

  const steps = [
    {
      num: 1,
      title: 'Escolha o serviço',
      desc: 'Selecione o tipo de instalação, manutenção ou reparo necessário.',
      highlight: false,
    },
    {
      num: 2,
      title: 'Informe sua necessidade',
      desc: 'Descreva o local, os detalhes do problema e envie fotos se desejar.',
      highlight: false,
    },
    {
      num: 3,
      title: 'Solicite orçamento ou agendamento',
      desc: 'Envie seu pedido pelo site, aplicativo ou diretamente pelo WhatsApp.',
      highlight: false,
    },
    {
      num: 4,
      title: 'Análise profissional',
      desc: 'O David analisa sua solicitação e verifica a disponibilidade.',
      highlight: false,
    },
    {
      num: 5,
      title: 'Atendimento confirmado',
      desc: 'Após a confirmação, você acompanha o status em tempo real.',
      highlight: true,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* 5.1 Cabeçalho */}
      <header className="sticky top-0 z-40 bg-primary text-on-primary border-b border-primary-deep">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-4">
          <a
            href="#inicio"
            className="flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-yellow rounded-sm"
          >
            <SafeImage
              src={ASSETS.logo}
              alt="Logotipo oficial Carioca Soluções Elétricas"
              className="w-12 h-12 rounded-sm object-contain bg-primary-deep shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-headline text-base font-semibold text-on-primary leading-tight">
                CARIOCA
              </span>
              <span className="font-label text-xs font-semibold text-electric-yellow leading-tight">
                Soluções Elétricas
              </span>
            </div>
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-6"
          >
            <a
              href="#inicio"
              className="font-label text-sm font-semibold text-on-primary hover:text-electric-yellow transition-colors whitespace-nowrap"
            >
              Início
            </a>
            <a
              href="#servicos"
              className="font-label text-sm font-semibold text-on-primary hover:text-electric-yellow transition-colors whitespace-nowrap"
            >
              Serviços
            </a>
            <a
              href="#sobre"
              className="font-label text-sm font-semibold text-on-primary hover:text-electric-yellow transition-colors whitespace-nowrap"
            >
              Sobre
            </a>
            <a
              href="#beneficios"
              className="font-label text-sm font-semibold text-on-primary hover:text-electric-yellow transition-colors whitespace-nowrap"
            >
              Benefícios
            </a>
            <a
              href="#avaliacoes"
              className="font-label text-sm font-semibold text-on-primary hover:text-electric-yellow transition-colors whitespace-nowrap"
            >
              Avaliações
            </a>
            <a
              href="#faq"
              className="font-label text-sm font-semibold text-on-primary hover:text-electric-yellow transition-colors whitespace-nowrap"
            >
              FAQ
            </a>
            <a
              href="#contato"
              className="font-label text-sm font-semibold text-on-primary hover:text-electric-yellow transition-colors whitespace-nowrap"
            >
              Contato
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setView('auth')}
              className="inline-flex items-center justify-center gap-2 bg-primary-deep text-on-primary-deep border border-outline px-4 py-2.5 rounded-[10px] font-label text-sm font-semibold transition-colors hover:border-electric-yellow whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                person
              </span>
              <span>Área do Cliente</span>
            </button>

            <a
              href={buildWhatsAppUrl(
                'Olá, David! Encontrei a Carioca Soluções Elétricas pelo site e gostaria de solicitar um orçamento.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-whatsapp-green text-on-whatsapp-green px-4 py-2.5 rounded-[10px] font-label text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                chat
              </span>
              <span>WhatsApp</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Abrir menu de navegação"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-primary-deep text-on-primary border border-outline hover:border-electric-yellow"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-primary-deep border-t border-primary px-4 py-4">
            <nav
              aria-label="Navegação móvel"
              className="flex flex-col gap-2"
            >
              {[
                ['#inicio', 'Início'],
                ['#servicos', 'Serviços'],
                ['#sobre', 'Sobre'],
                ['#beneficios', 'Benefícios'],
                ['#avaliacoes', 'Avaliações'],
                ['#faq', 'FAQ'],
                ['#contato', 'Contato'],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 font-label text-sm font-semibold text-on-primary hover:text-electric-yellow"
                >
                  {label}
                </a>
              ))}
              <div className="pt-2 border-t border-primary flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setView('auth');
                  }}
                  className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary border border-outline px-4 py-2.5 rounded-[10px] font-label text-sm font-semibold"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    person
                  </span>
                  <span>Área do Cliente</span>
                </button>
                <a
                  href={buildWhatsAppUrl(
                    'Olá, David! Encontrei a Carioca Soluções Elétricas pelo site e gostaria de solicitar um orçamento.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-whatsapp-green text-on-whatsapp-green px-4 py-2.5 rounded-[10px] font-label text-sm font-semibold"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    chat
                  </span>
                  <span>Falar pelo WhatsApp</span>
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* 5.2 Hero */}
        <section id="inicio" className="bg-primary text-on-primary py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="inline-flex items-center gap-1.5 self-start bg-yellow-container text-on-yellow-container px-3 py-1 rounded-full">
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  bolt
                </span>
                <span className="font-label text-xs font-semibold">
                  Atendimento a domicílio em Cascavel-PR
                </span>
              </div>

              <h1 className="font-display text-[32px] leading-[38px] md:text-[48px] md:leading-[54px] tracking-tight font-bold text-on-primary text-balance">
                Eletricista em Cascavel-PR
              </h1>

              <p className="font-headline text-xl font-semibold text-electric-yellow">
                Serviços elétricos residenciais e comerciais com atendimento a domicílio em Cascavel.
              </p>

              <p className="font-body text-lg text-primary-container max-w-prose">
                Soluções elétricas com profissionalismo, segurança, organização e qualidade.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setView('client-quote')}
                  className="inline-flex items-center justify-center gap-2 bg-electric-yellow text-on-electric-yellow px-6 py-3 rounded-[10px] font-label text-sm font-semibold transition-colors hover:bg-yellow-container whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    request_quote
                  </span>
                  <span>Solicitar orçamento</span>
                </button>

                <button
                  type="button"
                  onClick={() => setView('client-schedule')}
                  className="inline-flex items-center justify-center gap-2 bg-primary-deep text-on-primary-deep border border-outline px-6 py-3 rounded-[10px] font-label text-sm font-semibold transition-colors hover:border-electric-yellow whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    calendar_month
                  </span>
                  <span>Agendar atendimento</span>
                </button>

                <a
                  href={buildWhatsAppUrl(
                    'Olá, David! Encontrei a Carioca Soluções Elétricas pelo site e gostaria de solicitar um orçamento.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-whatsapp-green text-on-whatsapp-green px-6 py-3 rounded-[10px] font-label text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    chat
                  </span>
                  <span>Falar pelo WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-primary-deep bg-primary-deep shadow-lg">
                <SafeImage
                  src={ASSETS.heroElectrician}
                  alt="Eletricista profissional realizando inspeção em quadro de distribuição elétrica residencial"
                  className="w-full h-72 md:h-96 object-cover"
                  fallbackLabel="Carioca Soluções Elétricas"
                />
                <div className="p-4 bg-primary-deep flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-electric-yellow"
                    aria-hidden="true"
                  >
                    verified_user
                  </span>
                  <span className="font-label text-sm font-semibold text-on-primary-deep">
                    Segurança e qualidade em cada conexão.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5.3 Serviços Oferecidos */}
        <section id="servicos" className="bg-surface-subtle py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 flex flex-col gap-8">
            <div className="max-w-2xl flex flex-col gap-2">
              <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                Nossos Serviços
              </span>
              <h2 className="font-headline text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] font-bold text-primary text-balance">
                Soluções elétricas para residências e estabelecimentos comerciais
              </h2>
              <p className="font-body text-[15px] leading-[24px] text-on-surface-muted">
                Escolha o serviço desejado e solicite seu orçamento ou agende o atendimento diretamente com o David.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {activeServices.map((srv) => (
                <article
                  key={srv.id}
                  className="h-full bg-surface border border-outline-variant rounded-xl p-6 flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-3">
                    <header className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-[10px] bg-yellow-container text-on-yellow-container flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined" aria-hidden="true">
                          {srv.icon}
                        </span>
                      </div>
                      <h3 className="font-title text-xl font-semibold text-primary">
                        {srv.name}
                      </h3>
                    </header>
                    <p className="font-body text-[15px] leading-[24px] text-on-surface-muted">
                      {srv.description}
                    </p>
                  </div>
                  <footer className="pt-3 border-t border-outline-variant flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleServiceAction(srv.name, 'client-quote')
                      }
                      className="flex-1 inline-flex items-center justify-center bg-primary text-on-primary px-3 py-2.5 rounded-[10px] font-label text-sm font-semibold transition-colors hover:bg-primary-deep whitespace-nowrap"
                    >
                      Solicitar orçamento
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleServiceAction(srv.name, 'client-schedule')
                      }
                      title="Agendar horário"
                      className="inline-flex items-center justify-center bg-surface-subtle text-primary border border-outline-variant px-3 py-2.5 rounded-[10px] font-label text-sm font-semibold hover:border-primary transition-colors whitespace-nowrap"
                    >
                      Agendar
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5.4 Sobre a Empresa */}
        <section id="sobre" className="bg-surface py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <SafeImage
                src={ASSETS.tools}
                alt="Ferramentas elétricas organizadas para atendimento residencial e comercial"
                className="w-full h-72 md:h-96 object-cover rounded-2xl border border-outline-variant"
                fallbackIcon="handyman"
              />
            </div>
            <div className="lg:col-span-7 flex flex-col gap-4">
              <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                Sobre a Empresa
              </span>
              <h2 className="font-headline text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] font-bold text-primary text-balance">
                Carioca Soluções Elétricas — Atendimento direto com o David
              </h2>
              <p className="font-body text-lg text-on-surface max-w-prose">
                A Carioca Soluções Elétricas oferece atendimento a domicílio em Cascavel-PR, com foco em instalações, manutenções e soluções elétricas para residências e estabelecimentos comerciais.
              </p>
              <div className="bg-surface-subtle border border-outline-variant rounded-xl p-6 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-primary"
                    aria-hidden="true"
                  >
                    bolt
                  </span>
                  <span className="font-title text-base font-semibold text-primary">
                    “Segurança e qualidade em cada conexão.”
                  </span>
                </div>
                <p className="font-body text-[15px] text-on-surface-muted">
                  Responsável: David · Atendimento a domicílio em Cascavel, Paraná.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5.5 Benefícios */}
        <section id="beneficios" className="bg-surface-subtle py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 flex flex-col gap-8">
            <div className="max-w-2xl flex flex-col gap-2">
              <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                Diferenciais
              </span>
              <h2 className="font-headline text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] font-bold text-primary text-balance">
                Por que escolher a Carioca Soluções Elétricas
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {benefits.map((b) => (
                <article
                  key={b.title}
                  className="h-full bg-surface border border-outline-variant rounded-xl p-6 shadow-sm flex flex-col gap-3"
                >
                  <header className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-[10px] bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        {b.icon}
                      </span>
                    </div>
                    <h3 className="font-title text-xl font-semibold text-primary">
                      {b.title}
                    </h3>
                  </header>
                  <p className="font-body text-[15px] leading-[24px] text-on-surface-muted">
                    {b.desc}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5.6 Como Funciona */}
        <section id="como-funciona" className="bg-surface py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 flex flex-col gap-8">
            <div className="max-w-2xl flex flex-col gap-2">
              <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                Passo a Passo
              </span>
              <h2 className="font-headline text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] font-bold text-primary text-balance">
                Como funciona o atendimento
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-stretch">
              {steps.map((st) => (
                <div
                  key={st.num}
                  className="h-full bg-surface-subtle border border-outline-variant rounded-xl p-4 flex flex-col gap-2"
                >
                  <span
                    className={`w-8 h-8 rounded-full font-mono text-sm font-medium flex items-center justify-center tabular-nums ${
                      st.highlight
                        ? 'bg-electric-yellow text-on-electric-yellow'
                        : 'bg-primary text-on-primary'
                    }`}
                  >
                    {st.num}
                  </span>
                  <h3 className="font-title text-base font-semibold text-primary">
                    {st.title}
                  </h3>
                  <p className="font-body text-[13px] leading-[20px] text-on-surface-muted">
                    {st.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5.7 Galeria de Trabalhos & 5.8 Avaliações */}
        <section id="avaliacoes" className="bg-surface-subtle py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 flex flex-col gap-8">
            <div className="bg-surface border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col gap-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="flex flex-col gap-1 max-w-2xl">
                  <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                    Galeria de Trabalhos
                  </span>
                  <h2 className="font-headline text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] font-bold text-primary text-balance">
                    Fotos e vídeos dos serviços realizados
                  </h2>
                  <p className="font-body text-[15px] text-on-surface-muted">
                    Registros reais dos atendimentos da Carioca Soluções Elétricas. Adicione novas fotos ou vídeos e edite títulos diretamente nesta área.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setGalleryEditorOpen((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-2 bg-electric-yellow text-on-electric-yellow px-4 py-2.5 rounded-[10px] font-label text-sm font-semibold transition-colors hover:bg-yellow-container whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      add_photo_alternate
                    </span>
                    <span>Adicionar foto ou vídeo</span>
                  </button>
                </div>
              </div>

              {galleryEditorOpen && (
                <form
                  onSubmit={handleGallerySubmit}
                  className="bg-surface-subtle border border-outline-variant rounded-xl p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
                >
                  <div className="md:col-span-4 flex flex-col gap-1">
                    <label
                      htmlFor="media-file-input"
                      className="font-label text-xs font-semibold text-primary"
                    >
                      Arquivo (Foto ou Vídeo)
                    </label>
                    <input
                      id="media-file-input"
                      type="file"
                      accept="image/*,video/*"
                      required
                      onChange={(e) =>
                        setMediaFile(e.target.files ? e.target.files[0] : null)
                      }
                      className="w-full rounded-[10px] border border-outline-variant bg-surface px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-4 flex flex-col gap-1">
                    <label
                      htmlFor="media-title-input"
                      className="font-label text-xs font-semibold text-primary"
                    >
                      Título do serviço
                    </label>
                    <input
                      id="media-title-input"
                      type="text"
                      value={mediaTitle}
                      onChange={(e) => setMediaTitle(e.target.value)}
                      placeholder="Ex: Instalação de lustre na sala"
                      required
                      className="w-full rounded-[10px] border border-outline-variant bg-surface px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2 flex flex-col gap-1">
                    <label
                      htmlFor="media-category-input"
                      className="font-label text-xs font-semibold text-primary"
                    >
                      Categoria
                    </label>
                    <select
                      id="media-category-input"
                      value={mediaCategory}
                      onChange={(e) => setMediaCategory(e.target.value)}
                      className="w-full rounded-[10px] border border-outline-variant bg-surface px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                    >
                      <option value="Luminárias">Luminárias</option>
                      <option value="Quadros elétricos">Quadros elétricos</option>
                      <option value="Instalações">Instalações</option>
                      <option value="Manutenção">Manutenção</option>
                      <option value="Outros">Outros</option>
                    </select>
                  </div>
                  <div className="md:col-span-2 flex items-center gap-2">
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-1 bg-primary text-on-primary px-4 py-2.5 rounded-[10px] font-label text-sm font-semibold hover:bg-primary-deep transition-colors"
                    >
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        publish
                      </span>
                      <span>Publicar</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {gallery.map((item) => (
                  <article
                    key={item.id}
                    className="bg-surface-subtle border border-outline-variant rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative">
                      {item.mediaType === 'video' ? (
                        <video
                          src={item.mediaUrl}
                          controls
                          className="w-full h-56 object-cover bg-primary-deep"
                        />
                      ) : (
                        <SafeImage
                          src={item.mediaUrl}
                          alt={item.title}
                          className="w-full h-56 object-cover"
                        />
                      )}
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-surface text-primary border border-outline-variant px-2.5 py-1 rounded-full font-label text-xs font-semibold">
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          {item.mediaType === 'video' ? 'videocam' : 'photo_camera'}
                        </span>
                        <span>{item.mediaType === 'video' ? 'Vídeo' : 'Foto'}</span>
                      </span>
                    </div>
                    <div className="p-4 flex flex-col gap-2">
                      <span className="font-label text-xs font-semibold text-primary">
                        {item.category}
                      </span>
                      <input
                        type="text"
                        aria-label={`Editar título de ${item.title}`}
                        defaultValue={item.title}
                        onBlur={(e) => updateGalleryTitle(item.id, e.target.value)}
                        className="font-title text-base font-semibold text-on-surface bg-transparent border border-transparent hover:border-outline-variant focus:border-primary focus:bg-surface rounded px-1.5 py-0.5 -mx-1.5 focus:outline-none"
                      />
                      <div className="pt-2 flex items-center justify-between border-t border-outline-variant">
                        <span className="font-body text-xs text-on-surface-muted">
                          Clique no título para editar
                        </span>
                        <button
                          type="button"
                          onClick={() => removeGalleryItem(item.id)}
                          className="text-error font-label text-xs font-semibold hover:underline"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* 5.8 Avaliações */}
            <div className="bg-surface border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col gap-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col gap-2 max-w-2xl">
                  <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                    Avaliações de Clientes
                  </span>
                  <h2 className="font-headline text-2xl font-semibold text-primary">
                    Opiniões reais e moderadas
                  </h2>
                  <p className="font-body text-[15px] text-on-surface-muted">
                    Exibimos apenas avaliações autênticas enviadas por clientes atendidos, com nota, comentário, nome autorizado e data após moderação administrativa.
                  </p>
                </div>
                <div className="bg-surface-subtle border border-outline-variant rounded-[10px] p-4 flex items-center gap-3 shrink-0">
                  <span
                    className="material-symbols-outlined material-symbols-filled text-electric-yellow text-2xl"
                    aria-hidden="true"
                  >
                    star
                  </span>
                  <span className="font-body text-sm font-semibold text-primary tabular-nums">
                    {approvedReviews.length} avaliações verificadas
                  </span>
                </div>
              </div>

              {approvedReviews.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {approvedReviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="bg-surface-subtle border border-outline-variant rounded-xl p-5 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5 text-electric-yellow">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <span
                              key={idx}
                              className="material-symbols-outlined material-symbols-filled text-base"
                              aria-hidden="true"
                            >
                              star
                            </span>
                          ))}
                        </div>
                        <span className="font-mono text-xs text-on-surface-muted tabular-nums">
                          {rev.dateLabel}
                        </span>
                      </div>
                      <p className="font-body text-sm text-on-surface">
                        “{rev.comment}”
                      </p>
                      <div className="pt-2 border-t border-outline-variant flex items-center justify-between text-xs text-on-surface-muted">
                        <span className="font-label font-semibold text-primary">
                          {rev.clientName}
                        </span>
                        <span>{rev.serviceName}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 5.9 FAQ */}
        <section id="faq" className="bg-surface py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 flex flex-col gap-2">
              <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                Dúvidas Frequentes
              </span>
              <h2 className="font-headline text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] font-bold text-primary text-balance">
                Perguntas frequentes
              </h2>
              <p className="font-body text-[15px] text-on-surface-muted">
                Esclareça os principais pontos sobre atendimento a domicílio, orçamentos, agendamentos e acompanhamento.
              </p>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-3">
              {[
                {
                  q: 'Quais serviços elétricos são atendidos?',
                  a: 'Realizamos instalações elétricas, manutenção preventiva e corretiva, troca de tomadas e interruptores, instalação de luminárias e chuveiros, manutenção de quadros elétricos e reparos em geral.',
                  open: true,
                },
                {
                  q: 'O atendimento é realizado a domicílio e em quais regiões?',
                  a: 'Sim, o atendimento é feito a domicílio para residências e estabelecimentos comerciais em Cascavel-PR. A disponibilidade por bairro pode ser consultada na solicitação.',
                },
                {
                  q: 'Como funcionam os orçamentos?',
                  a: 'Você descreve sua necessidade, informa o endereço e pode enviar fotos opcionais. O David analisa o pedido e informa o valor estimado diretamente para você antes da execução.',
                },
                {
                  q: 'Como faço agendamentos, cancelamentos e acompanhamento?',
                  a: 'Na Área do Cliente ou no aplicativo você escolhe data e horário disponíveis, acompanha o status real da solicitação (Pendente, Confirmado, Em andamento ou Concluído) e pode solicitar alterações ou cancelamentos.',
                },
                {
                  q: 'Quais são as formas de contato?',
                  a: 'Você pode falar diretamente pelo WhatsApp oficial (+55 45 99801-4620) ou registrar sua solicitação pela Área do Cliente no site e no aplicativo.',
                },
              ].map((item) => (
                <details
                  key={item.q}
                  open={item.open}
                  className="group bg-surface border border-outline-variant rounded-xl overflow-hidden"
                >
                  <summary className="flex items-center justify-between gap-4 p-5 cursor-pointer list-none font-body text-base font-semibold text-primary hover:bg-surface-subtle transition-colors">
                    <span>{item.q}</span>
                    <span
                      className="material-symbols-outlined text-primary transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </summary>
                  <div className="px-5 pb-5 pt-3 border-t border-outline-variant bg-surface">
                    <p className="font-body text-[15px] text-on-surface-muted">
                      {item.a}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 5.10 Localização & 6. Contato WhatsApp */}
        <section id="contato" className="bg-surface-subtle py-12 md:py-16">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 bg-surface border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-2">
                <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                  Área de Atendimento
                </span>
                <h2 className="font-headline text-2xl font-semibold text-primary">
                  Atendimento em Cascavel - PR
                </h2>
                <p className="font-body text-[15px] text-on-surface-muted">
                  Atendemos residências e estabelecimentos comerciais a domicílio em Cascavel, Paraná. A relação de bairros atendidos é gerenciada diretamente pelo administrador na plataforma.
                </p>
                <div className="pt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-on-surface-muted">
                  <span className="font-semibold text-primary">Bairros atendidos:</span>
                  <span>{availability.servedNeighborhoods.join(' · ')}</span>
                </div>
              </div>
              <div className="bg-primary-container text-on-primary-container rounded-[10px] p-5 flex items-center gap-4">
                <span
                  className="material-symbols-outlined text-3xl"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-base font-semibold">
                    Cascavel, Paraná — Brasil
                  </span>
                  <span className="font-body text-xs">
                    Atendimento exclusivo a domicílio
                  </span>
                </div>
              </div>
            </div>

            <div
              id="area-cliente"
              className="lg:col-span-6 bg-primary text-on-primary rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-2">
                <span className="font-label text-xs font-semibold text-electric-yellow uppercase tracking-wider">
                  Contato Direto
                </span>
                <h2 className="font-headline text-2xl font-semibold text-on-primary">
                  Fale com o David pelo WhatsApp
                </h2>
                <p className="font-body text-[15px] text-primary-container">
                  Escolha o assunto desejado para iniciar o atendimento com mensagem pronta no WhatsApp oficial.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={buildWhatsAppUrl(
                    'Olá, David! Encontrei a Carioca Soluções Elétricas pelo site e gostaria de solicitar um orçamento.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-whatsapp-green text-on-whatsapp-green px-4 py-3 rounded-[10px] font-label text-sm font-semibold transition-opacity hover:opacity-90"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    request_quote
                  </span>
                  <span>Solicitar orçamento</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    'Olá, David! Gostaria de agendar um atendimento elétrico em Cascavel.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-electric-yellow text-on-electric-yellow px-4 py-3 rounded-[10px] font-label text-sm font-semibold transition-colors hover:bg-yellow-container"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    calendar_month
                  </span>
                  <span>Agendamentos</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    'Olá, David! Tenho uma dúvida sobre os serviços da Carioca Soluções Elétricas.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-primary-deep text-on-primary-deep border border-outline px-4 py-3 rounded-[10px] font-label text-sm font-semibold hover:border-electric-yellow"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    help
                  </span>
                  <span>Tirar dúvidas</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    'Olá, David! Preciso solicitar uma alteração de horário no meu agendamento.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-primary-deep text-on-primary-deep border border-outline px-4 py-3 rounded-[10px] font-label text-sm font-semibold hover:border-electric-yellow"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    update
                  </span>
                  <span>Alterar horário</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 5.11 Rodapé */}
      <footer className="bg-primary-deep text-on-primary-deep pt-12 pb-24">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={ASSETS.logo}
                  alt="Logotipo oficial Carioca Soluções Elétricas"
                  className="w-14 h-14 rounded-sm object-contain bg-primary shrink-0"
                />
                <div className="flex flex-col">
                  <span className="font-headline text-xl font-semibold text-on-primary-deep">
                    Carioca Soluções Elétricas
                  </span>
                  <span className="font-body text-xs text-electric-yellow">
                    Segurança e qualidade em cada conexão.
                  </span>
                </div>
              </div>
              <p className="font-body text-xs text-primary-container max-w-prose">
                Atendimento a domicílio em Cascavel-PR · WhatsApp: +55 45 99801-4620
              </p>
            </div>

            <div className="md:col-span-4 flex flex-col gap-2">
              <span className="font-label text-sm font-semibold text-electric-yellow">
                Navegação
              </span>
              <nav
                aria-label="Links do rodapé"
                className="grid grid-cols-2 gap-1.5"
              >
                <a
                  href="#inicio"
                  className="font-body text-xs text-primary-container hover:text-on-primary-deep"
                >
                  Início
                </a>
                <a
                  href="#servicos"
                  className="font-body text-xs text-primary-container hover:text-on-primary-deep"
                >
                  Serviços
                </a>
                <a
                  href="#sobre"
                  className="font-body text-xs text-primary-container hover:text-on-primary-deep"
                >
                  Sobre
                </a>
                <a
                  href="#beneficios"
                  className="font-body text-xs text-primary-container hover:text-on-primary-deep"
                >
                  Benefícios
                </a>
                <a
                  href="#avaliacoes"
                  className="font-body text-xs text-primary-container hover:text-on-primary-deep"
                >
                  Avaliações
                </a>
                <a
                  href="#faq"
                  className="font-body text-xs text-primary-container hover:text-on-primary-deep"
                >
                  FAQ
                </a>
                <a
                  href="#contato"
                  className="font-body text-xs text-primary-container hover:text-on-primary-deep"
                >
                  Contato
                </a>
                <button
                  type="button"
                  onClick={() => setView('auth')}
                  className="text-left font-body text-xs text-primary-container hover:text-on-primary-deep"
                >
                  Área do Cliente
                </button>
              </nav>
            </div>

            <div className="md:col-span-3 flex flex-col gap-2">
              <span className="font-label text-sm font-semibold text-electric-yellow">
                Conformidade LGPD & Acesso
              </span>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="text-left font-body text-xs text-primary-container hover:text-on-primary-deep"
              >
                Política de Privacidade
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="text-left font-body text-xs text-primary-container hover:text-on-primary-deep"
              >
                Termos de Uso
              </button>
              <button
                type="button"
                onClick={() => setView('admin')}
                className="text-left font-label text-xs font-semibold text-electric-yellow hover:underline pt-1"
              >
                Painel Administrativo (David)
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-primary flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="font-body text-xs text-primary-container">
              © 2026 Carioca Soluções Elétricas. Todos os direitos reservados.
            </p>
            <p className="font-body text-xs text-primary-container">
              Cascavel, Paraná, Brasil
            </p>
          </div>
        </div>
      </footer>

      {/* 6. Botão Flutuante WhatsApp */}
      <a
        href={buildWhatsAppUrl(
          'Olá, David! Encontrei a Carioca Soluções Elétricas pelo site e gostaria de solicitar um orçamento.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar pelo WhatsApp com Carioca Soluções Elétricas"
        className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 bg-whatsapp-green text-on-whatsapp-green px-6 py-3 rounded-full shadow-lg font-label text-sm font-semibold transition-transform hover:scale-105"
      >
        <span className="material-symbols-outlined text-xl" aria-hidden="true">
          chat
        </span>
        <span>Falar no WhatsApp</span>
      </a>

      {/* Modal LGPD Privacidade / Termos */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-surface border border-outline-variant rounded-xl max-w-lg w-full p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-xl font-bold text-primary">
                {legalModal === 'privacy'
                  ? 'Política de Privacidade (LGPD)'
                  : 'Termos de Uso'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Fechar"
                className="p-1 rounded hover:bg-surface-subtle text-on-surface-muted"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <p className="font-body text-sm text-on-surface-muted leading-relaxed">
              {legalModal === 'privacy'
                ? 'A Carioca Soluções Elétricas coleta apenas os dados estritamente necessários (nome, CPF, telefone/WhatsApp, e-mail e endereço em Cascavel-PR) para elaboração de orçamentos, agendamentos a domicílio e emissão de comprovantes. Você pode atualizar ou solicitar a exclusão completa dos seus dados na aba Meu Perfil a qualquer momento.'
                : 'Os agendamentos enviados pelo site ou aplicativo ficam em reserva temporária até confirmação direta do profissional David. Os orçamentos estimados têm validade técnica conforme avaliação das informações e fotos enviadas.'}
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="self-end bg-primary text-on-primary px-5 py-2 rounded-[10px] font-label text-sm font-semibold hover:bg-primary-deep"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
