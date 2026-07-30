import React from 'react';
import { Clock, ExternalLink, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Newsletter } from '@/lib/api';

interface ArticleDialogProps {
  newsletter: Newsletter | null;
  onOpenChange: (open: boolean) => void;
}

const ArticleDialog: React.FC<ArticleDialogProps> = ({ newsletter, onOpenChange }) => {
  return (
    <Dialog open={!!newsletter} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        {newsletter && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
                <span className="font-medium text-accent">{newsletter.category}</span>
                <span>•</span>
                <span>{newsletter.source}</span>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {newsletter.readTime} min read
                </div>
              </div>
              <DialogTitle className="text-xl leading-tight">{newsletter.title}</DialogTitle>
              <DialogDescription className="sr-only">Full article content</DialogDescription>
            </DialogHeader>

            {newsletter.summary && (
              <div className="p-4 bg-surface/50 border border-border rounded-lg">
                <h4 className="text-sm font-medium text-accent mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  AI Summary
                </h4>
                <p className="text-text text-sm leading-relaxed">{newsletter.summary}</p>
              </div>
            )}

            <div className="text-text leading-relaxed whitespace-pre-line text-sm">
              {newsletter.content}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
              {newsletter.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-surface text-text-muted px-2 py-1 rounded border border-border"
                >
                  {tag}
                </span>
              ))}
              {newsletter.link && (
                <a
                  href={newsletter.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto inline-flex items-center gap-1 text-xs text-accent hover:text-accent-2 transition-colors"
                >
                  Read full article on {newsletter.source}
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
