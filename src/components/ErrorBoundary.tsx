import React from 'react';

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F6F7F8] dark:bg-[#111315] text-[#14171A] dark:text-[#ECEFF4]">
          <div className="max-w-md w-full rounded-lg border border-[#E2E5E9] dark:border-[#282D34] bg-white dark:bg-[#181B1F] p-6 space-y-4">
            <h1 className="text-base font-semibold">LIFE AUTOPILOT</h1>
            <p className="text-sm text-[#525B66] dark:text-[#9BA3AF]">
              {this.state.error.message || 'An unexpected interface error occurred.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium rounded-md bg-[#3B7A57] hover:bg-[#2F6447] text-white"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
