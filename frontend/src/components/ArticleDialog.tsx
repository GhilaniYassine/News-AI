import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Clock, ExternalLink, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { newsApi, Newsletter } from '@/lib/api';

interface ArticleDialogProps {
  newsletter: Newsletter | null;
  onOpenChange: (open: boolean) => void;
}

const ArticleDialog: React.FC<ArticleDialogProps> = ({ newsletter, onOpenChange }) => {
  // The list endpoint never includes `content` (only the detail endpoint
  // does) - fetch the real article body when the dialog opens, showing the
  // list-sourced newsletter immediately and swapping in the full content
  // once it arrives rather than leaving the user staring at a spinner.
  const { data: detail, isLoading } = useQuery({
    queryKey: ['article', newsletter?.id],
    queryFn: () => newsApi.get(newsletter!.id),
    enabled: !!newsletter,
  });

  const display = detail ?? newsletter;

  return (
    <Dialog open={!!newsletter} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        {display && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
                <span className="font-medium text-accent">{display.category}</span>
                <span>•</span>
                <span>{display.source}</span>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {display.readTime} min read
                </div>
              </div>
              <DialogTitle className="text-xl leading-tight">{display.title}</DialogTitle>
              <DialogDescription className="sr-only">Full article content</DialogDescription>
            </DialogHeader>

            {display.summary && (
              <Card variant="flush" className="p-4 bg-surface/50">
                <h4 className="text-sm font-medium text-accent mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  AI Summary
                </h4>
                <p className="text-text text-sm leading-relaxed">{display.summary}</p>
              </Card>
            )}

            <div className="text-text leading-relaxed whitespace-pre-line text-sm">
              {display.content}
              {isLoading && !detail && (
                <p className="text-text-muted text-xs mt-2">Loading full article...</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
              {display.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-surface text-text-muted px-2 py-1 rounded border border-border"
                >
                  {tag}
                </span>
              ))}
              {display.link && (
                <a
                  href={display.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto inline-flex items-center gap-1 text-xs text-accent hover:text-accent-2 transition-colors"
                >
                  Read full article on {display.source}
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ArticleDialog;
