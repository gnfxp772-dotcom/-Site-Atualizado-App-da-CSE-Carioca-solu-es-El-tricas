import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Ocorreu um erro inesperado na aplicação.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Erro capturado pelo ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface-subtle flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface border border-outline-variant rounded-lg p-6 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center gap-3 text-error">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                error
              </span>
              <h1 className="font-headline text-xl text-primary font-bold">
                Ops! Algo deu errado
              </h1>
            </div>
            <p className="font-body text-sm text-on-surface-muted">
              Não foi possível concluir a operação solicitada. Tente recarregar a página ou retornar ao início.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="w-full bg-primary text-on-primary py-2.5 px-4 rounded font-label text-sm font-semibold hover:bg-primary-deep transition-colors"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
