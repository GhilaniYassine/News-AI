import { Category } from '@/lib/api';

const CATEGORY_COLORS: Record<Category, { bg: string; text: string; border: string }> = {
  Tech: { bg: 'bg-accent/10', text: 'text-accent', border: 'border-accent/20' },
  Finance: { bg: 'bg-accent-2/10', text: 'text-accent-2', border: 'border-accent-2/20' },
  World: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/20' },
  Health: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20' },
  Culture: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' },
  Sports: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
  Environment: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  Science: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
};

interface CategoryColorOptions {
  withBorder?: boolean;
}

export function getCategoryColorClasses(category: Category, { withBorder = true }: CategoryColorOptions = {}): string {
  const colors = CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Tech;
  return withBorder
    ? `${colors.bg} ${colors.text} border ${colors.border}`
    : `${colors.bg} ${colors.text}`;
}
