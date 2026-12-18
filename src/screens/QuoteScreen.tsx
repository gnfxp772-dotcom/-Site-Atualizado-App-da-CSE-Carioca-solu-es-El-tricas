import React, { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { ASSETS, ContactPeriod, QuoteRequest } from '../types';

export const QuoteScreen: React.FC = () => {
  const {
    services,
    profile,
    preselectedService,
    setView,
    createQuote,
  } = useApp();

  const [selectedService, setSelectedService] = useState(
    preselectedService || 'Manutenção de quadros elétricos'
  );
  const [description, setDescription] = useState(
    'Quadro de distribuição apresentando aquecimento no disjuntor do chuveiro e necessidade de identificação dos circuitos.'
  );
  const [address, setAddress] = useState(
    `${profile.street}, ${profile.number} — ${profile.neighborhood}, ${profile.city}-${profile.state}`
  );
  const [contactPeriod, setContactPeriod] = useState<ContactPeriod>('Manhã');
  const [photoUrls, setPhotoUrls] = useState<string[]>([ASSETS.panel]);
  const [submittedQuote, setSubmittedQuote] = useState<QuoteRequest | null>(
    null
  );

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const urls = files.map((f) => URL.createObjectURL(f));
    setPhotoUrls((prev) => [...prev, ...urls].slice(0, 6));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await createQuote({
      serviceName: selectedService,
      description,
      address,
      contactPeriod,
      photoUrls,
    });
    setSubmittedQuote(created);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-surface-subtle text-on-surface flex flex-col">
      <div className="min-h-screen flex flex-col w-full max-w-3xl mx-auto bg-surface-subtle border-x border-outline-variant/60">
        {/* Task Flow Header */}
        <header className="sticky top-0 z-30 bg-primary text-on-primary px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView('client-home')}
              aria-label="Voltar"
              className="inline-flex items-center justify-center w-10 h-10 rounded bg-primary-deep text-on-primary border border-outline transition-colors hover:border-electric-yellow"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <div className="flex flex-col">
              <h1 className="font-headline text-xl font-semibold text-on-primary leading-tight">
                Solicitar orçamento
              </h1>
              <span className="font-label text-xs font-semibold text-electric-yellow leading-tight">
                Análise direta pelo David
              </span>
            </div>
          </div>

          <SafeImage
            src={ASSETS.logo}
            alt="Símbolo Carioca Soluções Elétricas"
            className="w-9 h-9 rounded-sm object-contain bg-primary-deep shrink-0"
          />
        </header>

        <main className="flex-1 flex flex-col gap-5 px-4 pt-6 pb-12">
          {submittedQuote && (
            <section className="bg-surface border border-success rounded-xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 font-label text-xs font-semibold bg-success text-on-success px-2.5 py-1 rounded-full">
                  Solicitação registrada
                </span>
                <span className="font-mono text-sm text-primary font-semibold tabular-nums">
                  {submittedQuote.code}
                </span>
              </div>
              <h2 className="font-title text-base font-semibold text-primary">
                Pedido enviado para análise do David
              </h2>
              <p className="font-body text-xs text-on-surface-muted">
                Assim que o orçamento for avaliado, você receberá o valor estimado e o documento em PDF na sua Área do Cliente.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 bg-surface-subtle text-primary border border-outline-variant px-3 py-2 rounded-[8px] font-label text-xs font-semibold hover:border-primary"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    picture_as_pdf
                  </span>
                  <span>Imprimir / PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setView('client-home')}
                  className="inline-flex items-center gap-1.5 bg-primary text-on-primary px-3 py-2 rounded-[8px] font-label text-xs font-semibold hover:bg-primary-deep"
                >
                  <span>Voltar ao início</span>
                </button>
              </div>
            </section>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* 1. Serviço e Descrição */}
            <section className="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col gap-4">
              <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                1. Detalhes do serviço
              </span>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface-muted">
                  Serviço desejado
                </span>
                <select
                  required
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2.5 font-body text-[15px] text-on-surface focus:border-primary focus:outline-none"
                >
                  {services
                    .filter((s) => s.active)
                    .map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface-muted">
                  Descrição da necessidade
                </span>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explique o que precisa ser feito, quantidade de pontos ou sintomas observados..."
                  className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </section>

            {/* 2. Endereço */}
            <section className="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col gap-3">
              <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                2. Endereço do atendimento
              </span>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-on-surface-muted">
                  Rua, número e bairro (Cascavel-PR)
                </span>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2.5 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
            </section>

            {/* 3. Fotos Opcionais */}
            <section className="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                  3. Fotos opcionais
                </span>
                <span className="font-body text-xs text-on-surface-muted">
                  Ajuda na avaliação
                </span>
              </div>

              <label
                htmlFor="budget-photos-input"
                className="border border-dashed border-outline rounded-xl bg-surface-subtle p-4 flex flex-col items-center justify-center text-center gap-1 cursor-pointer hover:border-primary transition-colors"
              >
                <span
                  className="material-symbols-outlined text-primary text-2xl"
                  aria-hidden="true"
                >
                  add_a_photo
                </span>
                <span className="font-label text-sm font-semibold text-primary">
                  Anexar fotos do local
                </span>
                <span className="font-body text-xs text-on-surface-muted">
                  JPG ou PNG do quadro, tomada ou luminária
                </span>
                <input
                  id="budget-photos-input"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>

              {photoUrls.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {photoUrls.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative rounded-[8px] overflow-hidden border border-outline-variant group"
                    >
                      <SafeImage
                        src={url}
                        alt={`Foto anexada ${idx + 1}`}
                        className="w-full h-20 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPhotoUrls((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label="Remover foto"
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-surface/90 text-error flex items-center justify-center shadow"
                      >
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          close
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 4. Melhor Período para Contato */}
            <section className="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col gap-3">
              <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                4. Melhor período para contato
              </span>

              <div className="grid grid-cols-3 gap-2">
                {(['Manhã', 'Tarde', 'Qualquer'] as ContactPeriod[]).map(
                  (period) => {
                    const active = contactPeriod === period;
                    return (
                      <button
                        key={period}
                        type="button"
                        onClick={() => setContactPeriod(period)}
                        className={`py-2.5 px-2 rounded-[8px] border text-center font-label text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-subtle text-on-surface border-outline-variant hover:border-primary'
                        }`}
                      >
                        {period}
                      </button>
                    );
                  }
                )}
              </div>
            </section>

            {/* Aviso de Valor Informado pelo Profissional */}
            <div className="bg-yellow-container text-on-yellow-container rounded-xl p-4 flex items-start gap-2.5">
              <span className="material-symbols-outlined shrink-0" aria-hidden="true">
                info
              </span>
              <p className="font-body text-xs">
                O valor estimado é informado exclusivamente pelo David após análise técnica da sua solicitação, com opção de emissão em PDF.
              </p>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-electric-yellow text-on-electric-yellow px-6 py-3.5 rounded-[10px] font-label text-sm font-semibold hover:bg-yellow-container transition-colors"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                request_quote
              </span>
              <span>Enviar pedido de orçamento</span>
            </button>
          </form>
        </main>
      </div>
    </div>
  );
};
