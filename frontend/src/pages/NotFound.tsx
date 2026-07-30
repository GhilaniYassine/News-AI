import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Waves } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const NotFound = () => {
  useDocumentTitle('Page Not Found | PulseWave News AI');

  const location = useLocation();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-2xl font-bold text-white hover:text-accent transition-colors">
        <Waves className="w-7 h-7 text-accent" />
        PulseWave
      </Link>
      <h1 className="mb-4 text-4xl font-bold text-white">404</h1>
      <p className="mb-6 text-xl text-text-muted">Oops! This page doesn't exist.</p>
      <Link
        to={isAuthenticated ? "/dashboard" : "/"}
        className="text-accent hover:text-accent-2 font-medium underline transition-colors"
      >
        {isAuthenticated ? "Return to Dashboard" : "Return to Home"}
      </Link>
    </div>
  );
};

export default NotFound;
