import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@/test/test-utils';
import { authApi, ApiError } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import Settings from '@/pages/Settings';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    authApi: { me: vi.fn(), updatePreferences: vi.fn() },
  };
});

vi.mock('@/hooks/use-toast', async () => {
  const actual = await vi.importActual<typeof import('@/hooks/use-toast')>('@/hooks/use-toast');
  return { ...actual, toast: vi.fn() };
});

const AUTHENTICATED_USER = {
  id: 1, email: 'user@example.com', first_name: 'Ada', last_name: 'Lovelace', role: 'visitor', is_vip: false,
  preferred_categories: ['Tech', 'Finance'],
};

describe('Settings', () => {
  beforeEach(() => {
    vi.mocked(authApi.me).mockReset().mockResolvedValue(AUTHENTICATED_USER);
    vi.mocked(authApi.updatePreferences).mockReset();
    vi.mocked(toast).mockReset();
  });

  it('sets a distinct document title', async () => {
    render(<Settings />);
    await waitFor(() => expect(document.title).toBe('Settings | PulseWave News AI'));
  });

  it('displays the account name, email, and plan', async () => {
    render(<Settings />);

    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('user@example.com')).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument();
  });

  it('pre-selects the user\'s current preferred categories', async () => {
    render(<Settings />);

    const techButton = await screen.findByRole('button', { name: 'Tech' });
    const financeButton = screen.getByRole('button', { name: 'Finance' });
    const worldButton = screen.getByRole('button', { name: 'World' });
    expect(techButton).toHaveAttribute('aria-pressed', 'true');
    expect(financeButton).toHaveAttribute('aria-pressed', 'true');
    expect(worldButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('disables Save changes until a topic is actually toggled', async () => {
    const user = userEvent.setup();
    render(<Settings />);

    const saveButton = await screen.findByRole('button', { name: /save changes/i });
    expect(saveButton).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'World' }));
    expect(saveButton).not.toBeDisabled();
  });

  it('saves updated preferences and confirms via toast', async () => {
    vi.mocked(authApi.updatePreferences).mockResolvedValue({
      ...AUTHENTICATED_USER,
      preferred_categories: ['Tech', 'Finance', 'World'],
    });
    const user = userEvent.setup();
    render(<Settings />);

    await user.click(await screen.findByRole('button', { name: 'World' }));
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => expect(authApi.updatePreferences).toHaveBeenCalledWith(['Tech', 'Finance', 'World']));
    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Preferences saved' }));
    });
  });

  it('shows a destructive toast when saving preferences fails', async () => {
    vi.mocked(authApi.updatePreferences).mockRejectedValue(new ApiError('Unknown categories: Bogus', 400, {}));
    const user = userEvent.setup();
    render(<Settings />);

    await user.click(await screen.findByRole('button', { name: 'World' }));
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith(expect.objectContaining({
        variant: 'destructive',
        description: 'Unknown categories: Bogus',
      }));
    });
  });

  it('includes a theme toggle', async () => {
    render(<Settings />);

    expect(await screen.findByRole('button', { name: /switch to (light|dark) theme/i })).toBeInTheDocument();
  });
});
