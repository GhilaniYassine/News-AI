import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, waitFor } from '@/test/test-utils';
import { chatApi, ApiError } from '@/lib/api';
import ChatPanel from '@/components/ChatPanel';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    chatApi: { send: vi.fn() },
  };
});

describe('ChatPanel', () => {
  beforeEach(() => {
    vi.mocked(chatApi.send).mockReset();
  });

  it('shows the welcome message on mount', () => {
    render(<ChatPanel />);
    expect(screen.getByText(/hi! i'm vantage ai/i)).toBeInTheDocument();
  });

  it('sends a message and renders the real response', async () => {
    vi.mocked(chatApi.send).mockResolvedValue({ content: 'Here are the tech headlines.' });
    const user = userEvent.setup();
    render(<ChatPanel />);

    await user.type(screen.getByPlaceholderText(/ask about news/i), 'summarize tech');
    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText('Here are the tech headlines.')).toBeInTheDocument();
    expect(chatApi.send).toHaveBeenCalledWith('summarize tech');
  });

  it('shows a graceful message when the API call fails', async () => {
    vi.mocked(chatApi.send).mockRejectedValue(new ApiError('Service unavailable', 503, {}));
    const user = userEvent.setup();
    render(<ChatPanel />);

    const input = screen.getByPlaceholderText(/ask about news/i);
    await user.type(input, 'hello');
    await user.type(input, '{enter}');

    expect(await screen.findByText(/service unavailable/i)).toBeInTheDocument();
  });

  it('fills the input when a suggestion chip is clicked', async () => {
    const user = userEvent.setup();
    render(<ChatPanel />);

    await user.click(screen.getByText("Summarize today's tech news"));

    expect(screen.getByPlaceholderText(/ask about news/i)).toHaveValue("Summarize today's tech news");
  });
});
