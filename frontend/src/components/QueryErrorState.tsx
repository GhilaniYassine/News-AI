import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface QueryErrorStateProps {
  message?: string;
  onRetry: () => void;
}

const QueryErrorState: React.FC<QueryErrorStateProps> = ({
  message = "Couldn't load this right now. Please try again shortly.",
  onRetry,
}) => (
  <Card variant="flush" className="text-center py-16 px-6 bg-surface/50 border-destructive/20">
    <AlertCircle className="w-10 h-10 text-destructive mx-auto mb-4 opacity-80" />
    <p className="text-destructive mb-4">{message}</p>
    <Button variant="glass" size="sm" onClick={onRetry}>
      Retry
    </Button>
  </Card>
);

export default QueryErrorState;
