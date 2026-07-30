import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@/test/test-utils';
import { authApi, ApiError } from '@/lib/api';
import Signup from '@/pages/Signup';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    authApi: {
      me: vi.fn().mockRejectedValue(new Error('not authenticated')),
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    },
  };
});

async function fillRequiredFields(user: ReturnType<typeof userEvent.setup>, name = 'Ada Lovelace') {
  await user.type(screen.getByLabelText(/full name/i), name);
  await user.type(screen.getByLabelText(/email/i), 'ada@example.com');
  await user.type(screen.getByLabelText(/^password$/i), 'S0meStrongPass!');
  await user.type(screen.getByLabelText(/confirm password/i), 'S0meStrongPass!');
  await user.click(screen.getByRole('button', { name: 'Tech' }));
}

describe('Signup', () => {
  beforeEach(() => {
    vi.mocked(authApi.register).mockReset();
    vi.mocked(authApi.login).mockReset();
  });

  it('shows validation errors when submitted empty', async () => {
    const user = userEvent.setup();
    render(<Signup />);

    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/please select at least one topic/i)).toBeInTheDocument();
    expect(authApi.register).not.toHaveBeenCalled();
  });

  it('rejects mismatched passwords', async () => {
    const user = userEvent.setup();
    render(<Signup />);

    await user.type(screen.getByLabelText(/full name/i), 'Ada Lovelace');
    await user.type(screen.getByLabelText(/email/i), 'ada@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'S0meStrongPass!');
    await user.type(screen.getByLabelText(/confirm password/i), 'Different!');
    await user.click(screen.getByRole('button', { name: 'Tech' }));
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    expect(authApi.register).not.toHaveBeenCalled();
  });

  it('splits full name into first/last for the register payload', async () => {
    vi.mocked(authApi.register).mockResolvedValue({
      id: 1, email: 'ada@example.com', first_name: 'Ada', last_name: 'Lovelace', role: 'visitor', is_vip: false,
      preferred_categories: ['Tech'],
    });
    vi.mocked(authApi.login).mockResolvedValue({
      id: 1, email: 'ada@example.com', first_name: 'Ada', last_name: 'Lovelace', role: 'visitor', is_vip: false,
      preferred_categories: ['Tech'],
    });
    const user = userEvent.setup();
    render(<Signup />);

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(authApi.register).toHaveBeenCalledWith({
        email: 'ada@example.com',
        first_name: 'Ada',
        last_name: 'Lovelace',
        password: 'S0meStrongPass!',
        password2: 'S0meStrongPass!',
        preferred_categories: ['Tech'],
      });
    });
  });

  it('surfaces the real API error message on failed registration', async () => {
    vi.mocked(authApi.register).mockRejectedValue(
      new ApiError('An account with this email already exists.', 400, {}),
    );
    const user = userEvent.setup();
    render(<Signup />);

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('An account with this email already exists.')).toBeInTheDocument();
  });

  it('marks the name field invalid and links it to its error message', async () => {
    const user = userEvent.setup();
    render(<Signup />);

    const nameInput = screen.getByLabelText(/full name/i);
    expect(nameInput).toHaveAttribute('aria-invalid', 'false');

    await user.click(screen.getByRole('button', { name: /create account/i }));

    const nameError = await screen.findByText(/name is required/i);
    expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    expect(nameInput.getAttribute('aria-describedby')).toContain(nameError.id);
  });

  it('groups the topic toggles in a fieldset and reports pressed state', async () => {
    const user = userEvent.setup();
    render(<Signup />);

    const techButton = screen.getByRole('button', { name: 'Tech' });
    expect(techButton).toHaveAttribute('aria-pressed', 'false');
    expect(techButton.closest('fieldset')).not.toBeNull();

    await user.click(techButton);
    expect(techButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('rejects passwords under 8 characters, matching the backend minimum', async () => {
    const user = userEvent.setup();
    render(<Signup />);

    await user.type(screen.getByLabelText(/full name/i), 'Ada Lovelace');
    await user.type(screen.getByLabelText(/email/i), 'ada@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Sh0rt!!');
    await user.type(screen.getByLabelText(/confirm password/i), 'Sh0rt!!');
    await user.click(screen.getByRole('button', { name: 'Tech' }));
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/at least 8 characters/i)).toBeInTheDocument();
    expect(authApi.register).not.toHaveBeenCalled();
  });

  it('routes a backend password-validation rejection to the password field, not email', async () => {
    vi.mocked(authApi.register).mockRejectedValue(
      new ApiError(
        'This password is too similar to the email address.',
        400,
        { non_field_errors: ['This password is too similar to the email address.'] },
      ),
    );
    const user = userEvent.setup();
    render(<Signup />);

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: /create account/i }));

    const message = await screen.findByText('This password is too similar to the email address.');
    expect(screen.getByLabelText(/^password$/i).getAttribute('aria-describedby')).toContain(message.id);
    expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'false');
  });

  it('routes a duplicate-email rejection to the email field', async () => {
    vi.mocked(authApi.register).mockRejectedValue(
      new ApiError(
        'An account with this email already exists.',
        400,
        { email: ['An account with this email already exists.'] },
      ),
    );
    const user = userEvent.setup();
    render(<Signup />);

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: /create account/i }));

    const message = await screen.findByText('An account with this email already exists.');
    expect(screen.getByLabelText(/email/i).getAttribute('aria-describedby')).toContain(message.id);
  });
});
