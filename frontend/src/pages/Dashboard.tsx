import React, { useState, useEffect, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Filter, Sparkles, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useUI } from '@/context/UIContext';
import { newsApi, Newsletter } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import NewsletterList from '@/components/NewsletterList';
import NewsletterListSkeleton from '@/components/NewsletterListSkeleton';
import ArticleDialog from '@/components/ArticleDialog';
import ChatPanel from '@/components/ChatPanel';
import AISidePanel from '@/components/AISidePanel';
import NavBar from '@/components/NavBar';

const isTypingTarget = (target: EventTarget | null) => {
  const tag = (target as HTMLElement)?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || (target as HTMLElement)?.isContentEditable;
};

const categories = ['All', 'Tech', 'Finance', 'World', 'Health', 'Culture', 'Sports', 'Environment', 'Science'];
const SAVED_FILTER = 'Saved';

const Dashboard: React.FC = () => {
  useDocumentTitle('Dashboard | PulseWave News AI');

  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const { isChatOpen, toggleChat } = useUI();
  const queryClient = useQueryClient();
  const [selectedNewsletter, setSelectedNewsletter] = useState<Newsletter | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [pendingSaveIds, setPendingSaveIds] = useState<Set<string>>(new Set());
  const appliedPreferenceRef = useRef(false);

  // Default the feed to the user's first preferred category on first load,
  // without overriding a filter they've since picked themselves.
  useEffect(() => {
    if (appliedPreferenceRef.current) return;
    if (user && user.preferred_categories.length > 0) {
      setActiveFilter(user.preferred_categories[0]);
    }
    if (user) appliedPreferenceRef.current = true;
  }, [user]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['articles', activeFilter],
    queryFn: () => activeFilter === SAVED_FILTER
      ? newsApi.listSaved()
      : newsApi.list({ category: activeFilter }),
    enabled: isAuthenticated,
  });

  const saveMutation = useMutation({
    mutationFn: (newsletter: Newsletter) =>
      newsletter.isSaved ? newsApi.unsave(newsletter.id) : newsApi.save(newsletter.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
    },
    onError: () => {
      toast({
        title: 'Something went wrong',
        description: "Couldn't update your saved articles. Please try again.",
        variant: 'destructive',
      });
    },
  });

  const handleToggleSave = (newsletter: Newsletter) => {
    setPendingSaveIds(prev => new Set(prev).add(newsletter.id));
    saveMutation.mutate(newsletter, {
      onSettled: () => {
        setPendingSaveIds(prev => {
          const next = new Set(prev);
          next.delete(newsletter.id);
          return next;
        });
      },
    });
  };

  const filteredNewsletters = data?.newsletters ?? [];

  // Keyboard shortcut for chat - ignored while typing in a form field, or
  // Shift+C anywhere (including mid-sentence in the chat input itself)
  // would hijack the keystroke and close the panel.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === 'C' && !isTypingTarget(e.target)) {
        e.preventDefault();
        toggleChat();
      } else if (e.key === 'Escape' && isChatOpen) {
        toggleChat();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleChat, isChatOpen]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-text-muted">Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleReadNewsletter = (newsletter: Newsletter) => {
    setSelectedNewsletter(newsletter);
  };

  return (
    <div className="min-h-screen bg-background">
      <NavBar />

      <div className="pt-16">
        {/* Top Bar */}
        <div className="border-b border-border bg-surface/50 backdrop-blur-sm sticky top-16 z-40">
          <div className="content-width py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h1 className="text-2xl font-bold text-white">Your Newsletters</h1>

                {/* Filter Chips */}
                <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Filter articles by category">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveFilter(category)}
                      aria-pressed={activeFilter === category}
                      className={`px-3 py-1 text-sm rounded-full whitespace-nowrap transition-all ${
                        activeFilter === category
                          ? 'bg-accent text-white'
                          : 'bg-surface text-text-muted hover:bg-accent/20 hover:text-accent'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                  <button
                    onClick={() => setActiveFilter(SAVED_FILTER)}
                    aria-pressed={activeFilter === SAVED_FILTER}
                    className={`flex items-center gap-1 px-3 py-1 text-sm rounded-full whitespace-nowrap transition-all ${
                      activeFilter === SAVED_FILTER
                        ? 'bg-accent text-white'
                        : 'bg-surface text-text-muted hover:bg-accent/20 hover:text-accent'
                    }`}
                  >
                    <Bookmark className="w-3 h-3" />
                    Saved
                  </button>
                </div>
              </div>

              {/* Chat Toggle */}
              <Button
                variant="pill"
                onClick={toggleChat}
                className="group"
              >
                <MessageSquare className="w-4 h-4 group-hover:scale-110 transition-transform" />
                <span className="hidden sm:inline">Press to Chat</span>
                <div className="w-2 h-2 bg-accent-2 rounded-full animate-pulse-soft"></div>
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex">
          {/* Content Area */}
          {/* The right panel (below) always shows something - ChatPanel when
              open, the AISidePanel teaser/CTA otherwise - so this stays at a
              fixed 2/3 width rather than expanding to fill the space; it
              used to go w-full when chat was "closed", which also collapsed
              the AISidePanel's container to w-0, making its whole "Press to
              Chat" teaser invisible by default. */}
          <div className="flex-1 w-2/3 transition-all duration-300">
            <div className="content-width py-8">
              {isLoading && <NewsletterListSkeleton />}
              {isError && (
                <div className="text-center py-16">
                  <p className="text-destructive mb-4">
                    Couldn't load newsletters right now. Please try again shortly.
                  </p>
                  <Button variant="glass" size="sm" onClick={() => refetch()}>
                    Retry
                  </Button>
                </div>
              )}
              {!isLoading && !isError && (
                <NewsletterList
                  newsletters={filteredNewsletters}
                  onRead={handleReadNewsletter}
                  onToggleSave={handleToggleSave}
                  savingIds={pendingSaveIds}
                  emptyStateVariant={activeFilter === SAVED_FILTER ? 'saved' : 'feed'}
                />
              )}
            </div>
          </div>

          {/* Right Panel */}
          <div className="w-1/3 transition-all duration-300 overflow-hidden">
            {isChatOpen ? <ChatPanel /> : <AISidePanel />}
          </div>
        </div>
      </div>

      {/* Mobile Chat Overlay */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close chat overlay"
            className="absolute inset-0 bg-background/80 backdrop-blur-sm cursor-default"
            onClick={() => toggleChat()}
          />
          <div className="absolute right-0 top-0 h-full w-full max-w-md">
            <ChatPanel />
          </div>
        </div>
      )}

      <ArticleDialog
        newsletter={selectedNewsletter}
        onOpenChange={(open) => !open && setSelectedNewsletter(null)}
      />
    </div>
  );
};

export default Dashboard;
