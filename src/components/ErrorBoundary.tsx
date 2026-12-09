import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi kesalahan pada aplikasi.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-gutter-lg bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
          <div className="max-w-md w-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm text-light-error dark:text-dark-error">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">error</span>
              <h2 className="font-headline text-headline-md">Terjadi Kendala</h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Aplikasi mengalami gangguan sementara saat memproses data. Anda dapat memuat ulang halaman untuk melanjutkan.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="self-start inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
              <span>Muat Ulang</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
