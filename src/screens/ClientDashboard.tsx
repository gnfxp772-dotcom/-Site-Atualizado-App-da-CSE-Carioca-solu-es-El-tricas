import React, { useRef, useState } from 'react';
import { ClientBottomNav } from '../components/ClientBottomNav';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { ASSETS, buildWhatsAppUrl } from '../types';

export const ClientDashboard: React.FC = () => {
  const {
    profile,
    appointments,
    quotes,
    notifications,
    services,
    setView,
    setProfileTab,
    setPreselectedService,
    updateAppointmentStatus,
    respondQuoteClient,
  } = useApp();

  const [showAllServices, setShowAllServices] = useState(false);
  const [showAllAppointments, setShowAllAppointments] = useState(false);
  const servicesSectionRef = useRef<HTMLElement | null>(null);

  const firstName = profile.name.split(' ')[0] || 'Cliente';
  const unreadCount = notifications.filter((n) => !n.read).length;

  const clientAppointments = appointments.filter(
    (a) => a.clientId === profile.uid || a.clientName === profile.name
  );
  const activeAppointments = clientAppointments.filter(
    (a) => a.status !== 'Concluído'
  );
  const displayedAppointments = showAllAppointments
    ? clientAppointments
    : activeAppointments.slice(0, 3);

  const clientQuotes = quotes.filter(
    (q) => q.clientId === profile.uid || q.clientName === profile.name
  );

  const activeServices = services.filter((s) => s.active);
  const visibleServices = showAllServices
    ? activeServices
    : activeServices.slice(0, 2);

  const scrollToServices = () => {
    setShowAllServices(true);
    servicesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-surface-subtle text-on-surface flex flex-col">
      <div className="min-h-screen flex flex-col w-full max-w-3xl mx-auto bg-surface-subtle border-x border-outline-variant/60">
        {/* App Top Header */}
        <header className="sticky top-0 z-30 bg-primary text-on-primary px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView('site')}
              title="Ir para o site institucional"
              className="flex items-center gap-2.5 text-left"
            >
              <SafeImage
                src={ASSETS.logo}
                alt="Símbolo oficial Carioca Soluções Elétricas"
                className="w-10 h-10 rounded-sm object-contain bg-primary-deep shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-headline text-base font-semibold text-on-primary leading-tight">
                  CARIOCA
                </span>
                <span className="font-label text-xs font-semibold text-electric-yellow leading-tight">
                  {profile.city} - {profile.state}
                </span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView('site')}
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded bg-primary-deep text-primary-container border border-outline/40 font-label text-xs font-semibold hover:border-electric-yellow"
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                public
              </span>
              <span>Site</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setProfileTab('notificacoes');
                setView('client-profile');
              }}
              aria-label="Notificações"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-primary-deep text-on-primary border border-outline transition-colors hover:border-electric-yellow"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                notifications
              </span>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-electric-yellow text-on-electric-yellow font-mono text-xs font-semibold tabular-nums flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Main Scroll Content */}
        <main className="flex-1 flex flex-col gap-6 px-4 pt-6 pb-24">
          {/* Saudação e Ações Principais */}
          <section className="bg-primary text-on-primary rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-[26px] leading-[32px] font-bold text-on-primary">
                Olá, {firstName}!
              </h1>
              <p className="font-body text-xs text-primary-container">
                Atendimento a domicílio · Bairro {profile.neighborhood},{' '}
                {profile.city}-{profile.state}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setView('client-quote')}
                className="inline-flex items-center justify-center gap-1.5 bg-electric-yellow text-on-electric-yellow px-3 py-3 rounded-[10px] font-label text-sm font-semibold transition-colors hover:bg-yellow-container"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  request_quote
                </span>
                <span>Orçamento</span>
              </button>

              <button
                type="button"
                onClick={() => setView('client-schedule')}
                className="inline-flex items-center justify-center gap-1.5 bg-primary-deep text-on-primary-deep border border-outline px-3 py-3 rounded-[10px] font-label text-sm font-semibold transition-colors hover:border-electric-yellow"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  calendar_month
                </span>
                <span>Agendar</span>
              </button>
            </div>

            <a
              href={buildWhatsAppUrl(
                'Olá, David! Estou no aplicativo da Carioca Soluções Elétricas e preciso de ajuda.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-whatsapp-green text-on-whatsapp-green px-4 py-2.5 rounded-[10px] font-label text-sm font-semibold transition-opacity hover:opacity-90"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                chat
              </span>
              <span>Falar com David no WhatsApp</span>
            </a>
          </section>

          {/* Próximo Atendimento / Status Real */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-xl font-semibold text-primary">
                Meus agendamentos
              </h2>
              <button
                type="button"
                onClick={() => setShowAllAppointments((prev) => !prev)}
                className="font-label text-xs font-semibold text-primary hover:underline"
              >
                {showAllAppointments ? 'Ver ativos' : 'Ver todos'}
              </button>
            </div>

            {displayedAppointments.length === 0 ? (
              <div className="bg-surface border border-outline-variant rounded-xl p-5 text-center flex flex-col gap-3 items-center">
                <span className="material-symbols-outlined text-3xl text-on-surface-muted" aria-hidden="true">
                  event_available
                </span>
                <p className="font-body text-sm text-on-surface-muted">
                  Você ainda não possui agendamentos ativos.
                </p>
                <button
                  type="button"
                  onClick={() => setView('client-schedule')}
                  className="bg-primary text-on-primary px-4 py-2 rounded-[10px] font-label text-xs font-semibold"
                >
                  Agendar atendimento
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {displayedAppointments.map((apt) => {
                  const statusClass =
                    apt.status === 'Confirmado' || apt.status === 'Concluído'
                      ? 'bg-success text-on-success'
                      : apt.status === 'Recusado' || apt.status === 'Cancelado'
                      ? 'bg-error text-on-error'
                      : 'bg-yellow-container text-on-yellow-container';

                  return (
                    <article
                      key={apt.id}
                      className="bg-surface border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between gap-2.5"
                    >
                      <header className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-[10px] bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined" aria-hidden="true">
                              bolt
                            </span>
                          </div>
                          <div>
                            <h3 className="font-title text-base font-semibold text-primary">
                              {apt.serviceName}
                            </h3>
                            <p className="font-mono text-xs text-on-surface-muted tabular-nums">
                              {apt.date} · {apt.time}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-label text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${statusClass}`}
                        >
                          {apt.status}
                        </span>
                      </header>
                      <p className="font-body text-xs text-on-surface-muted">
                        {apt.clientAddress}
                      </p>
                      {(apt.status === 'Pendente' || apt.status === 'Confirmado') && (
                        <div className="pt-2 border-t border-outline-variant flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateAppointmentStatus(apt.id, 'Cancelado')
                            }
                            className="font-label text-xs font-semibold text-error hover:underline"
                          >
                            Cancelar agendamento
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {/* Orçamentos Recentes */}
            {clientQuotes.slice(0, 2).map((q) => (
              <article
                key={q.id}
                className="bg-surface border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col gap-2"
              >
                <header className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-[10px] bg-yellow-container text-on-yellow-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        electric_meter
                      </span>
                    </div>
                    <div>
                      <h3 className="font-title text-base font-semibold text-primary">
                        {q.serviceName}
                      </h3>
                      <p className="font-mono text-xs text-on-surface-muted tabular-nums">
                        {q.code} · {q.status === 'Orçado' && q.estimatedValue ? `R$ ${q.estimatedValue.toFixed(2).replace('.', ',')}` : 'Aguardando análise'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-label text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                      q.status === 'Aprovado'
                        ? 'bg-success text-on-success'
                        : q.status === 'Recusado'
                        ? 'bg-error text-on-error'
                        : 'bg-yellow-container text-on-yellow-container'
                    }`}
                  >
                    {q.status}
                  </span>
                </header>
                <p className="font-body text-xs text-on-surface-muted">
                  {q.status === 'Orçado'
                    ? q.adminNotes ||
                      'Orçamento informado pelo David. Você pode aprovar para prosseguir com o agendamento.'
                    : 'O David está analisando os detalhes enviados para informar o orçamento.'}
                </p>
                {q.status === 'Orçado' && (
                  <div className="pt-2 border-t border-outline-variant flex items-center gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => respondQuoteClient(q.id, false)}
                      className="px-3 py-1.5 rounded border border-outline-variant font-label text-xs font-semibold text-error hover:bg-surface-subtle"
                    >
                      Recusar
                    </button>
                    <button
                      type="button"
                      onClick={() => respondQuoteClient(q.id, true)}
                      className="px-3 py-1.5 rounded bg-primary text-on-primary font-label text-xs font-semibold hover:bg-primary-deep"
                    >
                      Aprovar orçamento
                    </button>
                  </div>
                )}
              </article>
            ))}
          </section>

          {/* Atalhos rápidos */}
          <section className="flex flex-col gap-3">
            <h2 className="font-title text-xl font-semibold text-primary">
              Atalhos rápidos
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => setView('client-quote')}
                className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-2.5 hover:border-primary transition-colors text-left"
              >
                <span className="material-symbols-outlined text-primary" aria-hidden="true">
                  description
                </span>
                <span className="font-label text-sm font-semibold text-on-surface">
                  Orçamentos
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfileTab('historico');
                  setView('client-profile');
                }}
                className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-2.5 hover:border-primary transition-colors text-left"
              >
                <span className="material-symbols-outlined text-primary" aria-hidden="true">
                  history
                </span>
                <span className="font-label text-sm font-semibold text-on-surface">
                  Histórico
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfileTab('notificacoes');
                  setView('client-profile');
                }}
                className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-2.5 hover:border-primary transition-colors text-left"
              >
                <span className="material-symbols-outlined text-primary" aria-hidden="true">
                  notifications_active
                </span>
                <span className="font-label text-sm font-semibold text-on-surface">
                  Notificações
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfileTab('perfil');
                  setView('client-profile');
                }}
                className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-2.5 hover:border-primary transition-colors text-left"
              >
                <span className="material-symbols-outlined text-primary" aria-hidden="true">
                  person
                </span>
                <span className="font-label text-sm font-semibold text-on-surface">
                  Meu perfil
                </span>
              </button>
            </div>
          </section>

          {/* Serviços Disponíveis */}
          <section ref={servicesSectionRef} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-xl font-semibold text-primary">
                Serviços
              </h2>
              <button
                type="button"
                onClick={() => setShowAllServices((prev) => !prev)}
                className="font-label text-xs font-semibold text-primary hover:underline"
              >
                {showAllServices
                  ? 'Mostrar resumo'
                  : `Ver todos (${activeServices.length})`}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {visibleServices.map((srv) => (
                <div
                  key={srv.id}
                  className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-[10px] bg-yellow-container text-on-yellow-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        {srv.icon}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-title text-base font-semibold text-primary truncate">
                        {srv.name}
                      </h3>
                      <p className="font-body text-xs text-on-surface-muted truncate">
                        {srv.shortSubtitle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPreselectedService(srv.name);
                      setView('client-schedule');
                    }}
                    className="bg-primary text-on-primary px-3 py-2 rounded-[8px] font-label text-xs font-semibold shrink-0 hover:bg-primary-deep"
                  >
                    Agendar
                  </button>
                </div>
              ))}
            </div>
          </section>
        </main>

        <ClientBottomNav
          active="inicio"
          onNavigateServices={scrollToServices}
        />
      </div>
    </div>
  );
};
