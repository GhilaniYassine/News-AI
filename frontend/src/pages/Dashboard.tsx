import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useUI } from '@/context/UIContext';
import { useCommandPalette } from '@/context/CommandPaletteContext';
import { newsApi, Newsletter } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { isTypingTarget } from '@/lib/keyboard';
import { SAVED_FILTER } from '@/lib/categories';
import NewsletterList from '@/components/NewsletterList';
import NewsletterListSkeleton from '@/components/NewsletterListSkeleton';
import QueryErrorState from '@/components/QueryErrorState';
import ArticleDialog from '@/components/ArticleDialog';
import ChatPanel from '@/components/ChatPanel';
import AISidePanel from '@/components/AISidePanel';

// Auth gating lives in <ProtectedRoute>, which wraps this page's route - by
// the time Dashboard renders, isAuthenticated is already guaranteed true.
// Category filtering is driven by AppLayout's nav rail via the ?category=
// URL param, rather than local state, so it's bookmarkable/shareable and
// survives a refresh.
const Dashboard: React.FC = () => {
  useDocumentTitle('Dashboard | Vantage News AI');

  const { user } = useAuth();
  const { isChatOpen, toggleChat } = useUI();
  const { isOpen: isPaletteOpen } = useCommandPalette();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedNewsletter, setSelectedNewsletter] = useState<Newsletter | null>(null);
  const [pendingSaveIds, setPendingSaveIds] = useState<Set<string>>(new Set());
  const appliedPreferenceRef = useRef(false);

  const activeFilter = searchParams.get('category') ?? 'All';
  const preferredCategories = user?.preferred_categories ?? [];
  // "All" is scoped to the user's own preferred categories, not the whole
  // site - a user who's only ever picked Sports should see "All" and
  // "Sports" show the same thing, not the entire 8-category firehose. Users
  // with no preferences saved (or not yet loaded) still see everything.
  const preferredKey = [...preferredCategories].sort().join(',');

  // Default the feed to the user's first preferred category on first load,
  // without overriding a filter they've since picked themselves - including
  // one already specified via the URL (e.g. a bookmark or the command
  // palette), not just one picked by clicking the rail.
  useEffect(() => {
    if (appliedPreferenceRef.current) return;
    if (user && user.preferred_categories.length > 0 && !searchParams.get('category')) {
      setSearchParams({ category: user.preferred_categories[0] }, { replace: true });
    }
    if (user) appliedPreferenceRef.current = true;
  }, [user, searchParams, setSearchParams]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['articles', activeFilter, activeFilter === 'All' ? preferredKey : null],
    queryFn: () => {
      if (activeFilter === SAVED_FILTER) return newsApi.listSaved();
      if (activeFilter === 'All' && preferredCategories.length > 0) {
        return newsApi.list({ category: preferredCategories });
      }
      return newsApi.list({ category: activeFilter });
    },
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
      } else if (e.key === 'Escape' && isChatOpen && !isPaletteOpen) {
        // Only close the topmost overlay: if the command palette is open,
        // its own Escape handling closes that instead of the chat panel.
        toggleChat();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleChat, isChatOpen, isPaletteOpen]);

  const handleReadNewsletter = (newsletter: Newsletter) => {
    setSelectedNewsletter(newsletter);
  };

  const heading = activeFilter === SAVED_FILTER
    ? 'Saved Articles'
    : activeFilter === 'All'
      ? 'Your Newsletters'
      : `${activeFilter} News`;

  return (
    <>
      <div>
        {/* Top Bar */}
        <div className="border-b border-border bg-surface/50 backdrop-blur-sm shadow-sm">
          <div className="content-width py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-foreground">{heading}</h1>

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
        <div className="flex flex-col lg:flex-row">
          {/* Content Area */}
          {/* The right panel (below) always shows something on desktop -
              ChatPanel when open, the AISidePanel teaser/CTA otherwise - so
              it stays at a fixed 2/3 width rather than expanding to fill the
              space; it used to go w-full when chat was "closed", which also
              collapsed the AISidePanel's container to w-0, making its whole
              "Press to Chat" teaser invisible by default. Below lg, the
              panel is hidden entirely (see below) - mobile/tablet already has
              its own dedicated full-screen chat overlay for that flow; the
              two-column split only kicks in at lg (1024px) rather than md
              (768px) because below that the sidebar rail alone eats enough
              width that a 1/3-width chat column would be too cramped to read. */}
          <div className="flex-1 lg:w-2/3 transition-all duration-300">
            <div className="content-width py-8">
              {isLoading && <NewsletterListSkeleton />}
              {isError && (
                <QueryErrorState
                  message="Couldn't load newsletters right now. Please try again shortly."
                  onRetry={() => refetch()}
                />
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

          {/* Right Panel - desktop only; the mobile/tablet chat overlay below
              covers narrower viewports, and a fixed-width column here would
              otherwise force horizontal overflow. Height is pinned to the
              viewport (minus the two stacked header bars above it) rather
              than left to stretch to match the newsletter column's height,
              so ChatPanel's own h-full resolves to a real, bounded panel
              height instead of growing/shrinking with an unrelated sibling's
              content length. */}
          <div className="hidden lg:block lg:w-1/3 lg:h-[calc(100vh-8rem)] transition-all duration-300 overflow-hidden">
            {isChatOpen ? <ChatPanel /> : <AISidePanel />}
          </div>
        </div>
      </div>

      {/* Mobile/Tablet Chat Overlay */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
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
    </>
  );
};

export default Dashboard;
