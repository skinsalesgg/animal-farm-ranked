import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode; resetKey?: string };
type State = { error: Error | null; resetKey?: string };

/**
 * Shows a recovery message instead of a blank page when rendering throws.
 * Rank progress is saved in the browser, so a reload picks up where it left off.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  static getDerivedStateFromProps(
    props: Props,
    state: State,
  ): Partial<State> | null {
    // Navigating to another page clears the error.
    if (props.resetKey !== state.resetKey) {
      return { error: null, resetKey: props.resetKey };
    }
    return null;
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Page crashed", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="tier-page">
        <header className="tier-page-header">
          <h1 className="tier-page-title">Something went wrong</h1>
          <p className="tier-page-lead">
            The page hit an error. Your tier list progress is saved, so
            reloading picks up where you left off.
          </p>
          <p className="tier-page-lead">
            <button
              type="button"
              className="tier-btn tier-btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload
            </button>
          </p>
        </header>
      </div>
    );
  }
}
