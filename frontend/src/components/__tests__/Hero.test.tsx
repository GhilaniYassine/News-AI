import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@/test/test-utils';
import { newsApi, Newsletter } from '@/lib/api';
import Hero from '@/components/Hero';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, newsApi: { ...actual.newsApi, list: vi.fn() } };
});

const ARTICLE = (id: string, title: string): Newsletter => ({
  id, title, source: 'Test Source', category: 'Tech', tags: [], image: '',
  excerpt: '', content: '', summary: '', readTime: 3, isSaved: false,
});

describe('Hero', () => {
  it('shows real article titles from the public articles endpoint as "Live Headlines"', async () => {
    vi.mocked(newsApi.list).mockResolvedValue({
      count: 2,
      newsletters: [ARTICLE('1', 'A genuinely fetched headline'), ARTICLE('2', 'Another real one')],
    });

    render(<Hero />);

    expect(await screen.findByText('A genuinely fetched headline')).toBeInTheDocument();
    expect(screen.getByText('Live Headlines')).toBeInTheDocument();
  });

  it('hides the ticker instead of showing a fake "Live" label when there are no articles yet', async () => {
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    render(<Hero />);

    await waitFor(() => expect(newsApi.list).toHaveBeenCalled());
    expect(screen.queryByText('Live Headlines')).not.toBeInTheDocument();
  });
});
