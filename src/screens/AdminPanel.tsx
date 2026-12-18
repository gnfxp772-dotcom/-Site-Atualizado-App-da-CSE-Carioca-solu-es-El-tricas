import React, { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { AdminModule, ASSETS, buildWhatsAppUrl, QuoteStatus } from '../types';

function formatBRL(val: number): string {
  return `R$ ${val.toFixed(2).replace('.', ',')}`;
}

export const AdminPanel: React.FC = () => {
  const {
    adminModule,
    setAdminModule,
    setView,
    appointments,
    quotes,
    clients,
    services,
    gallery,
    reviews,
    availability,
    financials,
    firebaseUser,
    signInGoogle,
    signOutSession,
    createAppointment,
    updateAppointmentStatus,
    updateQuoteAdmin,
    toggleServiceActive,
    updateAvailability,
    toggleBlockedDate,
    addGalleryItem,
    removeGalleryItem,
    toggleReviewApproval,
    addFinancialEntry,
    showToast,
  } = useApp();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [newAptModalOpen, setNewAptModalOpen] = useState(false);

  // Block date form
  const [newBlockDate, setNewBlockDate] = useState('2026-12-26');

  // New appointment form
  const [aptClientName, setAptClientName] = useState('');
  const [aptNeighborhood, setAptNeighborhood] = useState('Centro');
  const [aptAddress, setAptAddress] = useState('');
  const [aptPhone, setAptPhone] = useState('(45) 99900-0000');
  const [aptService, setAptService] = useState(
    services[0]?.name || 'Instalações elétricas'
  );
  const [aptDate, setAptDate] = useState('22/12/2026');
  const [aptTime, setAptTime] = useState('09:30');
  const [aptDesc, setAptDesc] = useState('');

  // Quote editing state
  const [editingQuoteId, setEditingQuoteId] = useState<string | null>(null);
  const [quoteEstimateInput, setQuoteEstimateInput] = useState('');
  const [quoteNotesInput, setQuoteNotesInput] = useState('');

  // Financial entry form
  const [finTitle, setFinTitle] = useState('');
  const [finCategory, setFinCategory] = useState<
    'receita' | 'previsto' | 'despesa'
  >('receita');
  const [finAmount, setFinAmount] = useState('');
  const [finDate, setFinDate] = useState('17/12/2026');

  // Availability editing form
  const [weekdaysLabel, setWeekdaysLabel] = useState(availability.weekdaysLabel);
  const [lunchLabel, setLunchLabel] = useState(availability.lunchLabel);
  const [saturdayLabel, setSaturdayLabel] = useState(availability.saturdayLabel);
  const [newNeighborhood, setNewNeighborhood] = useState('');

  // Gallery upload in admin
  const [galTitle, setGalTitle] = useState('');
  const [galCat, setGalCat] = useState('Quadros elétricos');
  const [galFile, setGalFile] = useState<File | null>(null);

  // Client search
  const [clientSearch, setClientSearch] = useState('');

  const pendingAptsCount = useMemo(
    () => appointments.filter((a) => a.status === 'Pendente').length,
    [appointments]
  );
  const confirmedAptsCount = useMemo(
    () => appointments.filter((a) => a.status === 'Confirmado').length,
    [appointments]
  );
  const completedAptsCount = useMemo(
    () => appointments.filter((a) => a.status === 'Concluído').length,
    [appointments]
  );
  const cancelledAptsCount = useMemo(
    () =>
      appointments.filter(
        (a) => a.status === 'Cancelado' || a.status === 'Recusado'
      ).length,
    [appointments]
  );

  const financialTotals = useMemo(() => {
    const receita = financials
      .filter((f) => f.category === 'receita')
      .reduce((acc, f) => acc + f.amount, 0);
    const previsto = financials
      .filter((f) => f.category === 'previsto')
      .reduce((acc, f) => acc + f.amount, 0);
    const despesa = financials
      .filter((f) => f.category === 'despesa')
      .reduce((acc, f) => acc + f.amount, 0);
    return {
      receita,
      previsto,
      despesa,
      saldo: receita - despesa,
    };
  }, [financials]);

  const exportCsv = () => {
    const rows = [
      ['Data', 'Descrição', 'Categoria', 'Valor (R$)'],
      ...financials.map((f) => [
        f.dateLabel,
        f.title,
        f.category,
        f.amount.toFixed(2),
      ]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    const blob = new Blob([`\uFEFF${csv}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'financeiro-carioca-dezembro-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Relatório exportado em formato Excel (CSV).', 'success');
  };

  const handleAddBlockDate = async (e: React.FormEvent) => {
    e.preventDefault();
    const parts = newBlockDate.split('-');
    if (parts.length !== 3) return;
    const formatted = `${parts[2]}/${parts[1]}/${parts[0]}`;
    if (!availability.blockedDates.includes(formatted)) {
      await toggleBlockedDate(formatted);
    }
    setBlockModalOpen(false);
  };

  const handleCreateAdminAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await createAppointment({
      clientName: aptClientName.trim() || 'Cliente Presencial',
      clientNeighborhood: aptNeighborhood.trim() || 'Centro',
      clientAddress:
        aptAddress.trim() || `${aptNeighborhood || 'Centro'}, Cascavel-PR`,
      clientPhone: aptPhone.trim(),
      serviceName: aptService,
      description: aptDesc.trim() || 'Agendamento registrado pelo painel.',
      date: aptDate,
      time: aptTime,
      status: 'Confirmado',
    });
    if (ok) {
      setAptClientName('');
      setAptAddress('');
      setAptDesc('');
      setNewAptModalOpen(false);
    }
  };

  const navItems: {
    id: AdminModule;
    label: string;
    icon: string;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'agenda', label: 'Agenda', icon: 'calendar_month' },
    { id: 'clientes', label: 'Clientes', icon: 'group' },
    {
      id: 'solicitacoes',
      label: 'Solicitações',
      icon: 'inbox',
      badge: pendingAptsCount,
    },
    { id: 'orcamentos', label: 'Orçamentos', icon: 'request_quote' },
    { id: 'servicos', label: 'Serviços', icon: 'bolt' },
    { id: 'disponibilidade', label: 'Disponibilidade', icon: 'schedule' },
    { id: 'historico', label: 'Histórico', icon: 'history' },
    { id: 'galeria', label: 'Galeria', icon: 'photo_library' },
    { id: 'avaliacoes', label: 'Avaliações', icon: 'star' },
    { id: 'financeiro', label: 'Financeiro', icon: 'payments' },
    { id: 'configuracoes', label: 'Configurações', icon: 'settings' },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface-subtle text-on-surface">
      {/* Sidebar Administrativa (12 módulos) */}
      <aside className="lg:w-64 lg:min-h-screen bg-primary-deep text-on-primary-deep flex flex-col justify-between shrink-0 no-print">
        <div className="flex flex-col">
          <div className="p-4 border-b border-primary flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setView('site')}
              title="Ir para o site institucional"
              className="flex items-center gap-2.5 text-left"
            >
              <SafeImage
                src={ASSETS.logo}
                alt="Logotipo oficial Carioca Soluções Elétricas"
                className="w-10 h-10 rounded-sm object-contain bg-primary shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-headline text-base font-semibold text-on-primary-deep leading-tight">
                  CARIOCA
                </span>
                <span className="font-label text-xs font-semibold text-electric-yellow leading-tight">
                  Painel do David
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Alternar menu administrativo"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-primary text-on-primary border border-outline"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                {mobileNavOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>

          <nav
            aria-label="Menu administrativo"
            className={`${
              mobileNavOpen ? 'flex' : 'hidden'
            } lg:flex flex-col gap-1 p-2`}
          >
            {navItems.map((item) => {
              const active = adminModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAdminModule(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-[8px] font-label text-sm font-semibold transition-colors text-left ${
                    active
                      ? 'bg-primary text-electric-yellow'
                      : 'text-primary-container hover:bg-primary hover:text-on-primary'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="font-mono text-xs bg-electric-yellow text-on-electric-yellow px-2 py-0.5 rounded-full tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex p-4 border-t border-primary items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="font-label text-sm font-semibold text-on-primary-deep">
              David
            </span>
            <span className="font-body text-xs text-electric-yellow">
              Administrador
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setView('site')}
              title="Ver site público"
              aria-label="Ver site público"
              className="p-2 rounded bg-primary text-on-primary hover:text-electric-yellow"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                public
              </span>
            </button>
            <button
              type="button"
              onClick={signOutSession}
              title="Sair com segurança"
              aria-label="Sair com segurança"
              className="p-2 rounded bg-primary text-on-primary hover:text-electric-yellow"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                logout
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-surface border-b border-outline-variant px-4 md:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div>
            <h1 className="font-headline text-2xl font-semibold text-primary">
              Dashboard de Gestão — Carioca Soluções Elétricas
            </h1>
            <p className="font-body text-xs text-on-surface-muted">
              Cascavel-PR · Fuso horário America/Sao_Paulo · Quinta-feira, 17/12/2026
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBlockModalOpen(true)}
              className="inline-flex items-center gap-1.5 bg-surface-subtle text-primary border border-outline-variant px-4 py-2 rounded-[10px] font-label text-sm font-semibold hover:border-primary whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                block
              </span>
              <span>Bloquear horário</span>
            </button>
            <button
              type="button"
              onClick={() => setNewAptModalOpen(true)}
              className="inline-flex items-center gap-1.5 bg-electric-yellow text-on-electric-yellow px-4 py-2 rounded-[10px] font-label text-sm font-semibold hover:bg-yellow-container whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                add
              </span>
              <span>Novo compromisso</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 flex flex-col gap-8">
          {/* 1. DASHBOARD PRINCIPAL */}
          {adminModule === 'dashboard' && (
            <>
              {/* 8 Métricas Oficiais */}
              <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <article className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Total de clientes
                  </span>
                  <span className="font-headline text-[26px] leading-[32px] font-bold text-primary tabular-nums">
                    {39 + clients.length}
                  </span>
                </article>
                <article className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Agendamentos de hoje
                  </span>
                  <span className="font-headline text-[26px] leading-[32px] font-bold text-primary tabular-nums">
                    3
                  </span>
                </article>
                <article className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Próximos atendimentos
                  </span>
                  <span className="font-headline text-[26px] leading-[32px] font-bold text-primary tabular-nums">
                    {pendingAptsCount + confirmedAptsCount + 3}
                  </span>
                </article>
                <article className="bg-yellow-container border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-yellow-container">
                    Solicitações pendentes
                  </span>
                  <span className="font-headline text-[26px] leading-[32px] font-bold text-on-yellow-container tabular-nums">
                    {pendingAptsCount}
                  </span>
                </article>
                <article className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Serviços confirmados
                  </span>
                  <span className="font-headline text-[26px] leading-[32px] font-bold text-primary tabular-nums">
                    {confirmedAptsCount + 3}
                  </span>
                </article>
                <article className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Serviços concluídos
                  </span>
                  <span className="font-headline text-[26px] leading-[32px] font-bold text-success tabular-nums">
                    {completedAptsCount + 26}
                  </span>
                </article>
                <article className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Cancelamentos
                  </span>
                  <span className="font-headline text-[26px] leading-[32px] font-bold text-error tabular-nums">
                    {cancelledAptsCount + 1}
                  </span>
                </article>
                <article className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Orçamentos recebidos
                  </span>
                  <span className="font-headline text-[26px] leading-[32px] font-bold text-primary tabular-nums">
                    {quotes.length + 4}
                  </span>
                </article>
              </section>

              {/* Solicitações + Minha Disponibilidade */}
              <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-8 bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-headline text-xl font-semibold text-primary">
                        Solicitações e Agenda Recente
                      </h2>
                      <p className="font-body text-xs text-on-surface-muted">
                        Confirme, recuse ou gerencie reservas temporárias sem conflito de horário.
                      </p>
                    </div>
                    <span className="font-label text-xs font-semibold bg-yellow-container text-on-yellow-container px-2.5 py-1 rounded-full">
                      Controle de conflitos ativo
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant">
                          <th className="py-2.5 pr-3 font-label text-xs font-semibold text-on-surface-muted">
                            Cliente
                          </th>
                          <th className="py-2.5 pr-3 font-label text-xs font-semibold text-on-surface-muted">
                            Serviço
                          </th>
                          <th className="py-2.5 pr-3 font-label text-xs font-semibold text-on-surface-muted">
                            Data / Horário
                          </th>
                          <th className="py-2.5 pr-3 font-label text-xs font-semibold text-on-surface-muted">
                            Status
                          </th>
                          <th className="py-2.5 font-label text-xs font-semibold text-on-surface-muted text-right">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {appointments
                          .filter((a) => a.status !== 'Concluído')
                          .slice(0, 6)
                          .map((apt) => (
                            <tr key={apt.id}>
                              <td className="py-3 pr-3">
                                <div className="font-label text-sm font-semibold text-primary">
                                  {apt.clientName}
                                </div>
                                <div className="font-body text-xs text-on-surface-muted">
                                  {apt.clientNeighborhood} · Cascavel
                                </div>
                              </td>
                              <td className="py-3 pr-3 font-body text-xs text-on-surface">
                                {apt.serviceName}
                              </td>
                              <td className="py-3 pr-3 font-mono text-xs text-on-surface tabular-nums">
                                {apt.date.slice(0, 5)} · {apt.time}
                              </td>
                              <td className="py-3 pr-3">
                                <span
                                  className={`font-label text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                    apt.status === 'Confirmado'
                                      ? 'bg-success text-on-success'
                                      : apt.status === 'Recusado' ||
                                        apt.status === 'Cancelado'
                                      ? 'bg-error text-on-error'
                                      : 'bg-yellow-container text-on-yellow-container'
                                  }`}
                                >
                                  {apt.status}
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                {apt.status === 'Pendente' ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateAppointmentStatus(
                                          apt.id,
                                          'Confirmado'
                                        )
                                      }
                                      className="bg-primary text-on-primary px-2.5 py-1 rounded font-label text-xs font-semibold hover:bg-primary-deep"
                                    >
                                      Confirmar
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateAppointmentStatus(
                                          apt.id,
                                          'Recusado'
                                        )
                                      }
                                      className="bg-surface-subtle text-error border border-outline-variant px-2.5 py-1 rounded font-label text-xs font-semibold hover:bg-surface-muted"
                                    >
                                      Recusar
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-1.5">
                                    {apt.status === 'Confirmado' && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateAppointmentStatus(
                                            apt.id,
                                            'Concluído',
                                            apt.price || 180
                                          )
                                        }
                                        className="bg-primary text-on-primary px-2.5 py-1 rounded font-label text-xs font-semibold hover:bg-primary-deep"
                                      >
                                        Concluir
                                      </button>
                                    )}
                                    <a
                                      href={buildWhatsAppUrl(
                                        `Olá, ${apt.clientName}! Sobre seu agendamento de ${apt.serviceName} em ${apt.date} às ${apt.time}.`
                                      )}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 bg-whatsapp-green text-on-whatsapp-green px-2.5 py-1 rounded font-label text-xs font-semibold"
                                    >
                                      WhatsApp
                                    </a>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Módulo MINHA DISPONIBILIDADE */}
                <div className="xl:col-span-4 bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-lg font-semibold text-primary">
                      MINHA DISPONIBILIDADE
                    </h2>
                    <span
                      className="material-symbols-outlined text-primary"
                      aria-hidden="true"
                    >
                      edit_calendar
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="bg-surface-subtle rounded-[10px] p-3 flex items-center justify-between">
                      <span className="font-label text-sm font-semibold text-on-surface">
                        Segunda a sexta
                      </span>
                      <span className="font-mono text-xs text-primary tabular-nums">
                        {availability.weekdaysLabel}
                      </span>
                    </div>
                    <div className="bg-surface-subtle rounded-[10px] p-3 flex items-center justify-between">
                      <span className="font-label text-sm font-semibold text-on-surface">
                        Almoço
                      </span>
                      <span className="font-mono text-xs text-on-surface-muted tabular-nums">
                        {availability.lunchLabel}
                      </span>
                    </div>
                    <div className="bg-surface-subtle rounded-[10px] p-3 flex items-center justify-between">
                      <span className="font-label text-sm font-semibold text-on-surface">
                        Sábado
                      </span>
                      <span className="font-mono text-xs text-primary tabular-nums">
                        {availability.saturdayLabel}
                      </span>
                    </div>
                    <div className="bg-surface-subtle rounded-[10px] p-3 flex items-center justify-between">
                      <span className="font-label text-sm font-semibold text-on-surface-muted">
                        Domingo
                      </span>
                      <span className="font-label text-xs font-semibold bg-surface-muted text-on-surface-muted px-2.5 py-0.5 rounded-full">
                        {availability.sundayLabel}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAdminModule('disponibilidade')}
                    className="w-full inline-flex items-center justify-center gap-1.5 bg-primary text-on-primary px-4 py-2.5 rounded-[10px] font-label text-sm font-semibold hover:bg-primary-deep"
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      tune
                    </span>
                    <span>Editar horários e bloqueios</span>
                  </button>
                </div>
              </section>

              {/* Controle Financeiro — Dezembro 2026 */}
              <section className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-xl font-semibold text-primary">
                      Controle Financeiro — Dezembro 2026
                    </h2>
                    <p className="font-body text-xs text-on-surface-muted">
                      Separação clara entre valores previstos em orçamentos, faturados e efetivamente pagos.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 no-print">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="bg-surface-subtle text-primary border border-outline-variant px-3 py-2 rounded-[8px] font-label text-xs font-semibold hover:border-primary"
                    >
                      Exportar PDF
                    </button>
                    <button
                      type="button"
                      onClick={exportCsv}
                      className="bg-surface-subtle text-primary border border-outline-variant px-3 py-2 rounded-[8px] font-label text-xs font-semibold hover:border-primary"
                    >
                      Exportar Excel
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-surface-subtle border border-outline-variant rounded-[10px] p-4 flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-on-surface-muted">
                      Receita efetivamente paga
                    </span>
                    <span className="font-headline text-2xl font-semibold text-success tabular-nums">
                      {formatBRL(financialTotals.receita)}
                    </span>
                  </div>
                  <div className="bg-surface-subtle border border-outline-variant rounded-[10px] p-4 flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-on-surface-muted">
                      Valores previstos (orçamentos)
                    </span>
                    <span className="font-headline text-2xl font-semibold text-primary tabular-nums">
                      {formatBRL(financialTotals.previsto)}
                    </span>
                  </div>
                  <div className="bg-surface-subtle border border-outline-variant rounded-[10px] p-4 flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-on-surface-muted">
                      Despesas (materiais / desloc.)
                    </span>
                    <span className="font-headline text-2xl font-semibold text-error tabular-nums">
                      {formatBRL(financialTotals.despesa)}
                    </span>
                  </div>
                  <div className="bg-primary text-on-primary rounded-[10px] p-4 flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-electric-yellow">
                      Saldo líquido estimado
                    </span>
                    <span className="font-headline text-2xl font-semibold text-on-primary tabular-nums">
                      {formatBRL(financialTotals.saldo)}
                    </span>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* 2. AGENDA & SOLICITAÇÕES */}
          {(adminModule === 'agenda' || adminModule === 'solicitacoes') && (
            <section className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-xl font-semibold text-primary">
                    {adminModule === 'agenda'
                      ? 'Agenda Completa de Atendimentos'
                      : 'Solicitações Pendentes de Confirmação'}
                  </h2>
                  <p className="font-body text-xs text-on-surface-muted">
                    Gerencie horários, confirme visitas e finalize serviços realizados.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant">
                      <th className="py-2.5 pr-3 font-label text-xs font-semibold text-on-surface-muted">
                        Cliente / Endereço
                      </th>
                      <th className="py-2.5 pr-3 font-label text-xs font-semibold text-on-surface-muted">
                        Serviço
                      </th>
                      <th className="py-2.5 pr-3 font-label text-xs font-semibold text-on-surface-muted">
                        Data / Hora
                      </th>
                      <th className="py-2.5 pr-3 font-label text-xs font-semibold text-on-surface-muted">
                        Status
                      </th>
                      <th className="py-2.5 font-label text-xs font-semibold text-on-surface-muted text-right">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {appointments
                      .filter((a) =>
                        adminModule === 'solicitacoes'
                          ? a.status === 'Pendente'
                          : a.status !== 'Concluído'
                      )
                      .map((apt) => (
                        <tr key={apt.id}>
                          <td className="py-3 pr-3">
                            <div className="font-label text-sm font-semibold text-primary">
                              {apt.clientName}
                            </div>
                            <div className="font-body text-xs text-on-surface-muted">
                              {apt.clientAddress}
                            </div>
                          </td>
                          <td className="py-3 pr-3">
                            <div className="font-body text-xs font-semibold text-on-surface">
                              {apt.serviceName}
                            </div>
                            <div className="font-body text-xs text-on-surface-muted max-w-xs truncate">
                              {apt.description}
                            </div>
                          </td>
                          <td className="py-3 pr-3 font-mono text-xs tabular-nums">
                            {apt.date} · {apt.time}
                          </td>
                          <td className="py-3 pr-3">
                            <span
                              className={`font-label text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                apt.status === 'Confirmado'
                                  ? 'bg-success text-on-success'
                                  : apt.status === 'Recusado' ||
                                    apt.status === 'Cancelado'
                                  ? 'bg-error text-on-error'
                                  : 'bg-yellow-container text-on-yellow-container'
                              }`}
                            >
                              {apt.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {apt.status === 'Pendente' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateAppointmentStatus(
                                        apt.id,
                                        'Confirmado'
                                      )
                                    }
                                    className="bg-primary text-on-primary px-2.5 py-1 rounded font-label text-xs font-semibold"
                                  >
                                    Confirmar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateAppointmentStatus(apt.id, 'Recusado')
                                    }
                                    className="bg-surface-subtle text-error border border-outline-variant px-2.5 py-1 rounded font-label text-xs font-semibold"
                                  >
                                    Recusar
                                  </button>
                                </>
                              )}
                              {apt.status === 'Confirmado' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateAppointmentStatus(
                                      apt.id,
                                      'Concluído',
                                      apt.price || 200
                                    )
                                  }
                                  className="bg-success text-on-success px-2.5 py-1 rounded font-label text-xs font-semibold"
                                >
                                  Concluir (R$ 200)
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 3. CLIENTES */}
          {adminModule === 'clientes' && (
            <section className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="font-headline text-xl font-semibold text-primary">
                  Cadastro de Clientes — Cascavel-PR
                </h2>
                <input
                  type="search"
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder="Buscar cliente ou bairro..."
                  className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {clients
                  .filter(
                    (c) =>
                      c.name
                        .toLowerCase()
                        .includes(clientSearch.toLowerCase()) ||
                      c.neighborhood
                        .toLowerCase()
                        .includes(clientSearch.toLowerCase())
                  )
                  .map((c) => (
                    <article
                      key={c.id}
                      className="bg-surface-subtle border border-outline-variant rounded-xl p-4 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-title text-base font-semibold text-primary">
                          {c.name}
                        </h3>
                        <span className="font-mono text-xs text-primary tabular-nums">
                          {c.totalServices} atend.
                        </span>
                      </div>
                      <p className="font-body text-xs text-on-surface-muted">
                        {c.address}
                      </p>
                      <p className="font-mono text-xs text-on-surface">
                        {c.whatsapp}
                      </p>
                      <a
                        href={buildWhatsAppUrl(
                          `Olá, ${c.name}! Aqui é o David da Carioca Soluções Elétricas.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center justify-center gap-1 bg-whatsapp-green text-on-whatsapp-green py-2 rounded-[8px] font-label text-xs font-semibold"
                      >
                        Falar no WhatsApp
                      </a>
                    </article>
                  ))}
              </div>
            </section>
          )}

          {/* 4. ORÇAMENTOS */}
          {adminModule === 'orcamentos' && (
            <section className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
              <h2 className="font-headline text-xl font-semibold text-primary">
                Orçamentos Recebidos
              </h2>
              <div className="flex flex-col gap-4">
                {quotes.map((q) => (
                  <article
                    key={q.id}
                    className="bg-surface-subtle border border-outline-variant rounded-xl p-5 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-semibold text-primary">
                          {q.code} · {q.createdAtLabel}
                        </span>
                        <h3 className="font-title text-lg font-semibold text-primary">
                          {q.serviceName} — {q.clientName}
                        </h3>
                        <p className="font-body text-xs text-on-surface-muted">
                          {q.address} · Contato preferencial: {q.contactPeriod}
                        </p>
                      </div>
                      <span className="font-label text-xs font-semibold bg-yellow-container text-on-yellow-container px-2.5 py-1 rounded-full">
                        {q.status}
                      </span>
                    </div>
                    <p className="font-body text-sm text-on-surface">
                      {q.description}
                    </p>
                    {typeof q.estimatedValue === 'number' && (
                      <div className="font-mono text-sm font-semibold text-success">
                        Valor informado: {formatBRL(q.estimatedValue)}
                      </div>
                    )}

                    {editingQuoteId === q.id ? (
                      <div className="bg-surface border border-outline-variant rounded-[10px] p-4 flex flex-col gap-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="flex flex-col gap-1">
                            <span className="font-label text-xs font-semibold text-primary">
                              Valor estimado (R$)
                            </span>
                            <input
                              type="number"
                              step="0.01"
                              value={quoteEstimateInput}
                              onChange={(e) =>
                                setQuoteEstimateInput(e.target.value)
                              }
                              placeholder="Ex: 350.00"
                              className="rounded-[8px] border border-outline-variant px-3 py-2 font-mono text-sm"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="font-label text-xs font-semibold text-primary">
                              Observações técnicas
                            </span>
                            <input
                              type="text"
                              value={quoteNotesInput}
                              onChange={(e) =>
                                setQuoteNotesInput(e.target.value)
                              }
                              placeholder="Materiais inclusos, prazo..."
                              className="rounded-[8px] border border-outline-variant px-3 py-2 font-body text-sm"
                            />
                          </label>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingQuoteId(null)}
                            className="px-3 py-1.5 rounded border border-outline-variant font-label text-xs font-semibold"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const val = Number(quoteEstimateInput);
                              await updateQuoteAdmin(
                                q.id,
                                'Orçado' as QuoteStatus,
                                Number.isFinite(val) && val > 0
                                  ? val
                                  : undefined,
                                quoteNotesInput
                              );
                              setEditingQuoteId(null);
                            }}
                            className="px-4 py-1.5 rounded bg-primary text-on-primary font-label text-xs font-semibold"
                          >
                            Enviar valor ao cliente
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-outline-variant">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingQuoteId(q.id);
                            setQuoteEstimateInput(
                              q.estimatedValue ? String(q.estimatedValue) : ''
                            );
                            setQuoteNotesInput(q.adminNotes || '');
                          }}
                          className="bg-primary text-on-primary px-3 py-1.5 rounded-[8px] font-label text-xs font-semibold"
                        >
                          Informar valor estimado
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuoteAdmin(q.id, 'Em análise')
                          }
                          className="bg-surface text-primary border border-outline-variant px-3 py-1.5 rounded-[8px] font-label text-xs font-semibold"
                        >
                          Marcar em análise
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 5. SERVIÇOS */}
          {adminModule === 'servicos' && (
            <section className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
              <h2 className="font-headline text-xl font-semibold text-primary">
                Catálogo de Serviços (9 categorias oficiais)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {services.map((s) => (
                  <article
                    key={s.id}
                    className="bg-surface-subtle border border-outline-variant rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded bg-yellow-container text-on-yellow-container flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined" aria-hidden="true">
                          {s.icon}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-title text-base font-semibold text-primary">
                          {s.name}
                        </h3>
                        <p className="font-body text-xs text-on-surface-muted">
                          {s.description}
                        </p>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-outline-variant flex items-center justify-between">
                      <span
                        className={`font-label text-xs font-semibold ${
                          s.active ? 'text-success' : 'text-on-surface-muted'
                        }`}
                      >
                        {s.active ? 'Ativo no site' : 'Pausado'}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleServiceActive(s.id)}
                        className="font-label text-xs font-semibold text-primary hover:underline"
                      >
                        {s.active ? 'Pausar' : 'Ativar'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 6. DISPONIBILIDADE */}
          {adminModule === 'disponibilidade' && (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await updateAvailability({
                    ...availability,
                    weekdaysLabel,
                    lunchLabel,
                    saturdayLabel,
                  });
                }}
                className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4"
              >
                <h2 className="font-headline text-xl font-semibold text-primary">
                  Horários Padrão de Atendimento
                </h2>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Segunda a sexta
                  </span>
                  <input
                    type="text"
                    value={weekdaysLabel}
                    onChange={(e) => setWeekdaysLabel(e.target.value)}
                    className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Intervalo de almoço
                  </span>
                  <input
                    type="text"
                    value={lunchLabel}
                    onChange={(e) => setLunchLabel(e.target.value)}
                    className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Sábado
                  </span>
                  <input
                    type="text"
                    value={saturdayLabel}
                    onChange={(e) => setSaturdayLabel(e.target.value)}
                    className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm"
                  />
                </label>
                <button
                  type="submit"
                  className="bg-primary text-on-primary py-2.5 rounded-[10px] font-label text-sm font-semibold hover:bg-primary-deep"
                >
                  Salvar horários
                </button>
              </form>

              <div className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-xl font-semibold text-primary">
                    Datas Bloqueadas & Bairros
                  </h2>
                  <button
                    type="button"
                    onClick={() => setBlockModalOpen(true)}
                    className="bg-electric-yellow text-on-electric-yellow px-3 py-1.5 rounded-[8px] font-label text-xs font-semibold"
                  >
                    + Bloquear data
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {availability.blockedDates.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleBlockedDate(d)}
                      title="Clique para desbloquear"
                      className="inline-flex items-center gap-1.5 bg-surface-subtle border border-outline-variant px-3 py-1.5 rounded-full font-mono text-xs text-primary hover:border-error hover:text-error"
                    >
                      <span>{d}</span>
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        close
                      </span>
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-outline-variant flex flex-col gap-2">
                  <span className="font-label text-xs font-semibold text-primary">
                    Bairros atendidos em Cascavel-PR
                  </span>
                  <div className="flex flex-wrap gap-1.5 text-xs text-on-surface-muted">
                    {availability.servedNeighborhoods.join(' · ')}
                  </div>
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={newNeighborhood}
                      onChange={(e) => setNewNeighborhood(e.target.value)}
                      placeholder="Adicionar bairro..."
                      className="flex-1 rounded-[8px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!newNeighborhood.trim()) return;
                        await updateAvailability({
                          ...availability,
                          servedNeighborhoods: [
                            ...availability.servedNeighborhoods,
                            newNeighborhood.trim(),
                          ],
                        });
                        setNewNeighborhood('');
                      }}
                      className="bg-primary text-on-primary px-4 py-2 rounded-[8px] font-label text-xs font-semibold"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 7. HISTÓRICO */}
          {adminModule === 'historico' && (
            <section className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
              <h2 className="font-headline text-xl font-semibold text-primary">
                Histórico de Serviços Concluídos
              </h2>
              <div className="flex flex-col gap-3">
                {appointments
                  .filter((a) => a.status === 'Concluído')
                  .map((apt) => (
                    <article
                      key={apt.id}
                      className="bg-surface-subtle border border-outline-variant rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <h3 className="font-title text-base font-semibold text-primary">
                          {apt.serviceName} — {apt.clientName}
                        </h3>
                        <p className="font-body text-xs text-on-surface-muted">
                          {apt.date} · {apt.clientAddress}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold text-success tabular-nums">
                        {formatBRL(apt.price || 0)}
                      </span>
                    </article>
                  ))}
              </div>
            </section>
          )}

          {/* 8. GALERIA */}
          {adminModule === 'galeria' && (
            <section className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
              <h2 className="font-headline text-xl font-semibold text-primary">
                Gerenciar Galeria do Site
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!galFile) return;
                  await addGalleryItem({
                    title: galTitle.trim() || 'Serviço executado',
                    category: galCat,
                    mediaType: galFile.type.startsWith('video/')
                      ? 'video'
                      : 'photo',
                    mediaUrl: URL.createObjectURL(galFile),
                  });
                  setGalTitle('');
                  setGalFile(null);
                }}
                className="bg-surface-subtle border border-outline-variant rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
              >
                <input
                  type="file"
                  accept="image/*,video/*"
                  required
                  onChange={(e) =>
                    setGalFile(e.target.files ? e.target.files[0] : null)
                  }
                  className="text-xs"
                />
                <input
                  type="text"
                  required
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  placeholder="Título da foto/vídeo"
                  className="rounded-[8px] border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
                <select
                  value={galCat}
                  onChange={(e) => setGalCat(e.target.value)}
                  className="rounded-[8px] border border-outline-variant bg-surface px-3 py-2 text-sm"
                >
                  <option value="Quadros elétricos">Quadros elétricos</option>
                  <option value="Luminárias">Luminárias</option>
                  <option value="Instalações">Instalações</option>
                  <option value="Manutenção">Manutenção</option>
                </select>
                <button
                  type="submit"
                  className="bg-primary text-on-primary py-2 px-4 rounded-[8px] font-label text-xs font-semibold"
                >
                  Publicar na galeria
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {gallery.map((g) => (
                  <article
                    key={g.id}
                    className="bg-surface-subtle border border-outline-variant rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <SafeImage
                      src={g.mediaUrl}
                      alt={g.title}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-label text-xs text-primary font-semibold truncate">
                          {g.title}
                        </div>
                        <div className="font-body text-xs text-on-surface-muted">
                          {g.category}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeGalleryItem(g.id)}
                        className="text-error font-label text-xs font-semibold shrink-0"
                      >
                        Remover
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 9. AVALIAÇÕES */}
          {adminModule === 'avaliacoes' && (
            <section className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
              <h2 className="font-headline text-xl font-semibold text-primary">
                Moderação de Avaliações de Clientes
              </h2>
              <div className="flex flex-col gap-3">
                {reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="bg-surface-subtle border border-outline-variant rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-label text-sm font-semibold text-primary">
                          {rev.clientName}
                        </span>
                        <span className="font-mono text-xs text-on-surface-muted">
                          {rev.rating}/5 · {rev.serviceName} · {rev.dateLabel}
                        </span>
                      </div>
                      <p className="font-body text-sm text-on-surface">
                        “{rev.comment}”
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toggleReviewApproval(rev.id, !rev.approved)
                      }
                      className={`px-3 py-1.5 rounded-[8px] font-label text-xs font-semibold shrink-0 ${
                        rev.approved
                          ? 'bg-success text-on-success'
                          : 'bg-electric-yellow text-on-electric-yellow'
                      }`}
                    >
                      {rev.approved ? 'Publicada (Ocultar)' : 'Aprovar e Publicar'}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 10. FINANCEIRO */}
          {adminModule === 'financeiro' && (
            <section className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-xl font-semibold text-primary">
                  Movimentações Financeiras
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="bg-surface-subtle border border-outline-variant px-3 py-1.5 rounded-[8px] font-label text-xs font-semibold text-primary"
                  >
                    Exportar PDF
                  </button>
                  <button
                    type="button"
                    onClick={exportCsv}
                    className="bg-surface-subtle border border-outline-variant px-3 py-1.5 rounded-[8px] font-label text-xs font-semibold text-primary"
                  >
                    Exportar Excel
                  </button>
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const val = Number(finAmount);
                  if (!finTitle.trim() || !Number.isFinite(val) || val <= 0) {
                    return;
                  }
                  await addFinancialEntry({
                    title: finTitle.trim(),
                    category: finCategory,
                    amount: val,
                    dateLabel: finDate,
                  });
                  setFinTitle('');
                  setFinAmount('');
                }}
                className="bg-surface-subtle border border-outline-variant rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
              >
                <input
                  type="text"
                  required
                  value={finTitle}
                  onChange={(e) => setFinTitle(e.target.value)}
                  placeholder="Descrição do lançamento"
                  className="md:col-span-2 rounded-[8px] border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
                <select
                  value={finCategory}
                  onChange={(e) =>
                    setFinCategory(
                      e.target.value as 'receita' | 'previsto' | 'despesa'
                    )
                  }
                  className="rounded-[8px] border border-outline-variant bg-surface px-3 py-2 text-sm"
                >
                  <option value="receita">Receita paga</option>
                  <option value="previsto">Previsto (orçamento)</option>
                  <option value="despesa">Despesa</option>
                </select>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={finAmount}
                  onChange={(e) => setFinAmount(e.target.value)}
                  placeholder="Valor (R$)"
                  className="rounded-[8px] border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                />
                <button
                  type="submit"
                  className="bg-primary text-on-primary py-2 px-4 rounded-[8px] font-label text-xs font-semibold"
                >
                  Lançar
                </button>
              </form>

              <div className="divide-y divide-outline-variant">
                {financials.map((f) => (
                  <div
                    key={f.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-label text-sm font-semibold text-on-surface">
                        {f.title}
                      </div>
                      <div className="font-mono text-xs text-on-surface-muted">
                        {f.dateLabel} · {f.category}
                      </div>
                    </div>
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        f.category === 'despesa'
                          ? 'text-error'
                          : f.category === 'receita'
                          ? 'text-success'
                          : 'text-primary'
                      }`}
                    >
                      {f.category === 'despesa' ? '- ' : ''}
                      {formatBRL(f.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 11. CONFIGURAÇÕES */}
          {adminModule === 'configuracoes' && (
            <section className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-4 max-w-2xl">
              <h2 className="font-headline text-xl font-semibold text-primary">
                Configurações da Conta & Nuvem
              </h2>
              <p className="font-body text-sm text-on-surface-muted">
                Conecte sua conta Google de administrador para sincronizar agendamentos, orçamentos e galeria em tempo real no Firestore.
              </p>
              <div className="bg-surface-subtle border border-outline-variant rounded-xl p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-label text-sm font-semibold text-primary">
                    {firebaseUser
                      ? `Conectado: ${firebaseUser.email}`
                      : 'Modo local ativo (sem conta Google vinculada)'}
                  </div>
                  <div className="font-body text-xs text-on-surface-muted">
                    WhatsApp oficial configurado: +55 45 99801-4620
                  </div>
                </div>
                {!firebaseUser && (
                  <button
                    type="button"
                    onClick={() => signInGoogle('admin')}
                    className="bg-primary text-on-primary px-4 py-2 rounded-[8px] font-label text-xs font-semibold"
                  >
                    Conectar Google
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setView('site')}
                  className="bg-surface-subtle border border-outline-variant text-primary px-4 py-2 rounded-[8px] font-label text-xs font-semibold"
                >
                  Visualizar Site Institucional
                </button>
                <button
                  type="button"
                  onClick={() => setView('client-home')}
                  className="bg-surface-subtle border border-outline-variant text-primary px-4 py-2 rounded-[8px] font-label text-xs font-semibold"
                >
                  Visualizar App do Cliente
                </button>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Modal: Bloquear Horário / Data */}
      {blockModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAddBlockDate}
            className="bg-surface border border-outline-variant rounded-xl max-w-sm w-full p-6 flex flex-col gap-4 shadow-xl"
          >
            <h3 className="font-headline text-lg font-bold text-primary">
              Bloquear data na agenda
            </h3>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface-muted">
                Selecione a data
              </span>
              <input
                type="date"
                required
                value={newBlockDate}
                onChange={(e) => setNewBlockDate(e.target.value)}
                className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBlockModalOpen(false)}
                className="px-4 py-2 rounded-[8px] border border-outline-variant font-label text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-[8px] bg-primary text-on-primary font-label text-xs font-semibold"
              >
                Bloquear data
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Novo Compromisso */}
      {newAptModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateAdminAppointment}
            className="bg-surface border border-outline-variant rounded-xl max-w-md w-full p-6 flex flex-col gap-3 shadow-xl"
          >
            <h3 className="font-headline text-lg font-bold text-primary">
              Novo compromisso na agenda
            </h3>
            <input
              type="text"
              required
              value={aptClientName}
              onChange={(e) => setAptClientName(e.target.value)}
              placeholder="Nome do cliente"
              className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={aptNeighborhood}
                onChange={(e) => setAptNeighborhood(e.target.value)}
                placeholder="Bairro"
                className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 text-sm"
              />
              <input
                type="tel"
                value={aptPhone}
                onChange={(e) => setAptPhone(e.target.value)}
                placeholder="WhatsApp"
                className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm"
              />
            </div>
            <input
              type="text"
              value={aptAddress}
              onChange={(e) => setAptAddress(e.target.value)}
              placeholder="Endereço completo"
              className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 text-sm"
            />
            <select
              value={aptService}
              onChange={(e) => setAptService(e.target.value)}
              className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 text-sm"
            >
              {services.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={aptDate}
                onChange={(e) => setAptDate(e.target.value)}
                placeholder="DD/MM/AAAA"
                className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm"
              />
              <input
                type="text"
                required
                value={aptTime}
                onChange={(e) => setAptTime(e.target.value)}
                placeholder="HH:MM"
                className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm"
              />
            </div>
            <textarea
              rows={2}
              value={aptDesc}
              onChange={(e) => setAptDesc(e.target.value)}
              placeholder="Observações do serviço"
              className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewAptModalOpen(false)}
                className="px-4 py-2 rounded-[8px] border border-outline-variant font-label text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-[8px] bg-electric-yellow text-on-electric-yellow font-label text-xs font-semibold"
              >
                Confirmar na agenda
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
