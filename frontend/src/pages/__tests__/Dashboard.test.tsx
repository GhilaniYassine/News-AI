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
    newsApi: { list: vi.fn(), get: vi.fn() },
  };
});

const AUTHENTICATED_USER = {
  id: 1, email: 'user@example.com', first_name: 'A', last_name: 'B', role: 'visitor', is_vip: false,
};

describe('Dashboard', () => {
  beforeEach(() => {
    vi.mocked(authApi.me).mockReset();
    vi.mocked(newsApi.list).mockReset();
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
    vi.mocked(newsApi.list).mockResolvedValue({
      count: 1,
      newsletters: [{
        id: '1', title: 'A real headline', source: 'Test Source', category: 'Tech',
        tags: ['AI'], image: '', excerpt: 'An excerpt.', content: 'Full content.',
        summary: 'A summary.', readTime: 3,
      }],
    });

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
});
