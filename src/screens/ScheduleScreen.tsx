import React, { useMemo, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../types';

const TIME_SLOTS = ['08:00', '09:30', '11:00', '13:30', '15:00', '16:30'];

const MONTH_CONFIGS = [
  {
    key: '2026-12',
    title: 'Dezembro de 2026',
    year: 2026,
    monthIndex: 11,
    leadingEmpty: 2, // Dec 1 2026 is Tuesday (Dom=0, Seg=1, Ter=2)
    daysCount: 31,
  },
  {
    key: '2027-01',
    title: 'Janeiro de 2027',
    year: 2027,
    monthIndex: 0,
    leadingEmpty: 5, // Jan 1 2027 is Friday
    daysCount: 31,
  },
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function getWeekdayName(year: number, monthIndex: number, day: number): string {
  const names = [
    'Domingo',
    'Segunda',
    'Terça',
    'Quarta',
    'Quinta',
    'Sexta',
    'Sábado',
  ];
  const d = new Date(year, monthIndex, day);
  return names[d.getDay()];
}

export const ScheduleScreen: React.FC = () => {
  const {
    services,
    profile,
    appointments,
    availability,
    preselectedService,
    setView,
    createAppointment,
  } = useApp();

  const [selectedService, setSelectedService] = useState(
    preselectedService || 'Troca de tomadas'
  );
  const [description, setDescription] = useState(
    'Substituir 3 tomadas antigas na cozinha por tomadas padrão 20A.'
  );
  const [monthIdx, setMonthIdx] = useState(0);
  const [selectedDateStr, setSelectedDateStr] = useState('21/12/2026');
  const [selectedTime, setSelectedTime] = useState('13:30');
  const [submitting, setSubmitting] = useState(false);

  const month = MONTH_CONFIGS[monthIdx];

  const selectedDateLabel = useMemo(() => {
    const [dStr, mStr, yStr] = selectedDateStr.split('/');
    const d = Number(dStr);
    const m = Number(mStr) - 1;
    const y = Number(yStr);
    return `${selectedDateStr} (${getWeekdayName(y, m, d)})`;
  }, [selectedDateStr]);

  const occupiedTimesForDate = useMemo(() => {
    const taken = new Set<string>();
    // Seeded example from Stitch design: 11:00 busy on 21/12/2026
    if (selectedDateStr === '21/12/2026') {
      taken.add('11:00');
    }
    appointments.forEach((a) => {
      if (
        a.date === selectedDateStr &&
        (a.status === 'Pendente' ||
          a.status === 'Confirmado' ||
          a.status === 'Em andamento')
      ) {
        taken.add(a.time);
      }
    });
    return taken;
  }, [appointments, selectedDateStr]);

  const handleDaySelect = (day: number) => {
    const dateStr = `${pad2(day)}/${pad2(month.monthIndex + 1)}/${month.year}`;
    setSelectedDateStr(dateStr);
    // Pick first available time if current selectedTime is occupied on the new day
    const nextTaken = new Set<string>(dateStr === '21/12/2026' ? ['11:00'] : []);
    appointments.forEach((a) => {
      if (
        a.date === dateStr &&
        (a.status === 'Pendente' ||
          a.status === 'Confirmado' ||
          a.status === 'Em andamento')
      ) {
        nextTaken.add(a.time);
      }
    });
    if (nextTaken.has(selectedTime)) {
      const firstFree = TIME_SLOTS.find((t) => !nextTaken.has(t));
      if (firstFree) setSelectedTime(firstFree);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const ok = await createAppointment({
      serviceName: selectedService,
      description,
      date: selectedDateStr,
      time: selectedTime,
    });
    setSubmitting(false);
    if (ok) {
      setView('client-home');
    }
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
                Agendar atendimento
              </h1>
              <span className="font-mono text-xs text-electric-yellow leading-tight">
                Fuso: America/Sao_Paulo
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
          {/* 1. Serviço e Endereço */}
          <section className="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                1. Serviço e Endereço
              </span>
              <span className="font-label text-xs font-semibold bg-primary-container text-on-primary-container px-2.5 py-0.5 rounded-full">
                A domicílio
              </span>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface-muted">
                Serviço desejado
              </span>
              <select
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

            <div className="bg-surface-subtle rounded-[10px] p-3 flex items-start gap-2.5">
              <span
                className="material-symbols-outlined text-primary text-xl shrink-0"
                aria-hidden="true"
              >
                location_on
              </span>
              <div className="flex flex-col">
                <span className="font-label text-sm font-semibold text-on-surface">
                  {profile.street}, {profile.number} — {profile.neighborhood}
                </span>
                <span className="font-body text-xs text-on-surface-muted">
                  {profile.city}, {profile.state} · CEP {profile.zipCode}
                </span>
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-xs font-semibold text-on-surface-muted">
                Descrição da necessidade
              </span>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Substituir 3 tomadas 20A na cozinha..."
                className="w-full rounded-[10px] border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </label>
          </section>

          {/* 2. Calendário Mensal */}
          <section className="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                  2. Escolha a data
                </span>
                <h2 className="font-title text-xl font-semibold text-primary">
                  {month.title}
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Mês anterior"
                  disabled={monthIdx === 0}
                  onClick={() => setMonthIdx((prev) => Math.max(0, prev - 1))}
                  className={`w-9 h-9 rounded border border-outline-variant flex items-center justify-center ${
                    monthIdx === 0
                      ? 'text-on-surface-muted opacity-40 cursor-not-allowed'
                      : 'text-primary hover:bg-surface-subtle'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Próximo mês"
                  disabled={monthIdx >= MONTH_CONFIGS.length - 1}
                  onClick={() =>
                    setMonthIdx((prev) =>
                      Math.min(MONTH_CONFIGS.length - 1, prev + 1)
                    )
                  }
                  className={`w-9 h-9 rounded border border-outline-variant flex items-center justify-center ${
                    monthIdx >= MONTH_CONFIGS.length - 1
                      ? 'text-on-surface-muted opacity-40 cursor-not-allowed'
                      : 'text-primary hover:bg-surface-subtle'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => (
                <span
                  key={d}
                  className="font-label text-xs font-semibold text-on-surface-muted py-1"
                >
                  {d}
                </span>
              ))}

              {Array.from({ length: month.leadingEmpty }).map((_, idx) => (
                <span key={`empty-${idx}`} />
              ))}

              {Array.from({ length: month.daysCount }).map((_, idx) => {
                const day = idx + 1;
                const dateStr = `${pad2(day)}/${pad2(month.monthIndex + 1)}/${
                  month.year
                }`;
                const weekday = new Date(
                  month.year,
                  month.monthIndex,
                  day
                ).getDay();
                const isSunday = weekday === 0;
                const isPastOrToday = month.key === '2026-12' && day <= 17;
                const isBlocked = availability.blockedDates.includes(dateStr);
                const disabled = isSunday || isPastOrToday || isBlocked;
                const isSelected = selectedDateStr === dateStr;

                return (
                  <button
                    key={dateStr}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleDaySelect(day)}
                    title={
                      isBlocked
                        ? 'Data bloqueada pelo profissional'
                        : isSunday
                        ? 'Domingo indisponível'
                        : isPastOrToday
                        ? 'Indisponível para agendamento'
                        : dateStr
                    }
                    className={`py-2.5 rounded-[8px] font-mono text-sm tabular-nums transition-colors ${
                      isSelected
                        ? 'bg-primary text-on-primary ring-2 ring-electric-yellow font-semibold'
                        : isBlocked
                        ? 'bg-surface-muted text-on-surface-muted line-through opacity-50 cursor-not-allowed'
                        : disabled
                        ? 'bg-surface-muted/60 text-on-surface-muted opacity-40 cursor-not-allowed'
                        : 'bg-surface-subtle text-primary hover:bg-primary-container'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-outline-variant flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-primary border border-electric-yellow" />
                <span className="font-body text-xs text-on-surface-muted">
                  Selecionado
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-surface-subtle border border-outline-variant" />
                <span className="font-body text-xs text-on-surface-muted">
                  Disponível
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-surface-muted" />
                <span className="font-body text-xs text-on-surface-muted">
                  Bloqueado / Indisponível
                </span>
              </div>
            </div>
          </section>

          {/* 3. Horários Disponíveis */}
          <section className="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-label text-xs font-semibold text-primary uppercase tracking-wider">
                  3. Horários disponíveis
                </span>
                <h2 className="font-title text-base font-semibold text-primary">
                  {selectedDateLabel}
                </h2>
              </div>
              <span className="font-body text-xs text-on-surface-muted">
                Almoço: {availability.lunchLabel}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {TIME_SLOTS.map((slot) => {
                const isOccupied = occupiedTimesForDate.has(slot);
                const isSelected = selectedTime === slot;

                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isOccupied}
                    onClick={() => setSelectedTime(slot)}
                    title={isOccupied ? 'Horário ocupado' : `Selecionar ${slot}`}
                    className={`py-2.5 px-2 rounded-[8px] border font-mono text-sm tabular-nums transition-colors ${
                      isOccupied
                        ? 'border-outline-variant bg-surface-muted text-on-surface-muted line-through opacity-50 cursor-not-allowed'
                        : isSelected
                        ? 'border-primary bg-primary text-on-primary ring-2 ring-electric-yellow font-semibold'
                        : 'border-outline-variant bg-surface-subtle text-primary hover:bg-primary-container'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Revisão e Envio */}
          <section className="bg-primary text-on-primary rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs font-semibold text-electric-yellow uppercase tracking-wider">
                4. Revisar
              </span>
              <span className="font-label text-xs font-semibold bg-yellow-container text-on-yellow-container px-2.5 py-0.5 rounded-full">
                Status: Pendente
              </span>
            </div>

            <div className="bg-primary-deep rounded-[10px] p-3.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-xs text-primary-container">
                  Serviço:
                </span>
                <span className="font-label text-sm font-semibold text-on-primary-deep">
                  {selectedService}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-xs text-primary-container">
                  Data e horário:
                </span>
                <span className="font-mono text-sm text-electric-yellow tabular-nums">
                  {selectedDateStr} · {selectedTime}
                </span>
              </div>
            </div>

            <p className="font-body text-xs text-primary-container">
              O horário fica reservado temporariamente enquanto o David analisa e confirma seu atendimento.
            </p>

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="w-full inline-flex items-center justify-center gap-2 bg-electric-yellow text-on-electric-yellow px-6 py-3.5 rounded-[10px] font-label text-sm font-semibold transition-colors hover:bg-yellow-container disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                send
              </span>
              <span>
                {submitting ? 'Enviando solicitação...' : 'Enviar solicitação'}
              </span>
            </button>
          </section>
        </main>
      </div>
    </div>
  );
};
