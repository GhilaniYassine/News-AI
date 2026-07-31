import { describe, it, expect, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { render, screen, waitFor } from '@/test/test-utils';
import { authApi } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';
import AppLayout from '@/layouts/AppLayout';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, authApi: { me: vi.fn(), logout: vi.fn() } };
});

const AUTHENTICATED_USER = {
  id: 1, email: 'user@example.com', first_name: 'A', last_name: 'B', role: 'visitor', is_vip: false,
  preferred_categories: [] as string[],
};

function renderAppLayout(route: string, user = AUTHENTICATED_USER) {
  vi.mocked(authApi.me).mockResolvedValue(user);
  return render(
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<div>Dashboard content</div>} />
        <Route path="/settings" element={<div>Settings content</div>} />
      </Route>
    </Routes>,
    { route },
  );
}

// The category chip row (previously inside Dashboard.tsx, with its own
// aria-pressed/click-to-filter tests) moved here when it became a nav rail -
// these cover what replaced it.
describe('AppLayout', () => {
  it('renders a nav link for every category plus Saved, Settings, and Sign Out', () => {
    renderAppLayout('/dashboard');

    for (const category of CATEGORIES) {
      expect(screen.getByRole('link', { name: category })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: /saved/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /settings/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
  });

  it('links each category to its ?category= URL, and All to the bare dashboard route', () => {
    renderAppLayout('/dashboard');

    expect(screen.getByRole('link', { name: 'Science' })).toHaveAttribute('href', '/dashboard?category=Science');
    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('href', '/dashboard');
    expect(screen.getByRole('link', { name: /saved/i })).toHaveAttribute('href', '/dashboard?category=Saved');
  });

  it('marks only the category matching the URL as active', () => {
    renderAppLayout('/dashboard?category=Science');

    expect(screen.getByRole('link', { name: 'Science' })).toHaveAttribute('data-active', 'true');
    expect(screen.getByRole('link', { name: 'Tech' })).toHaveAttribute('data-active', 'false');
    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('data-active', 'false');
  });

  it('renders the routed page content via its Outlet', async () => {
    renderAppLayout('/dashboard');

    expect(await screen.findByText('Dashboard content')).toBeInTheDocument();
  });

  it('scopes the nav to only the categories the user has picked as interests', async () => {
    renderAppLayout('/dashboard', { ...AUTHENTICATED_USER, preferred_categories: ['Sports'] });

    // Before the user query resolves, the nav falls back to every category
    // (see the next test) - wait for it to narrow down to just Sports
    // rather than asserting on the pre-load render.
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Tech' })).not.toBeInTheDocument());
    expect(screen.getByRole('link', { name: 'All' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sports' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Science' })).not.toBeInTheDocument();
  });

  it('falls back to every category when the user has no preferences saved', async () => {
    renderAppLayout('/dashboard', { ...AUTHENTICATED_USER, preferred_categories: [] });

    for (const category of CATEGORIES) {
      expect(await screen.findByRole('link', { name: category })).toBeInTheDocument();
    }
  });
});
