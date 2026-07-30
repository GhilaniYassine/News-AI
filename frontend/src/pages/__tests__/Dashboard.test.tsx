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

    await waitFor(() => expect(document.title).toBe('Dashboard | PulseWave News AI'));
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

  it('shows a loading state while auth is resolving, never flashing the newsletters heading', async () => {
    let resolveMe: (value: typeof AUTHENTICATED_USER) => void = () => {};
    vi.mocked(authApi.me).mockReturnValue(new Promise((resolve) => { resolveMe = resolve; }));
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    render(<Dashboard />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
    expect(screen.queryByText(/your newsletters/i)).not.toBeInTheDocument();

    resolveMe(AUTHENTICATED_USER);

    expect(await screen.findByText(/your newsletters/i)).toBeInTheDocument();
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

  it('reports the active filter chip via aria-pressed', async () => {
    vi.mocked(authApi.me).mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(newsApi.list).mockResolvedValue({ count: 0, newsletters: [] });

    const user = userEvent.setup();
    render(<Dashboard />);

    await waitFor(() => expect(newsApi.list).toHaveBeenCalled());
    const allChip = screen.getByRole('button', { name: 'All' });
    const scienceChip = screen.getByRole('button', { name: 'Science' });
    expect(allChip).toHaveAttribute('aria-pressed', 'true');
    expect(scienceChip).toHaveAttribute('aria-pressed', 'false');

    await user.click(scienceChip);

    expect(allChip).toHaveAttribute('aria-pressed', 'false');
    expect(scienceChip).toHaveAttribute('aria-pressed', 'true');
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
    const panelHeading = await screen.findByText("Hi there! I'm Pulse AI");
    const panelContainer = panelHeading.closest('.transition-all');
    expect(panelContainer).not.toHaveClass('w-0');
  });
});
