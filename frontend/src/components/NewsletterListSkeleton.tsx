import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

const NewsletterListSkeleton: React.FC = () => (
  <div className="space-y-6" aria-busy="true" aria-label="Loading newsletters">
    {Array.from({ length: 3 }, (_, i) => (
      <Card key={i} className="overflow-hidden p-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <Skeleton className="sm:w-32 sm:h-20 w-full h-40 rounded-lg flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-32" />
        </div>
      </Card>
    ))}
  </div>
);

export default NewsletterListSkeleton;
