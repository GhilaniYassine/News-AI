import React from 'react';
import { Button } from '@/components/ui/button';

interface QueryErrorStateProps {
  message?: string;
  onRetry: () => void;
}

const QueryErrorState: React.FC<QueryErrorStateProps> = ({
  message = "Couldn't load this right now. Please try again shortly.",
  onRetry,
}) => (
  <div className="text-center py-16">
    <p className="text-destructive mb-4">{message}</p>
    <Button variant="glass" size="sm" onClick={onRetry}>
      Retry
    </Button>
  </div>
);

export default QueryErrorState;
