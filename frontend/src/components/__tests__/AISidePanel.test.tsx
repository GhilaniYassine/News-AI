import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@/test/test-utils';
import { chatApi } from '@/lib/api';
import { useUI } from '@/context/UIContext';
import AISidePanel from '@/components/AISidePanel';
import ChatPanel from '@/components/ChatPanel';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, chatApi: { send: vi.fn() } };
});

// Renders AISidePanel or ChatPanel depending on the shared UIContext's
// isChatOpen state, mirroring how Dashboard actually switches between them -
// this is what makes "clicking a suggestion pre-fills ChatPanel's input" an
// integration test of the real wiring rather than a mock of it.
function Harness() {
  const { isChatOpen } = useUI();
  return isChatOpen ? <ChatPanel /> : <AISidePanel />;
}

describe('AISidePanel quick suggestions', () => {
  beforeEach(() => {
    vi.mocked(chatApi.send).mockReset();
  });

  it('opens the chat panel and pre-fills its input with the suggestion text', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByText("Summarize today's top stories"));

    const chatInputs = await screen.findAllByPlaceholderText(/ask about news/i);
    expect(chatInputs[0]).toHaveValue("Summarize today's top stories");
  });

  it('pre-fills a distinct message per suggestion, not the same one for all three', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Harness />);

    await user.click(screen.getByText('Show me crypto updates'));
    const chatInputs = await screen.findAllByPlaceholderText(/ask about news/i);
    expect(chatInputs[0]).toHaveValue('Show me crypto updates');
    unmount();

    render(<Harness />);
    await user.click(screen.getByText("What's new in tech?"));
    const secondInputs = await screen.findAllByPlaceholderText(/ask about news/i);
    expect(secondInputs[0]).toHaveValue("What's new in tech?");
  });

  it('does not auto-send the pre-filled suggestion - the user can still edit it', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByText("Summarize today's top stories"));
    await screen.findAllByPlaceholderText(/ask about news/i);

    expect(chatApi.send).not.toHaveBeenCalled();
  });
});
