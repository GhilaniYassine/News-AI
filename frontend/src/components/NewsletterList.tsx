import React, { useState } from 'react';
import { Clock, BookOpen, ChevronDown, ChevronUp, Copy, Check, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Newsletter } from '@/lib/api';

interface NewsletterListProps {
  newsletters: Newsletter[];
  onRead: (newsletter: Newsletter) => void;
  onToggleSave?: (newsletter: Newsletter) => void;
  savingIds?: Set<string>;
}

const NewsletterList: React.FC<NewsletterListProps> = ({ newsletters, onRead, onToggleSave, savingIds }) => {
  const [expandedSummaries, setExpandedSummaries] = useState<Set<string>>(new Set());
  const [copiedItems, setCopiedItems] = useState<Set<string>>(new Set());

  const toggleSummary = (id: string) => {
    setExpandedSummaries(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const copySummary = async (id: string, summary: string) => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedItems(prev => new Set(prev).add(id));
      setTimeout(() => {
        setCopiedItems(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      }, 2000);
    } catch (err) {
      console.error('Failed to copy summary:', err);
    }
  };

  const getCategoryColor = (category: Newsletter['category']) => {
    switch (category) {
      case 'Tech': return 'bg-accent/10 text-accent border-accent/20';
      case 'Finance': return 'bg-accent-2/10 text-accent-2 border-accent-2/20';
      case 'World': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'Health': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'Culture': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Sports': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'Environment': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Science': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      default: return 'bg-accent/10 text-accent border-accent/20';
    }
  };

  if (newsletters.length === 0) {
    return (
      <div className="text-center py-16">
        <BookOpen className="w-16 h-16 text-text-muted mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-medium text-text-muted mb-2">No newsletters yet</h3>
        <p className="text-text-muted">Your personalized feed will appear here once you start following topics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {newsletters.map((newsletter) => (
        <article
          key={newsletter.id}
          className="relative glass-strong rounded-lg overflow-hidden hover-lift transition-all duration-300"
        >
          {onToggleSave && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggleSave(newsletter)}
              disabled={savingIds?.has(newsletter.id)}
              className="absolute top-4 right-4 z-10 text-text-muted hover:text-accent"
              aria-label={newsletter.isSaved ? 'Remove from saved' : 'Save article'}
              aria-pressed={newsletter.isSaved}
            >
              <Bookmark className={`w-4 h-4 ${newsletter.isSaved ? 'fill-accent text-accent' : ''}`} />
            </Button>
          )}
          <div className="p-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              {/* Image */}
              <div className="sm:w-32 sm:h-20 w-full h-40 rounded-lg overflow-hidden flex-shrink-0 bg-surface flex items-center justify-center">
                {newsletter.image ? (
                  <img
                    src={newsletter.image}
                    alt={newsletter.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <BookOpen className="w-6 h-6 text-text-muted opacity-40" aria-hidden="true" />
                )}
              </div>
              
              {/* Content */}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full border ${getCategoryColor(newsletter.category)}`}>
                    {newsletter.category}
                  </span>
                  <span className="text-xs text-text-muted">•</span>
                  <span className="text-xs text-text-muted">{newsletter.source}</span>
                  <span className="text-xs text-text-muted">•</span>
                  <div className="flex items-center gap-1 text-xs text-text-muted">
                    <Clock className="w-3 h-3" />
                    {newsletter.readTime} min read
                  </div>
                </div>
                
                <h2
                  className="text-lg font-semibold text-white mb-2 leading-tight hover:text-accent transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                  role="button"
                  tabIndex={0}
                  onClick={() => onRead(newsletter)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onRead(newsletter);
                    }
                  }}
                >
                  {newsletter.title}
                </h2>
                
                <p className="text-text-muted text-sm leading-relaxed">
                  {newsletter.excerpt}
                </p>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {newsletter.tags.map((tag) => (
                <span 
                  key={tag}
                  className="text-xs bg-surface text-text-muted px-2 py-1 rounded border border-border"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="hero"
                size="sm"
                onClick={() => onRead(newsletter)}
                className="flex-1 sm:flex-initial"
              >
                <BookOpen className="w-4 h-4" />
                Read Article
              </Button>
              
              <Button
                variant="glass"
                size="sm"
                onClick={() => toggleSummary(newsletter.id)}
                className="flex-1 sm:flex-initial"
              >
                {expandedSummaries.has(newsletter.id) ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    Hide Summary
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    AI Summary
                  </>
                )}
              </Button>
            </div>

            {/* Expanded Summary */}
            {expandedSummaries.has(newsletter.id) && (
              <div className="mt-4 p-4 bg-surface/50 border border-border rounded-lg animate-slide-up">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-accent mb-2 flex items-center gap-2">
                      <span className="w-2 h-2 bg-accent rounded-full animate-pulse-soft"></span>
                      AI Summary
                    </h4>
                    <p className="text-text leading-relaxed text-sm">
                      {newsletter.summary}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copySummary(newsletter.id, newsletter.summary)}
                    className="flex-shrink-0"
                    aria-label={copiedItems.has(newsletter.id) ? 'Summary copied' : 'Copy summary'}
                  >
                    {copiedItems.has(newsletter.id) ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
};

export default NewsletterList;