import React from 'react';
import { LucideIcon, BookOpen } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon = BookOpen, title, description }) => (
  <div className="text-center py-16">
    <Icon className="w-16 h-16 text-text-muted mx-auto mb-4 opacity-50" />
    <h3 className="text-xl font-medium text-text-muted mb-2">{title}</h3>
    <p className="text-text-muted">{description}</p>
  </div>
);

export default EmptyState;
