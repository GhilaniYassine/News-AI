import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@/test/test-utils';
import { newsApi, Newsletter } from '@/lib/api';
import TrendingCarousel from '@/components/TrendingCarousel';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, newsApi: { ...actual.newsApi, list: vi.fn() } };
});

const ARTICLE = (id: string, title: string): Newsletter => ({
  id, title, source: 'Test Source', category: 'Tech', tags: [], image: '',
  excerpt: '', content: '', summary: '', readTime: 3, isSaved: false,
});

describe('TrendingCarousel', () => {
  it('shows real articles from the public articles endpoint', async () => {
    vi.mocked(newsApi.list).mockResolvedValue({
      count: 1,
      newsletters: [ARTICLE('1', 'A genuinely fetched trending headline')],
    });

    render(<TrendingCarousel />);

    expect(await screen.findByText('A genuinely fetched trending headline')).toBeInTheDocument();
  });

  it('labels the icon-only prev/next controls for screen readers once loaded', async () => {
    vi.mocked(newsApi.list).mockResolvedValue({
      count: 1,
      newsletters: [ARTICLE('1', 'A headline')],
    });

    render(<TrendingCarousel />);

    expect(await screen.findByRole('button', { name: /scroll trending stories left/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /scroll trending stories right/i })).toBeInTheDocument();
  });

  it('renders nothing when there are no articles yet, instead of an empty section', async () => {
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    const { container } = render(<TrendingCarousel />);

    await waitFor(() => expect(newsApi.list).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });

  it('shows a retry option when the fetch fails', async () => {
    vi.mocked(newsApi.list).mockRejectedValue(new Error('network error'));

    render(<TrendingCarousel />);

    expect(await screen.findByRole('button', { name: /retry/i })).toBeInTheDocument();
  });
});
