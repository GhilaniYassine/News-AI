import { describe, it, expect } from 'vitest';
import { getCategoryColorClasses } from '@/lib/categoryColors';

describe('getCategoryColorClasses', () => {
  it('gives every one of the 8 canonical categories its own distinct color, not a shared fallback', () => {
    const categories = ['Tech', 'Finance', 'World', 'Health', 'Culture', 'Sports', 'Environment', 'Science'] as const;
    const classes = categories.map((c) => getCategoryColorClasses(c));

    expect(new Set(classes).size).toBe(categories.length);
  });

  it('omits border classes when withBorder is false', () => {
    expect(getCategoryColorClasses('Tech', { withBorder: false })).not.toMatch(/border/);
    expect(getCategoryColorClasses('Tech')).toMatch(/border/);
  });
});
