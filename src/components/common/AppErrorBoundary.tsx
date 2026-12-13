import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Component, ErrorInfo, ReactNode } from 'react';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[Ethospace ErrorBoundary]', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: null });
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0E231B] px-4 py-12 text-[#F5EFE2]">
          <div className="w-full max-w-lg rounded-xl border border-[#F5EFE2]/18 bg-[#143025] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3 text-[#F09B8C]">
              <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />
              <h1 className="font-display text-2xl font-semibold text-[#F5EFE2]">
                Something went wrong
              </h1>
            </div>

            <p className="text-sm leading-relaxed text-[#C6B7E2]">
              Ethospace encountered an unexpected issue while rendering this view. Your
              saved places and local reflections remain intact.
            </p>

            {this.state.errorMessage && (
              <p className="rounded-md border border-[#F5EFE2]/12 bg-[#0E231B] px-3.5 py-2.5 text-xs font-mono-tabular text-[#C6B7E2]">
                {this.state.errorMessage}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#D8FF4B] px-4 py-2 text-xs font-semibold text-[#0E231B] hover:bg-[#e5ff78] transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try Again</span>
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#F5EFE2]/20 bg-[#0E231B] px-4 py-2 text-xs font-medium text-[#F5EFE2] hover:border-[#D8FF4B] transition-colors"
              >
                <span>Reload Page</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
