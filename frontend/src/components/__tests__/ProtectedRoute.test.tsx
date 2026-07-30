import { describe, it, expect, vi } from 'vitest';
import { Route, Routes } from 'react-router-dom';
import { render, screen, waitFor } from '@/test/test-utils';
import { authApi } from '@/lib/api';
import ProtectedRoute from '@/components/ProtectedRoute';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, authApi: { me: vi.fn() } };
});

function renderProtected() {
  return render(
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<div>Protected content</div>} />
      </Route>
    </Routes>,
  );
}

// This guard used to live inline in Dashboard.tsx (moved out when the shared
// AppLayout/ProtectedRoute shell was introduced) - these two cases were
// migrated here verbatim rather than dropped, since the behavior itself
// (wait for the session check before redirecting) didn't change, only where
// it lives.
describe('ProtectedRoute', () => {
  it('shows a loading state while auth is resolving, never rendering protected content early', async () => {
    let resolveMe: (value: unknown) => void = () => {};
    vi.mocked(authApi.me).mockReturnValue(new Promise((resolve) => { resolveMe = resolve; }));

    renderProtected();

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();

    resolveMe({
      id: 1, email: 'user@example.com', first_name: 'A', last_name: 'B', role: 'visitor', is_vip: false,
      preferred_categories: [],
    });

    expect(await screen.findByText('Protected content')).toBeInTheDocument();
  });

  it('redirects unauthenticated users away without rendering protected content', async () => {
    vi.mocked(authApi.me).mockRejectedValue(new Error('not authenticated'));

    renderProtected();

    await waitFor(() => {
      expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
    });
  });
});
