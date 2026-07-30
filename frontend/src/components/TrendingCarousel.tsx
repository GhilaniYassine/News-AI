import React, { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { newsApi } from '@/lib/api';
import { getCategoryColorClasses } from '@/lib/categoryColors';

const TRENDING_COUNT = 6;

const TrendingCarousel: React.FC = () => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Public landing page section, so this hits the AllowAny /api/articles/
  // endpoint (newest-first) - same real data Hero's ticker uses, rather than
  // fabricating a "trending" signal the backend has no concept of. Shares
  // Hero's query key so TanStack Query dedupes the two into one request.
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['landing-articles'],
    queryFn: () => newsApi.list({}),
    staleTime: 5 * 60 * 1000,
  });
  const trendingItems = data?.newsletters.slice(0, TRENDING_COUNT) ?? [];

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 320;
      const currentScroll = scrollContainerRef.current.scrollLeft;
      const targetScroll = direction === 'left'
        ? currentScroll - scrollAmount
        : currentScroll + scrollAmount;

      scrollContainerRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });
    }
  };

  // Mirrors Hero's ticker: no placeholder for an empty landing-page section,
  // it simply doesn't render.
  if (!isLoading && !isError && trendingItems.length === 0) {
    return null;
  }

  return (
    <section id="trending" className="py-24 bg-background">
      <div className="content-width">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-2 mb-4">
              <TrendingUp className="w-4 h-4 text-accent animate-pulse-soft" />
              <span className="text-sm font-medium text-accent">Trending Now</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground">
              What's <span className="text-gradient">buzzing</span>
            </h2>
          </div>

          {/* Navigation Controls */}
          {trendingItems.length > 0 && (
            <div className="hidden md:flex gap-2">
              <Button
                variant="glass"
                size="icon"
                onClick={() => scroll('left')}
                aria-label="Scroll trending stories left"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="glass"
                size="icon"
                onClick={() => scroll('right')}
                aria-label="Scroll trending stories right"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          )}
        </div>

        {isLoading && (
          <div className="flex gap-6 overflow-hidden">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="flex-shrink-0 w-80 glass-strong rounded-lg overflow-hidden">
                <Skeleton className="w-full h-48" />
                <div className="p-6 space-y-3">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-5 w-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="text-center py-16">
            <p className="text-destructive mb-4">Couldn't load trending stories right now. Please try again shortly.</p>
            <Button variant="glass" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="relative">
            <div
              ref={scrollContainerRef}
              className="flex gap-6 overflow-x-auto pb-4"
              style={{
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
            >
              {trendingItems.map((item) => (
                <div
                  key={item.id}
                  className="flex-shrink-0 w-80 group snap-start"
                >
                  <div className="glass-strong rounded-lg overflow-hidden hover-lift hover-glow transition-all duration-300">
                    {/* Image */}
                    <div className="relative overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-48 bg-surface flex items-center justify-center">
                          <TrendingUp className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${getCategoryColorClasses(item.category, { withBorder: false })}`}>
                          {item.category}
                        </span>
                        <span className="text-xs text-text-muted">•</span>
                        <span className="text-xs text-text-muted">{item.source}</span>
                      </div>

                      <h3 className="text-lg font-semibold text-foreground leading-tight group-hover:text-accent transition-colors">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Peek indication */}
            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-background to-transparent pointer-events-none"></div>
          </div>
        )}

        {/* Mobile Navigation */}
        {trendingItems.length > 0 && (
          <div className="flex md:hidden justify-center gap-2 mt-8">
            <Button
              variant="glass"
              size="sm"
              onClick={() => scroll('left')}
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>
            <Button
              variant="glass"
              size="sm"
              onClick={() => scroll('right')}
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default TrendingCarousel;
