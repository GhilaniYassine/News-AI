import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import NewsletterList from '@/components/NewsletterList';
import { Newsletter } from '@/lib/api';

const SAMPLE_NEWSLETTER: Newsletter = {
  id: '1', title: 'A real headline', source: 'Test Source', category: 'Tech',
  tags: ['AI'], image: '', excerpt: 'An excerpt.', content: 'Full content.',
  summary: 'A summary.', readTime: 3, isSaved: false,
};

describe('NewsletterList', () => {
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
});
