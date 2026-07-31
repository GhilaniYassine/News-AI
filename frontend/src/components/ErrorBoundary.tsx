import React from 'react';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

// A crash safety net for the whole app - distinct from the per-query
// isError handling scattered through Dashboard/Home/etc, which covers
// expected failures (a failed fetch), not unexpected render crashes.
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('Unhandled error in the component tree:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
          {/* This fallback replaces the entire app tree, including
              BrowserRouter, so it can't rely on router context - a plain
              anchor and a full navigation instead of <Link>/useNavigate. */}
          <a href="/" className="mb-6 inline-flex items-center gap-2 text-2xl font-bold text-foreground hover:text-accent transition-colors">
            <Compass className="w-7 h-7 text-accent" />
            Vantage
          </a>
          <h1 className="mb-4 text-2xl font-bold text-foreground">Something went wrong</h1>
          <p className="mb-6 text-text-muted max-w-md">
            An unexpected error occurred. Reloading the page usually fixes it.
          </p>
          <Button onClick={() => window.location.reload()}>Reload</Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
