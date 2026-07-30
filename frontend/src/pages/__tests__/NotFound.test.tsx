import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { authApi } from '@/lib/api';
import NotFound from '@/pages/NotFound';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, authApi: { me: vi.fn().mockRejectedValue(new Error('not authenticated')) } };
});

describe('NotFound', () => {
  it('links back to Home for an unauthenticated visitor', async () => {
    render(<NotFound />);

    const link = await screen.findByRole('link', { name: /return to home/i });
    expect(link).toHaveAttribute('href', '/');
  });

  it('links back to the Dashboard for an authenticated user', async () => {
    vi.mocked(authApi.me).mockResolvedValue({
      id: 1, email: 'user@example.com', first_name: 'A', last_name: 'B', role: 'visitor', is_vip: false,
      preferred_categories: [],
    });
    render(<NotFound />);

    const link = await screen.findByRole('link', { name: /return to dashboard/i });
    expect(link).toHaveAttribute('href', '/dashboard');
  });
});
