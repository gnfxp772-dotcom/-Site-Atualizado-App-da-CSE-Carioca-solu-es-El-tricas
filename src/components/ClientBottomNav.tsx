import React from 'react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../types';

interface ClientBottomNavProps {
  active: 'inicio' | 'servicos' | 'agenda' | 'perfil';
  onNavigateServices?: () => void;
}

export const ClientBottomNav: React.FC<ClientBottomNavProps> = ({
  active,
  onNavigateServices,
}) => {
  const { setView, setProfileTab } = useApp();

  return (
    <nav
      aria-label="Navegação inferior do aplicativo"
      className="fixed bottom-0 left-0 right-0 z-40 max-w-3xl mx-auto bg-surface border-t border-outline-variant px-2 py-2 grid grid-cols-5 items-center shadow-sm"
    >
      <button
        type="button"
        onClick={() => setView('client-home')}
        className={`flex flex-col items-center gap-0.5 min-h-[44px] justify-center transition-colors ${
          active === 'inicio'
            ? 'text-primary'
            : 'text-on-surface-muted hover:text-primary'
        }`}
      >
        <span
          className={`material-symbols-outlined ${
            active === 'inicio' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          home
        </span>
        <span className="font-label text-xs font-semibold">Início</span>
      </button>

      <button
        type="button"
        onClick={() => {
          if (onNavigateServices) {
            onNavigateServices();
          } else {
            setView('client-home');
          }
        }}
        className={`flex flex-col items-center gap-0.5 min-h-[44px] justify-center transition-colors ${
          active === 'servicos'
            ? 'text-primary'
            : 'text-on-surface-muted hover:text-primary'
        }`}
      >
        <span
          className={`material-symbols-outlined ${
            active === 'servicos' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          bolt
        </span>
        <span className="font-label text-xs font-semibold">Serviços</span>
      </button>

      <button
        type="button"
        onClick={() => setView('client-schedule')}
        className={`flex flex-col items-center gap-0.5 min-h-[44px] justify-center transition-colors ${
          active === 'agenda'
            ? 'text-primary'
            : 'text-on-surface-muted hover:text-primary'
        }`}
      >
        <span
          className={`material-symbols-outlined ${
            active === 'agenda' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          calendar_month
        </span>
        <span className="font-label text-xs font-semibold">Agenda</span>
      </button>

      <button
        type="button"
        onClick={() => {
          setProfileTab('perfil');
          setView('client-profile');
        }}
        className={`flex flex-col items-center gap-0.5 min-h-[44px] justify-center transition-colors ${
          active === 'perfil'
            ? 'text-primary'
            : 'text-on-surface-muted hover:text-primary'
        }`}
      >
        <span
          className={`material-symbols-outlined ${
            active === 'perfil' ? 'material-symbols-filled' : ''
          }`}
          aria-hidden="true"
        >
          person
        </span>
        <span className="font-label text-xs font-semibold">Perfil</span>
      </button>

      <a
        href={buildWhatsAppUrl(
          'Olá, David! Estou no aplicativo da Carioca Soluções Elétricas e preciso de ajuda.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center gap-0.5 min-h-[44px] justify-center text-on-surface-muted hover:text-primary transition-colors"
      >
        <span className="material-symbols-outlined" aria-hidden="true">
          chat
        </span>
        <span className="font-label text-xs font-semibold">Contato</span>
      </a>
    </nav>
  );
};
