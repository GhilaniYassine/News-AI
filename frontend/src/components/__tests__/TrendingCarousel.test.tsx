import { describe, it, expect } from 'vitest';
import { render, screen } from '@/test/test-utils';
import TrendingCarousel from '@/components/TrendingCarousel';

describe('TrendingCarousel', () => {
  it('labels the icon-only prev/next controls for screen readers', () => {
    render(<TrendingCarousel />);

    expect(screen.getByRole('button', { name: /scroll trending stories left/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /scroll trending stories right/i })).toBeInTheDocument();
  });
});
