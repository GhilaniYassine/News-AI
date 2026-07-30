import { Category } from '@/lib/api';

const CATEGORY_COLORS: Record<Category, { bg: string; text: string; border: string }> = {
  Tech: { bg: 'bg-category-tech/10', text: 'text-category-tech', border: 'border-category-tech/20' },
  Finance: { bg: 'bg-category-finance/10', text: 'text-category-finance', border: 'border-category-finance/20' },
  World: { bg: 'bg-category-world/10', text: 'text-category-world', border: 'border-category-world/20' },
  Health: { bg: 'bg-category-health/10', text: 'text-category-health', border: 'border-category-health/20' },
  Culture: { bg: 'bg-category-culture/10', text: 'text-category-culture', border: 'border-category-culture/20' },
  Sports: { bg: 'bg-category-sports/10', text: 'text-category-sports', border: 'border-category-sports/20' },
  Environment: { bg: 'bg-category-environment/10', text: 'text-category-environment', border: 'border-category-environment/20' },
  Science: { bg: 'bg-category-science/10', text: 'text-category-science', border: 'border-category-science/20' },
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
