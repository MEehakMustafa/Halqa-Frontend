import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled render error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
          <p className="text-lg font-medium text-text-primary">
            Something went wrong.
          </p>
          <p className="text-sm text-text-secondary">
            Try reloading the page. If it keeps happening, let us know what
            you were doing.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-background hover:bg-primary-hover"
          >
            Reload
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
