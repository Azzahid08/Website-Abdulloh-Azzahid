import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kendala tak terduga saat memuat halaman.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen flex items-center justify-center bg-[#FAF9F6] px-6 py-16 text-[#141413]">
          <div className="max-w-md w-full bg-white border border-[#E7E5E0] rounded-2xl p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-semibold">Terjadi Kendala Sementara</h1>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Halaman mengalami gangguan saat memuat data. Silakan muat ulang browser Anda untuk melanjutkan.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] rounded-lg transition-colors"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
