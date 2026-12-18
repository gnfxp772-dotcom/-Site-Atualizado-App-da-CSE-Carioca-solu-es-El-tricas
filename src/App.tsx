import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider, useApp } from './context/AppContext';
import { AdminPanel } from './screens/AdminPanel';
import { AuthScreen } from './screens/AuthScreen';
import { ClientDashboard } from './screens/ClientDashboard';
import { ClientProfileScreen } from './screens/ClientProfileScreen';
import { InstitutionalSite } from './screens/InstitutionalSite';
import { QuoteScreen } from './screens/QuoteScreen';
import { ScheduleScreen } from './screens/ScheduleScreen';

const ToastBanner: React.FC = () => {
  const { toast, clearToast } = useApp();
  if (!toast) return null;

  const palette =
    toast.variant === 'error'
      ? 'bg-error text-on-error border-error'
      : toast.variant === 'info'
      ? 'bg-primary text-on-primary border-primary-deep'
      : 'bg-success text-on-success border-success';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-4 right-4 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-3 ${palette}`}
    >
      <span className="material-symbols-outlined text-xl shrink-0" aria-hidden="true">
        {toast.variant === 'error'
          ? 'error'
          : toast.variant === 'info'
          ? 'info'
          : 'check_circle'}
      </span>
      <span className="font-body text-xs font-semibold flex-1">
        {toast.message}
      </span>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Fechar aviso"
        className="opacity-80 hover:opacity-100"
      >
        <span className="material-symbols-outlined text-base" aria-hidden="true">
          close
        </span>
      </button>
    </div>
  );
};

const AppShell: React.FC = () => {
  const { view } = useApp();

  return (
    <>
      <ToastBanner />
      {view === 'site' && <InstitutionalSite />}
      {view === 'auth' && <AuthScreen />}
      {view === 'client-home' && <ClientDashboard />}
      {view === 'client-schedule' && <ScheduleScreen />}
      {view === 'client-quote' && <QuoteScreen />}
      {view === 'client-profile' && <ClientProfileScreen />}
      {view === 'admin' && <AdminPanel />}
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
