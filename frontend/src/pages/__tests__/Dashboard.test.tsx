import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@/test/test-utils';
import { authApi, newsApi } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import Dashboard from '@/pages/Dashboard';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    authApi: { me: vi.fn(), login: vi.fn(), register: vi.fn(), logout: vi.fn() },
    newsApi: { list: vi.fn(), get: vi.fn(), listSaved: vi.fn(), save: vi.fn(), unsave: vi.fn() },
  };
});

vi.mock('@/hooks/use-toast', async () => {
  const actual = await vi.importActual<typeof import('@/hooks/use-toast')>('@/hooks/use-toast');
  return { ...actual, toast: vi.fn() };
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
    vi.mocked(toast).mockReset();
  });

  it('sets a distinct document title once authenticated', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    render(<Dashboard />);

    await waitFor(() => expect(document.title).toBe('Dashboard | Vantage News AI'));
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

  it('fetches with the category from the URL search param (set by AppLayout\'s nav rail)', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    render(<Dashboard />, { route: '/dashboard?category=Science' });

    await waitFor(() => expect(newsApi.list).toHaveBeenCalledWith({ category: 'Science' }));
  });

  it('scopes "All" to the user\'s preferred categories rather than every category site-wide', async () => {
    vi.mocked(authApi.me).mockResolvedValue({ ...AUTHENTICATED_USER, preferred_categories: ['World', 'Health'] });
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    render(<Dashboard />, { route: '/dashboard?category=All' });

    await waitFor(() => expect(newsApi.list).toHaveBeenCalledWith({ category: ['World', 'Health'] }));
  });

  it('treats "All" as literally everything for a user with no preferences saved', async () => {
    vi.mocked(authApi.me).mockResolvedValue({ ...AUTHENTICATED_USER, preferred_categories: [] });
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    render(<Dashboard />, { route: '/dashboard?category=All' });

    await waitFor(() => expect(newsApi.list).toHaveBeenCalledWith({ category: 'All' }));
  });

  it('defaults the filter to the user\'s first preferred category on first load', async () => {
    vi.mocked(authApi.me).mockResolvedValue({ ...AUTHENTICATED_USER, preferred_categories: ['World', 'Health'] });
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    render(<Dashboard />);

    await waitFor(() => expect(newsApi.list).toHaveBeenCalledWith({ category: 'World' }));
  });

  it('does not override a category already specified in the URL with the user\'s preference', async () => {
    vi.mocked(authApi.me).mockResolvedValue({ ...AUTHENTICATED_USER, preferred_categories: ['World'] });
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    render(<Dashboard />, { route: '/dashboard?category=Science' });

    await waitFor(() => expect(newsApi.list).toHaveBeenCalledWith({ category: 'Science' }));
    expect(newsApi.list).not.toHaveBeenCalledWith({ category: 'World' });
  });

  it('fetches the saved list when the URL category is Saved', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.listSaved).mockResolvedValue({ count: 1, newsletters: [{ ...SAMPLE_NEWSLETTER, isSaved: true }] });

    render(<Dashboard />, { route: '/dashboard?category=Saved' });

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

  it('shows an error toast when saving fails, rather than failing silently', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 1, newsletters: [SAMPLE_NEWSLETTER] });
    vi.mocked(newsApi.save).mockRejectedValue(new Error('network error'));

    const user = userEvent.setup();
    render(<Dashboard />);

    await screen.findByText('A real headline');
    await user.click(screen.getByRole('button', { name: /save article/i }));

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith(expect.objectContaining({ variant: 'destructive' }));
    });
  });

  it('disables the bookmark button while a save is in flight', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 1, newsletters: [SAMPLE_NEWSLETTER] });
    let resolveSave: () => void = () => {};
    vi.mocked(newsApi.save).mockReturnValue(new Promise((resolve) => { resolveSave = resolve; }));

    const user = userEvent.setup();
    render(<Dashboard />);

    await screen.findByText('A real headline');
    const saveButton = screen.getByRole('button', { name: /save article/i });
    await user.click(saveButton);

    expect(saveButton).toBeDisabled();

    resolveSave();
    await waitFor(() => expect(saveButton).not.toBeDisabled());
  });

  it('ignores the Shift+C shortcut while typing in the chat input', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    const user = userEvent.setup();
    render(<Dashboard />);

    await waitFor(() => expect(newsApi.list).toHaveBeenCalled());
    const openChatButtons = screen.getAllByRole('button', { name: 'Press to Chat' });
    await user.click(openChatButtons[0]);

    // Two ChatPanel instances render simultaneously (desktop panel + a
    // CSS-hidden-on-desktop mobile overlay, same as the Playwright e2e spec
    // documents) - scope to the first, visible one.
    const chatInputs = await screen.findAllByPlaceholderText(/ask about news/i);
    const chatInput = chatInputs[0];
    await user.type(chatInput, 'Can you help?');

    expect(chatInput).toHaveValue('Can you help?');
    // If Shift+C had hijacked the keystroke and toggled the panel closed,
    // this input would have unmounted mid-typing.
    expect(screen.getAllByPlaceholderText(/ask about news/i)[0]).toBeInTheDocument();
  });

  it('closes the chat panel when Escape is pressed', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    const user = userEvent.setup();
    render(<Dashboard />);

    await waitFor(() => expect(newsApi.list).toHaveBeenCalled());
    await user.click(screen.getAllByRole('button', { name: 'Press to Chat' })[0]);
    await screen.findAllByPlaceholderText(/ask about news/i);

    await user.keyboard('{Escape}');

    expect(screen.queryAllByPlaceholderText(/ask about news/i)).toHaveLength(0);
  });

  it('labels the mobile chat overlay backdrop so it can close the panel accessibly', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    const user = userEvent.setup();
    render(<Dashboard />);

    await waitFor(() => expect(newsApi.list).toHaveBeenCalled());
    await user.click(screen.getAllByRole('button', { name: 'Press to Chat' })[0]);

    expect(await screen.findByRole('button', { name: 'Close chat overlay' })).toBeInTheDocument();
  });

  it('keeps the AI side panel container visible (non-zero width) when chat is closed', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    render(<Dashboard />);

    // Regression: this container used to collapse to `w-0 overflow-hidden`
    // whenever chat was closed (the default state), rendering the whole
    // "Press to Chat" teaser panel invisible even though it was in the DOM.
    const panelHeading = await screen.findByText("Hi there! I'm Vantage AI");
    const panelContainer = panelHeading.closest('.transition-all');
    expect(panelContainer).not.toHaveClass('w-0');
  });
});
