/**
 * ErrorBoundary — isolates optional surfaces (bootloader, lazy assistant,
 * lazy 3D world) so a production render/runtime failure in one can never
 * freeze the whole app behind a loading screen. The DOM portfolio beneath
 * stays mounted and usable; the boundary simply renders nothing.
 */
import { Component, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Which surface failed — used only for the console diagnostic. */
  label: string;
}

interface ErrorBoundaryState {
  failed: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error): void {
    // Diagnostic only — no user data, no secrets.
    console.error(`[ErrorBoundary:${this.props.label}]`, error);
  }

  render(): ReactNode {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export default ErrorBoundary;
