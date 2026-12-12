import React from "react";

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
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = error.message || "Something went wrong.";
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === "string") {
        message = parsed.error;
      }
    } catch {
      // Plain text error
    }
    return { hasError: true, message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center p-6 bg-[var(--ng-canvas)] text-[var(--ng-ink)]">
          <div className="max-w-md w-full rounded-2xl bg-[var(--ng-card)] border border-[var(--ng-line)] p-6 shadow-lg text-center space-y-3">
            <h1 className="text-lg font-extrabold text-[var(--ng-ink-strong)]">
              Unable to complete request
            </h1>
            <p className="text-xs text-[var(--ng-sub)] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-full bg-[var(--ng-brand)] text-white text-xs font-bold cursor-pointer"
            >
              Reload SearLok
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
