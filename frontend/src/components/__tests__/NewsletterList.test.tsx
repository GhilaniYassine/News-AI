import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@/test/test-utils';
import { toast } from '@/hooks/use-toast';
import NewsletterList from '@/components/NewsletterList';
import { Newsletter } from '@/lib/api';

vi.mock('@/hooks/use-toast', async () => {
  const actual = await vi.importActual<typeof import('@/hooks/use-toast')>('@/hooks/use-toast');
  return { ...actual, toast: vi.fn() };
});

const SAMPLE_NEWSLETTER: Newsletter = {
  id: '1', title: 'A real headline', source: 'Test Source', category: 'Tech',
  tags: ['AI'], image: '', excerpt: 'An excerpt.', content: 'Full content.',
  summary: 'A summary.', readTime: 3, isSaved: false,
};

describe('NewsletterList', () => {
  beforeEach(() => {
    vi.mocked(toast).mockReset();
  });

  it('is reachable via Tab and opens on Enter or Space, not just mouse click', async () => {
    const user = userEvent.setup();
    const onRead = vi.fn();
    render(<NewsletterList newsletters={[SAMPLE_NEWSLETTER]} onRead={onRead} />);

    const title = screen.getByRole('button', { name: 'A real headline' });
    expect(title).toHaveAttribute('tabIndex', '0');

    title.focus();
    expect(title).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(onRead).toHaveBeenCalledWith(SAMPLE_NEWSLETTER);

    onRead.mockClear();
    await user.keyboard(' ');
    expect(onRead).toHaveBeenCalledWith(SAMPLE_NEWSLETTER);
  });

  it('shows the personalized-feed empty state by default', () => {
    render(<NewsletterList newsletters={[]} onRead={vi.fn()} />);

    expect(screen.getByText('No newsletters yet')).toBeInTheDocument();
    expect(screen.getByText(/personalized feed will appear here/i)).toBeInTheDocument();
  });

  it('shows saved-specific empty state copy when viewing the Saved list', () => {
    render(<NewsletterList newsletters={[]} onRead={vi.fn()} emptyStateVariant="saved" />);

    expect(screen.getByText('No saved articles yet')).toBeInTheDocument();
    expect(screen.queryByText(/personalized feed will appear here/i)).not.toBeInTheDocument();
  });

  it('shows a toast when copying the summary to the clipboard fails', async () => {
    const user = userEvent.setup();
    render(<NewsletterList newsletters={[SAMPLE_NEWSLETTER]} onRead={vi.fn()} />);

    // @testing-library/user-event lazily attaches its own navigator.clipboard
    // stub on the first interaction, so it isn't there to spy on until after
    // this click.
    await user.click(screen.getByRole('button', { name: /ai summary/i }));
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));

    await user.click(screen.getByRole('button', { name: /copy summary/i }));

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith(expect.objectContaining({ variant: 'destructive' }));
    });
  });
});
