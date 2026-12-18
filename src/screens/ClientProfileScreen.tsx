import React, { useState } from 'react';
import { ClientBottomNav } from '../components/ClientBottomNav';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../types';

export const ClientProfileScreen: React.FC = () => {
  const {
    profile,
    profileTab,
    setProfileTab,
    appointments,
    notifications,
    services,
    signOutSession,
    updateProfile,
    requestAccountDeletion,
    markNotificationRead,
    markAllNotificationsRead,
    submitReview,
  } = useApp();

  const [whatsapp, setWhatsapp] = useState(profile.whatsapp);
  const [phone, setPhone] = useState(profile.phone);
  const [addressLine, setAddressLine] = useState(
    `${profile.street}, ${profile.number} — ${profile.neighborhood}, ${profile.city}-${profile.state}`
  );
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Optional review form
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewService, setReviewService] = useState(
    services[0]?.name || 'Instalação de luminárias'
  );
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const completedHistory = appointments.filter(
    (a) =>
      a.status === 'Concluído' &&
      (a.clientId === profile.uid || a.clientName === profile.name)
  );

  const clientNotifications = notifications.filter(
    (n) => n.userId === profile.uid || n.userId === 'demo-mariana'
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      whatsapp,
      phone,
      street: addressLine.split(',')[0]?.trim() || profile.street,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    await submitReview({
      serviceName: reviewService,
      rating: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewComment('');
    setReviewOpen(false);
  };

  return (
    <div className="min-h-screen bg-surface-subtle text-on-surface flex flex-col">
      <div className="min-h-screen flex flex-col w-full max-w-3xl mx-auto bg-surface-subtle border-x border-outline-variant/60">
        {/* App Top Header */}
        <header className="sticky top-0 z-30 bg-primary text-on-primary px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <SafeImage
              src={ASSETS.logo}
              alt="Símbolo oficial Carioca Soluções Elétricas"
              className="w-10 h-10 rounded-sm object-contain bg-primary-deep shrink-0"
            />
            <div className="flex flex-col">
              <h1 className="font-headline text-base font-semibold text-on-primary leading-tight">
                {profile.name}
              </h1>
              <span className="font-label text-xs font-semibold text-electric-yellow leading-tight">
                Área do Cliente · {profile.city}-{profile.state}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={signOutSession}
            aria-label="Sair com segurança"
            title="Sair com segurança"
            className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-deep text-on-primary border border-outline hover:border-electric-yellow"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              logout
            </span>
          </button>
        </header>

        <main className="flex-1 flex flex-col gap-4 px-4 pt-4 pb-24">
          {/* Sub-navegação por abas */}
          <div
            role="tablist"
            aria-label="Seções da conta"
            className="grid grid-cols-3 gap-1 bg-surface p-1 rounded-xl border border-outline-variant"
          >
            {(
              [
                ['historico', 'Histórico'],
                ['notificacoes', 'Notificações'],
                ['perfil', 'Meu Perfil'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={profileTab === key}
                onClick={() => setProfileTab(key)}
                className={`py-2 px-2 rounded-[8px] font-label text-xs font-semibold transition-colors ${
                  profileTab === key
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-muted hover:text-primary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Painel 1: Histórico */}
          {profileTab === 'historico' && (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-xl font-semibold text-primary">
                  Meus atendimentos
                </h2>
                <span className="font-body text-xs text-on-surface-muted tabular-nums">
                  {completedHistory.length} registros
                </span>
              </div>

              {completedHistory.map((item) => (
                <article
                  key={item.id}
                  className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-2.5"
                >
                  <header className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-title text-base font-semibold text-primary">
                        {item.serviceName}
                      </h3>
                      <p className="font-mono text-xs text-on-surface-muted tabular-nums">
                        {item.date} · {item.time}
                      </p>
                    </div>
                    <span className="font-label text-xs font-semibold bg-success text-on-success px-2.5 py-0.5 rounded-full shrink-0">
                      Concluído
                    </span>
                  </header>
                  <p className="font-body text-xs text-on-surface-muted">
                    {item.description}
                  </p>
                  <div className="pt-2 border-t border-outline-variant flex items-center justify-between gap-2">
                    <span className="font-body text-xs text-on-surface-muted">
                      Concluído em {item.date}
                    </span>
                    <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                      R${' '}
                      {(item.price || 0)
                        .toFixed(2)
                        .replace('.', ',')}
                    </span>
                  </div>
                </article>
              ))}

              <div className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-title text-sm font-semibold text-primary">
                    Avaliar atendimento recebido
                  </span>
                  <button
                    type="button"
                    onClick={() => setReviewOpen((prev) => !prev)}
                    className="font-label text-xs font-semibold text-primary hover:underline"
                  >
                    {reviewOpen ? 'Fechar' : 'Escrever avaliação'}
                  </button>
                </div>

                {reviewOpen && (
                  <form
                    onSubmit={handleReviewSubmit}
                    className="flex flex-col gap-3 pt-2 border-t border-outline-variant"
                  >
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-semibold text-on-surface-muted">
                        Serviço
                      </span>
                      <select
                        value={reviewService}
                        onChange={(e) => setReviewService(e.target.value)}
                        className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="font-label text-xs font-semibold text-on-surface-muted">
                        Nota:
                      </span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-0.5 text-electric-yellow"
                        >
                          <span
                            className={`material-symbols-outlined ${
                              star <= reviewRating
                                ? 'material-symbols-filled'
                                : ''
                            }`}
                            aria-hidden="true"
                          >
                            star
                          </span>
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Conte como foi o atendimento..."
                      className="rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm"
                    />
                    <button
                      type="submit"
                      className="bg-primary text-on-primary py-2 rounded-[10px] font-label text-xs font-semibold hover:bg-primary-deep"
                    >
                      Enviar avaliação para moderação
                    </button>
                  </form>
                )}
              </div>
            </section>
          )}

          {/* Painel 2: Notificações */}
          {profileTab === 'notificacoes' && (
            <section className="flex flex-col gap-3">
              <div className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="material-symbols-outlined text-primary"
                    aria-hidden="true"
                  >
                    notifications_active
                  </span>
                  <span className="font-label text-sm font-semibold text-on-surface">
                    Alertas push (FCM / APNs)
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={profile.pushEnabled}
                  onChange={(e) =>
                    updateProfile({ pushEnabled: e.target.checked })
                  }
                  aria-label="Ativar notificações push"
                  className="rounded border-outline-variant text-primary focus:ring-primary"
                />
              </div>

              {clientNotifications.some((n) => !n.read) && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="font-label text-xs font-semibold text-primary hover:underline"
                  >
                    Marcar todas como lidas
                  </button>
                </div>
              )}

              {clientNotifications.map((n) => (
                <article
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={`cursor-pointer bg-surface rounded-xl p-4 flex flex-col gap-1 border transition-colors ${
                    n.read ? 'border-outline-variant' : 'border-primary'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-xs font-semibold text-primary">
                      {n.title}
                    </span>
                    <span className="font-mono text-xs text-on-surface-muted tabular-nums">
                      {n.timeLabel}
                    </span>
                  </div>
                  <p className="font-body text-xs text-on-surface-muted">
                    {n.message}
                  </p>
                </article>
              ))}
            </section>
          )}

          {/* Painel 3: Meu Perfil e LGPD */}
          {profileTab === 'perfil' && (
            <section className="flex flex-col gap-4">
              <form
                onSubmit={handleSaveProfile}
                className="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col gap-3"
              >
                <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                  Dados cadastrais
                </span>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    WhatsApp
                  </span>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Telefone
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-on-surface-muted">
                    Endereço (Cascavel-PR)
                  </span>
                  <input
                    type="text"
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-1 w-full bg-primary text-on-primary py-2.5 rounded-[10px] font-label text-sm font-semibold hover:bg-primary-deep transition-colors"
                >
                  Salvar alterações
                </button>
              </form>

              {/* Ação LGPD isolada */}
              <div className="bg-surface border border-error rounded-xl p-5 flex flex-col gap-3">
                <span className="font-label text-xs font-semibold text-error uppercase tracking-wider">
                  Privacidade e LGPD
                </span>
                <p className="font-body text-xs text-on-surface-muted">
                  Você pode solicitar a exclusão da sua conta e dos seus dados pessoais a qualquer momento, conforme a Lei Geral de Proteção de Dados.
                </p>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmOpen(true)}
                  className="w-full bg-surface-subtle text-error border border-error py-2.5 rounded-[10px] font-label text-sm font-semibold hover:bg-error hover:text-on-error transition-colors"
                >
                  Solicitar exclusão de conta
                </button>
              </div>
            </section>
          )}
        </main>

        <ClientBottomNav active="perfil" />
      </div>

      {/* Modal de Confirmação LGPD */}
      {deleteConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-surface border border-outline-variant rounded-xl max-w-sm w-full p-6 flex flex-col gap-4 shadow-xl">
            <h3 className="font-headline text-lg font-bold text-error">
              Confirmar exclusão de conta
            </h3>
            <p className="font-body text-sm text-on-surface-muted">
              Tem certeza de que deseja solicitar a exclusão dos seus dados pessoais conforme a LGPD?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 rounded-[8px] border border-outline-variant font-label text-xs font-semibold text-on-surface"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={async () => {
                  setDeleteConfirmOpen(false);
                  await requestAccountDeletion();
                }}
                className="px-4 py-2 rounded-[8px] bg-error text-on-error font-label text-xs font-semibold"
              >
                Confirmar exclusão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
