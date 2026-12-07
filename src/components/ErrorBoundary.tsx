import { Component, type ErrorInfo, type ReactNode } from 'react';
import { CHUNK_ERROR, reloadOnce } from '@/lib/lazyRetry';

interface Props { children: ReactNode; /** Changing this value clears a shown error (the router path). */ resetKey?: string }
interface State { error: Error | null }

/** Catches a page that fails to load or render, so the header and footer stay and the visitor can reload. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State { return { error }; }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    if (CHUNK_ERROR.test(`${error.name} ${error.message}`)) reloadOnce();
  }

  componentDidUpdate(prev: Props) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="container-vc flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
        <p className="font-heading text-h3 text-white">This page did not load</p>
        <p className="mt-3 max-w-md text-body text-white/60">
          The site may have been updated while this tab was open, or the connection dropped. Reloading usually fixes it.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 rounded-full border border-gold-400/50 px-6 py-2.5 text-sm font-medium text-gold-pale transition-colors hover:bg-gold-400/10"
        >
          Reload
        </button>
      </div>
    );
  }
}
