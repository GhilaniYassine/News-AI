import React from 'react';
import { LucideIcon, BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon = BookOpen, title, description }) => (
  <Card variant="flush" className="text-center py-16 px-6 bg-surface/50 border-dashed">
    <Icon className="w-16 h-16 text-text-muted mx-auto mb-4 opacity-50" />
    <h3 className="text-xl font-medium text-text-muted mb-2">{title}</h3>
    <p className="text-text-muted">{description}</p>
  </Card>
);

export default EmptyState;
