import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { newsApi, Newsletter } from '@/lib/api';
import ArticleDialog from '@/components/ArticleDialog';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    newsApi: { list: vi.fn(), get: vi.fn(), listSaved: vi.fn(), save: vi.fn(), unsave: vi.fn() },
  };
});

const LIST_SOURCED_NEWSLETTER: Newsletter = {
  id: '1', title: 'Headline', source: 'Test Source', category: 'Tech',
  tags: ['AI'], image: '', excerpt: 'An excerpt only.', content: 'An excerpt only.',
  summary: 'A summary.', readTime: 3, isSaved: false,
};

describe('ArticleDialog', () => {
  beforeEach(() => {
    vi.mocked(newsApi.get).mockReset();
  });

  it('fetches the full article detail when opened, rather than only showing the excerpt', async () => {
    vi.mocked(newsApi.get).mockResolvedValue({
      ...LIST_SOURCED_NEWSLETTER,
      content: 'This is the real, full article body - much longer than the excerpt.',
      link: 'https://example.com/real-article',
    });

    render(<ArticleDialog newsletter={LIST_SOURCED_NEWSLETTER} onOpenChange={() => {}} />);

    expect(await screen.findByText(/real, full article body/i)).toBeInTheDocument();
    expect(newsApi.get).toHaveBeenCalledWith('1');
  });

  it('shows the list-sourced content immediately while the detail is loading', () => {
    vi.mocked(newsApi.get).mockReturnValue(new Promise(() => {})); // never resolves

    render(<ArticleDialog newsletter={LIST_SOURCED_NEWSLETTER} onOpenChange={() => {}} />);

    expect(screen.getByText('Headline')).toBeInTheDocument();
    expect(screen.getByText(/loading full article/i)).toBeInTheDocument();
  });

  it('renders nothing when no newsletter is selected', () => {
    render(<ArticleDialog newsletter={null} onOpenChange={() => {}} />);
    expect(screen.queryByText('Headline')).not.toBeInTheDocument();
  });
});
