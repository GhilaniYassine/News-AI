import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@/test/test-utils';
import { authApi, ApiError } from '@/lib/api';
import Login from '@/pages/Login';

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

describe('Login', () => {
  beforeEach(() => {
    vi.mocked(authApi.login).mockReset();
  });

  it('sets a distinct document title', () => {
    render(<Login />);
    expect(document.title).toBe('Sign In | PulseWave News AI');
  });

  it('shows validation errors when submitted empty', async () => {
    const user = userEvent.setup();
    render(<Login />);

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it('rejects an invalid email format', async () => {
    const user = userEvent.setup();
    render(<Login />);

    await user.type(screen.getByLabelText(/email/i), 'not-an-email');
    await user.type(screen.getByLabelText(/^password$/i), 'somepassword');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/valid email address/i)).toBeInTheDocument();
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it('calls the login API with email/password/remember on valid submit', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      id: 1, email: 'user@example.com', first_name: 'A', last_name: 'B', role: 'visitor', is_vip: false,
      preferred_categories: [],
    });
    const user = userEvent.setup();
    render(<Login />);

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'S0meStrongPass!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith('user@example.com', 'S0meStrongPass!', false);
    });
  });

  it('surfaces the real API error message on failed login', async () => {
    vi.mocked(authApi.login).mockRejectedValue(new ApiError('Invalid email or password.', 401, {}));
    const user = userEvent.setup();
    render(<Login />);

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'wrongpassword');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument();
  });

  it('toggles password visibility', async () => {
    const user = userEvent.setup();
    render(<Login />);

    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');
  });

  it('marks invalid fields with aria-invalid and links them to their error message', async () => {
    const user = userEvent.setup();
    render(<Login />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/^password$/i);
    expect(emailInput).toHaveAttribute('aria-invalid', 'false');
    expect(passwordInput).toHaveAttribute('aria-invalid', 'false');

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    const emailError = await screen.findByText(/email is required/i);
    const passwordError = screen.getByText(/password is required/i);
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput.getAttribute('aria-describedby')).toContain(emailError.id);
    expect(passwordInput).toHaveAttribute('aria-invalid', 'true');
    expect(passwordInput.getAttribute('aria-describedby')).toContain(passwordError.id);
  });
});
