import React, { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import Footer from '@/components/Footer';
import { useAuth } from '@/hooks/useAuth';

const navLinks = [
  { label: 'Features', id: 'features' },
  { label: 'Trending', id: 'trending' },
  { label: 'Contact', id: 'contact' },
];

// The marketing nav floats over Hero's fixed dark background image while
// unscrolled, so it needs literal light text there regardless of site theme
// (like the dark hero itself); once scrolled past Hero it sits on the glass
// surface over theme-aware page background and switches to theme-aware text.
const MarketingLayout: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    setIsMobileMenuOpen(false);
  };

  const chromeText = isScrolled ? 'text-foreground hover:text-accent' : 'text-white hover:text-accent-2';
  const mutedChromeText = isScrolled ? 'text-muted-foreground hover:text-foreground' : 'text-white/80 hover:text-white';

  return (
    <div className="min-h-screen bg-background">
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? 'glass py-2 shadow-sm' : 'bg-transparent py-4'
        }`}
      >
        <div className="content-width flex items-center justify-between">
          <Logo className={`inline-flex items-center gap-2 text-xl font-bold transition-colors ${chromeText}`} />

          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle className={chromeText} />
            {isAuthenticated ? (
              <>
                <Link to="/dashboard">
                  <Button variant="glass" size="sm">
                    Dashboard
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={logout} className={mutedChromeText}>
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className={mutedChromeText}>
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button variant="pill" size="sm" className="hover-glow">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          {!isAuthenticated && (
            <div className="hidden lg:flex items-center gap-6">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className={`transition-colors relative group ${mutedChromeText}`}
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-1/2 w-0 h-0.5 bg-accent transition-all duration-300 group-hover:w-full group-hover:left-0"></span>
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            className={`md:hidden transition-colors p-2 ${chromeText}`}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="fixed inset-0 bg-background/80 backdrop-blur-lg"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="fixed right-0 top-0 h-full w-80 bg-card border-l border-border p-6 shadow-lg">
            <div className="flex flex-col gap-6 pt-16">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Theme</span>
                <ThemeToggle />
              </div>
              <div className="flex flex-col gap-3">
                {isAuthenticated ? (
                  <>
                    <Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="hero" size="lg" className="w-full">
                        Dashboard
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="lg"
                      onClick={() => {
                        logout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full"
                    >
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="ghost" size="lg" className="w-full">
                        Login
                      </Button>
                    </Link>
                    <Link to="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="hero" size="lg" className="w-full">
                        Sign Up
                      </Button>
                    </Link>
                  </>
                )}
              </div>

              {!isAuthenticated && (
                <div className="border-t border-border pt-6">
                  <div className="flex flex-col gap-4">
                    {navLinks.map((link) => (
                      <button
                        key={link.id}
                        onClick={() => scrollToSection(link.id)}
                        className="text-left text-foreground hover:text-accent transition-colors p-2 rounded-md hover:bg-surface"
                      >
                        {link.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Outlet />
      <Footer />
    </div>
  );
};

export default MarketingLayout;
