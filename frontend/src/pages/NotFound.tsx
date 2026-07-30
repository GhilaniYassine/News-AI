import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Logo from "@/components/Logo";
import { useAuth } from "@/hooks/useAuth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useCommandPalette } from "@/context/CommandPaletteContext";

const NotFound = () => {
  useDocumentTitle('Page Not Found | PulseWave News AI');

  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { open: openPalette } = useCommandPalette();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
      <Logo className="mb-6 inline-flex items-center gap-2 text-2xl font-bold text-foreground" />
      <h1 className="mb-4 text-4xl font-bold text-foreground">404</h1>
      <p className="mb-6 text-xl text-text-muted">Oops! This page doesn't exist.</p>
      <Link
        to={isAuthenticated ? "/dashboard" : "/"}
        className="text-accent hover:text-accent-2 font-medium underline transition-colors"
      >
        {isAuthenticated ? "Return to Dashboard" : "Return to Home"}
      </Link>
      <button
        type="button"
        onClick={openPalette}
        className="mt-4 text-sm text-text-muted hover:text-accent transition-colors"
      >
        Or press <kbd className="px-1.5 py-0.5 bg-surface rounded border border-border text-xs">Ctrl/⌘ K</kbd> to find what you're looking for
      </button>
    </div>
  );
};

export default NotFound;
