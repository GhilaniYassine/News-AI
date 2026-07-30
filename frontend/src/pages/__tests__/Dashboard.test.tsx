import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@/test/test-utils';
import { authApi, newsApi } from '@/lib/api';
import Dashboard from '@/pages/Dashboard';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    authApi: { me: vi.fn(), login: vi.fn(), register: vi.fn(), logout: vi.fn() },
    newsApi: { list: vi.fn(), get: vi.fn(), listSaved: vi.fn(), save: vi.fn(), unsave: vi.fn() },
  };
});

const AUTHENTICATED_USER = {
  id: 1, email: 'user@example.com', first_name: 'A', last_name: 'B', role: 'visitor', is_vip: false,
  preferred_categories: [] as string[],
};

const SAMPLE_NEWSLETTER = {
  id: '1', title: 'A real headline', source: 'Test Source', category: 'Tech' as const,
  tags: ['AI'], image: '', excerpt: 'An excerpt.', content: 'Full content.',
  summary: 'A summary.', readTime: 3, isSaved: false,
};

describe('Dashboard', () => {
  beforeEach(() => {
    vi.mocked(authApi.me).mockReset();
    vi.mocked(newsApi.list).mockReset();
    vi.mocked(newsApi.listSaved).mockReset();
    vi.mocked(newsApi.save).mockReset();
    vi.mocked(newsApi.unsave).mockReset();
  });

  it('redirects unauthenticated users away (no article fetch)', async () => {
    vi.mocked(authApi.me).mockRejectedValue(new Error('not authenticated'));
    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.queryByText(/your newsletters/i)).not.toBeInTheDocument();
    });
    expect(newsApi.list).not.toHaveBeenCalled();
  });

  it('shows articles once loaded for an authenticated user', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 1, newsletters: [SAMPLE_NEWSLETTER] });

    render(<Dashboard />);

    expect(await screen.findByText('A real headline')).toBeInTheDocument();
  });

  it('shows an error state with a retry button when the fetch fails', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockRejectedValue(new Error('network error'));

    render(<Dashboard />);

    expect(await screen.findByText(/couldn't load newsletters/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('refetches with the selected category when a filter chip is clicked', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    const user = userEvent.setup();
    render(<Dashboard />);

    await waitFor(() => expect(newsApi.list).toHaveBeenCalledWith({ category: 'All' }));

    await user.click(screen.getByRole('button', { name: 'Science' }));

    await waitFor(() => expect(newsApi.list).toHaveBeenCalledWith({ category: 'Science' }));
  });

  it('defaults the filter to the user\'s first preferred category on first load', async () => {
    vi.mocked(authApi.me).mockResolvedValue({ ...AUTHENTICATED_USER, preferred_categories: ['World', 'Health'] });
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    render(<Dashboard />);

    await waitFor(() => expect(newsApi.list).toHaveBeenCalledWith({ category: 'World' }));
  });

  it('fetches the saved list when the Saved chip is clicked', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });
    vi.mocked(newsApi.listSaved).mockResolvedValue({ count: 1, newsletters: [{ ...SAMPLE_NEWSLETTER, isSaved: true }] });

    const user = userEvent.setup();
    render(<Dashboard />);

    await waitFor(() => expect(newsApi.list).toHaveBeenCalled());
    await user.click(screen.getByRole('button', { name: /saved/i }));

    expect(await screen.findByText('A real headline')).toBeInTheDocument();
    expect(newsApi.listSaved).toHaveBeenCalled();
  });

  it('toggling the bookmark button saves the article and refreshes the list', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 1, newsletters: [SAMPLE_NEWSLETTER] });
    vi.mocked(newsApi.save).mockResolvedValue(undefined);

    const user = userEvent.setup();
    render(<Dashboard />);

    await screen.findByText('A real headline');
    await user.click(screen.getByRole('button', { name: /save article/i }));

    await waitFor(() => expect(newsApi.save).toHaveBeenCalledWith('1'));
    // invalidateQueries triggers a second call to list() to refresh isSaved
    await waitFor(() => expect(newsApi.list).toHaveBeenCalledTimes(2));
  });
});
