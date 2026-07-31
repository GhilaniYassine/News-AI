import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TOPIC_CATEGORIES } from '@/lib/categories';
import { getCategoryColorClasses } from '@/lib/categoryColors';
import type { Category } from '@/lib/api';

interface TopicPickerProps {
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  legend?: string;
  className?: string;
}

// Shared topic multi-select, used by Signup (initial preferences) and
// Settings (editing them later) - keeps the fieldset/legend accessibility
// structure and toggle behavior in one place instead of two copies.
const TopicPicker: React.FC<TopicPickerProps> = ({ value, onChange, disabled, legend = 'Topics of Interest', className }) => {
  const toggle = (topic: string) => {
    onChange(value.includes(topic) ? value.filter((t) => t !== topic) : [...value, topic]);
  };

  return (
    <fieldset className={cn('border-0 p-0 m-0', className)}>
      <legend className="block text-sm font-medium text-foreground mb-3 p-0">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
        {TOPIC_CATEGORIES.map((topic) => {
          const isSelected = value.includes(topic);
          return (
            <button
              key={topic}
              type="button"
              onClick={() => toggle(topic)}
              disabled={disabled}
              aria-pressed={isSelected}
              className={cn(
                'p-3 rounded-md border text-sm font-medium transition-all flex items-center justify-center gap-2',
                isSelected
                  ? getCategoryColorClasses(topic as Category)
                  : 'bg-surface border-border text-text-muted hover:bg-surface/80 hover:border-accent/40',
              )}
            >
              {isSelected && <Check className="w-4 h-4" />}
              {topic}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};

export default TopicPicker;
